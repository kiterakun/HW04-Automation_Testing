import { test, expect } from '@playwright/test';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { loadCases } from '../data-loader';
import {
  API,
  WEB,
  USER_EMAIL,
  USER_PASS,
  ADMIN_EMAIL,
  ADMIN_PASS,
  login,
  callApi,
  injectToken,
  assertApiResult,
} from '../helpers';

// Prompt 1 — selector: checkout có ô tổng tiền editable và ô coupon có placeholder cố định.
// Prompt 4 — network payload + DOM state + collection/count + URL/state.
const cases = loadCases('fr-09-discount-coupons');
const DB_PATH = path.resolve(__dirname, '..', '..', '..', 'eshop-sut', 'backend', 'database.sqlite');

type Point = {
  code: string;
  total: number;
  coupon_id?: number;
  user_mode?: 'user' | 'admin' | 'none' | 'malformed' | 'fresh';
  user_id?: number;
  usage_count?: number;
  status: number;
  error?: string;
  discount_amount?: number;
  final_amount?: number;
};

async function setupUser(request: import('@playwright/test').APIRequestContext, p: Point) {
  if (p.user_mode === 'none') return { token: undefined as string | undefined, userId: undefined as number | undefined };
  if (p.user_mode === 'malformed') return { token: 'abc.xyz.123', userId: p.user_id ?? 2 };
  if (p.user_mode === 'admin') {
    return { token: await login(request, ADMIN_EMAIL, ADMIN_PASS), userId: p.user_id ?? 1 };
  }
  // Human review: mặc định là user MỚI cho MỖI điểm (kể cả point không khai
  // user_mode). coupon_usage vì thế không cộng dồn giữa các case / BVA point.
  const email = `coupon_${Date.now()}_${Math.floor(Math.random() * 1000000)}@eshop.com`;
  const created = await callApi(request, 'POST', '/api/register', {
    name: 'Coupon Tester', email, password: USER_PASS,
  });
  expect(created.status(), 'register fresh user').toBeLessThan(300);
  const token = await login(request, email, USER_PASS);
  const me = await (await callApi(request, 'GET', '/api/users/me', undefined, token)).json();
  return { token, userId: me.id as number };
}

test.describe('FR-09 — Mã Giảm Giá', () => {
  for (const data of cases) {
    test(`${data.case_id} — ${data.type} — ${data.scenario}`, async ({ page, request }, testInfo) => {
      if (data.defect) testInfo.annotations.push({ type: 'defect', description: data.defect });
      const input = data.input;
      const exp = data.expect;

      // test.step để HTML report hiển thị rõ scenario của từng case.
      await test.step(`${data.case_id} / ${data.scenario}`, async () => {
      switch (data.scenario) {
        case 'ui_apply_coupon': {
          const token = await login(request, USER_EMAIL, USER_PASS);
          await injectToken(page, 'token', token);
          await page.goto(`${WEB}/checkout`);
          // Human review: neo position-based input[type=number]; bám vào label cố định của form.
          await page.getByText('Tổng tiền thanh toán (VND):').locator('..').locator('input').fill(String(input.total));
          await page.locator('input[placeholder="Nhập mã giảm giá..."]').fill(input.code);
          const responsePromise = page.waitForResponse(
            (r) => r.url().includes('/api/apply-coupon') && r.request().method() === 'POST',
          );
          await page.getByRole('button', { name: 'Áp dụng' }).click();
          const response = await responsePromise;
          // Kiểu 3: network.
          expect(response.status()).toBe(exp.status);
          const body = await response.json();
          // expect.soft: để lỗi API (BUG-001) không che luôn bằng chứng defect trên UI.
          expect.soft(body.success).toBe(true);
          if (exp.discount_amount !== undefined) {
            expect.soft(body.discount_amount).toBe(exp.discount_amount);
          }
          if (exp.final_amount !== undefined) {
            expect.soft(body.final_amount).toBe(exp.final_amount);
          }
          // Kiểu 1: DOM state.
          await expect(page.getByText('Tiết kiệm:')).toContainText(exp.discount_text);
          await expect(page.getByText('Thành tiền:')).toContainText(exp.final_text);
          break;
        }

        case 'api_apply': {
          const points: Point[] = input.points ?? [input];
          for (const p of points) {
            const { token, userId } = await setupUser(request, p);
            if (p.usage_count && p.coupon_id) {
              for (let i = 0; i < p.usage_count; i += 1) {
                const usage = await callApi(request, 'POST', '/api/coupon-usage', { coupon_id: p.coupon_id }, token);
                expect(usage.status(), 'setup coupon usage').toBeLessThan(300);
              }
            }
            // Human review: PHẢI truyền token — nếu không, user_mode 'malformed'
            // không bao giờ được gửi tới server và tc_13 chỉ trùng với tc_12.
            const res = await callApi(request, 'POST', '/api/apply-coupon', {
              code: p.code,
              total_amount: p.total,
              user_id: userId,
            }, token);
            // Kiểu 3: network status + payload.
            const body = await assertApiResult(res, p);
            if (p.discount_amount !== undefined) expect(body.discount_amount).toBe(p.discount_amount);
            if (p.final_amount !== undefined) expect(body.final_amount).toBe(p.final_amount);
          }
          break;
        }

        case 'api_fixed_clamp': {
          const adminToken = await login(request, ADMIN_EMAIL, ADMIN_PASS);
          const code = `${input.code}_${Date.now()}`;
          const created = await callApi(request, 'POST', '/api/admin/coupons', {
            code,
            type: input.type,
            discount_value: input.discount_value,
            min_order_amount: input.min_order_amount,
            expired_at: input.expired_at,
            max_uses_per_user: input.max_uses_per_user,
          }, adminToken);
          expect(created).toBeOK();
          const couponId = (await created.json()).id as number;
          try {
            const res = await callApi(request, 'POST', '/api/apply-coupon', {
              code, total_amount: input.total, user_id: 2,
            });
            expect(res.status()).toBe(exp.status);
            const body = await res.json();
            // SRS: không được trả final_amount âm.
            expect(body.final_amount).toBeGreaterThanOrEqual(exp.min_final_amount);
          } finally {
            await callApi(request, 'DELETE', `/api/admin/coupons/${couponId}`, undefined, adminToken);
          }
          break;
        }

        case 'api_inactive_coupon': {
          const adminToken = await login(request, ADMIN_EMAIL, ADMIN_PASS);
          const code = `${input.code}_${Date.now()}`;
          const created = await callApi(request, 'POST', '/api/admin/coupons', {
            code,
            type: input.type,
            discount_value: input.discount_value,
            min_order_amount: input.min_order_amount,
            expired_at: input.expired_at,
            max_uses_per_user: input.max_uses_per_user,
          }, adminToken);
          expect(created).toBeOK();
          const couponId = (await created.json()).id as number;
          try {
            const db = new DatabaseSync(DB_PATH);
            try {
              // Human review: prepare/tham số hoá thay vì nối chuỗi SQL.
              db.prepare('UPDATE coupons SET is_active = 0 WHERE id = ?').run(couponId);
            } finally {
              db.close();
            }
            const res = await callApi(request, 'POST', '/api/apply-coupon', {
              code, total_amount: input.total, user_id: 2,
            });
            expect(res.status()).toBe(exp.status);
            expect((await res.json()).error).toContain(exp.error);
          } finally {
            // Human review: dọn coupon ngay cả khi assertion fail.
            await callApi(request, 'DELETE', `/api/admin/coupons/${couponId}`, undefined, adminToken);
          }
          break;
        }

        case 'api_checkout_integration': {
          const token = await login(request, USER_EMAIL, USER_PASS);
          const applied = await callApi(request, 'POST', '/api/apply-coupon', {
            code: input.code, total_amount: input.total, user_id: 2,
          });
          expect(applied).toBeOK();
          const coupon = await applied.json();
          expect(coupon.final_amount).toBe(exp.final_amount);
          const checkout = await callApi(request, 'POST', '/api/checkout', {
            items: [], total_amount: coupon.final_amount, coupon_id: coupon.coupon_id,
            shipping_address: '123 Le Loi, TP.HCM',
          }, token);
          expect(checkout).toBeOK();
          const usage = await callApi(request, 'POST', '/api/coupon-usage', { coupon_id: coupon.coupon_id }, token);
          expect(usage).toBeOK();
          // Kiểu 2: collection/count — đơn hàng xuất hiện trong lịch sử với tổng đúng.
          const history = await callApi(request, 'GET', '/api/orders/my-orders', undefined, token);
          expect(history).toBeOK();
          const orders = (await history.json()) as Array<{ total_amount: number }>;
          expect(orders.length).toBeGreaterThan(0);
          expect(orders.some((o) => o.total_amount === exp.total)).toBe(true);
          break;
        }

        default:
          throw new Error(`Scenario chưa được automation: ${data.scenario}`);
      }
      });
    });
  }
});
