import { test, expect } from '@playwright/test';
import { loadCases } from '../data-loader';
import {
  ADMIN,
  ADMIN_EMAIL,
  ADMIN_PASS,
  USER_EMAIL,
  USER_PASS,
  login,
  callApi,
  injectToken,
  assertApiResult,
} from '../helpers';

// Prompt 1 — selector: Admin UI dùng <li> "Danh mục", input placeholder cố định, bảng <tr>.
// Prompt 4 — DOM state, collection/count, network status/payload, URL/state.
const cases = loadCases('fr-14-category-management');

type TokenMode = 'admin' | 'user' | 'none' | 'malformed';

async function tokenFor(request: import('@playwright/test').APIRequestContext, mode: TokenMode = 'admin') {
  if (mode === 'none') return undefined;
  if (mode === 'malformed') return 'abc.def.ghi';
  if (mode === 'user') return login(request, USER_EMAIL, USER_PASS);
  return login(request, ADMIN_EMAIL, ADMIN_PASS);
}

async function createCategory(request: import('@playwright/test').APIRequestContext, name: string): Promise<number> {
  const token = await tokenFor(request, 'admin');
  const res = await callApi(request, 'POST', '/api/categories', { name }, token);
  expect(res, 'setup create category').toBeOK();
  return (await res.json()).id as number;
}

async function categories(request: import('@playwright/test').APIRequestContext): Promise<Array<{ id: number; name: string }>> {
  const res = await callApi(request, 'GET', '/api/categories');
  expect(res).toBeOK();
  return res.json();
}

test.describe('FR-14 — Quản lý Danh mục', () => {
  // Không dùng mode:'serial': case defect expected-fail không được skip case sau.
  // workers:1 trong config vẫn giữ thứ tự chạy.

  for (const data of cases) {
    test(`${data.case_id} — ${data.type} — ${data.scenario}`, async ({ page, request }, testInfo) => {
      if (data.defect) testInfo.annotations.push({ type: 'defect', description: data.defect });
      const input = data.input;
      const exp = data.expect;

      // test.step để HTML report hiển thị rõ scenario của từng case.
      await test.step(`${data.case_id} / ${data.scenario}`, async () => {
      switch (data.scenario) {
        case 'ui_create': {
          const token = await tokenFor(request, 'admin');
          await injectToken(page, 'adminToken', token as string);
          await page.goto(`${ADMIN}/`);
          await page.getByText('Danh mục', { exact: true }).first().click();
          const before = await page.locator('table tbody tr').count();
          await page.locator('input[placeholder="Tên danh mục mới"]').fill(input.name);
          const responsePromise = page.waitForResponse(
            (r) => r.url().includes('/api/categories') && r.request().method() === 'POST',
          );
          await page.getByRole('button', { name: 'Thêm mới' }).click();
          const response = await responsePromise;
          // Kiểu 3: network + kiểu 1: DOM state.
          expect(response.status()).toBe(exp.status);
          await expect(page.getByRole('heading', { name: 'Quản lý Danh mục' })).toBeVisible();
          // Kiểu 2: collection/count. Firefox chậm hơn Chromium khi React fetchData()
          // sau POST — dùng toPass thay vì assert một lần (tránh fail giả theo browser).
          await expect(async () => {
            await expect(page.locator('table tbody tr')).toHaveCount(before + 1);
            await expect(page.locator('table tbody')).toContainText(input.name);
          }).toPass({ timeout: 5000 });
          const created = (await categories(request)).find((c) => c.name === input.name);
          if (created) await callApi(request, 'DELETE', `/api/categories/${created.id}`, undefined, token);
          break;
        }

        case 'api_create': {
          const token = await tokenFor(request, input.token_mode ?? 'admin');
          const payload = input.omit_name ? {} : { name: input.name };
          const res = await callApi(request, 'POST', '/api/categories', payload, token);
          const body = await assertApiResult(res, exp);
          if (exp.created) {
            const list = await categories(request);
            expect(list.some((c) => c.id === body.id && c.name === input.name)).toBe(true);
            await callApi(request, 'DELETE', `/api/categories/${body.id}`, undefined, await tokenFor(request, 'admin'));
          }
          break;
        }

        case 'api_read': {
          const res = await callApi(request, 'GET', '/api/categories');
          expect(res.status()).toBe(exp.status);
          const body = await res.json();
          // Kiểu 2: collection/count.
          expect(Array.isArray(body)).toBe(true);
          if (exp.min_count !== undefined) expect(body.length).toBeGreaterThanOrEqual(exp.min_count);
          if (exp.exact_count !== undefined) expect(body).toHaveLength(exp.exact_count);
          if (exp.contains) expect(body.map((c: { name: string }) => c.name)).toContain(exp.contains);
          break;
        }

        case 'api_delete': {
          let id: number | string = input.id ?? 0;
          if (input.id_mode === 'created') id = await createCategory(request, input.setup_name ?? 'Delete me');
          if (input.id_mode === 'max') {
            const list = await categories(request);
            id = Math.max(...list.map((c) => c.id));
          }
          if (input.id_mode === 'product_category') {
            // tc_15: chọn danh mục đang được sản phẩm tham chiếu, không hardcode id=1.
            const products = await (await callApi(request, 'GET', '/api/products')).json();
            id = products[0]?.category_id ?? 1;
          }
          const token = await tokenFor(request, input.token_mode ?? 'admin');
          const res = await callApi(request, 'DELETE', `/api/categories/${id}`, undefined, token);

          // Human review: đưa assertion "sản phẩm mồ côi" (BUG-05) LÊN TRƯỚC
          // assert status. Nếu không, status lệch (200 thay vì 400) che mất defect.
          if (data.case_id === 'tc_15') {
            const products = await (await callApi(request, 'GET', '/api/products')).json();
            const dangling = products.filter((p: { category_id: number }) => p.category_id === Number(id));
            await expect(dangling, 'không được để sản phẩm mồ côi').toHaveLength(0);
          }

          await assertApiResult(res, exp); // bỏ biến `body` không dùng

          const after = await categories(request);
          if (exp.still_exists) {
            expect(after.some((c) => String(c.id) === String(id))).toBe(true);
          } else if (exp.removed) {
            expect(after.some((c) => String(c.id) === String(id))).toBe(false);
          }
          break;
        }

        case 'api_update': {
          const token = await tokenFor(request, input.token_mode ?? 'admin');
          const listBefore = await categories(request);
          // Human review: fallback khi seed id=2 đã bị xoá ở lần chạy trước (tc_18).
          const id = listBefore.some((c) => c.id === input.id)
            ? input.id
            : listBefore[0]?.id ?? input.id;
          const original = listBefore.find((c) => c.id === id)?.name ?? 'Laptop';
          try {
            const res = await callApi(request, 'PUT', `/api/categories/${id}`, { name: input.name }, token);
            expect(res.status()).toBe(exp.status);
            const body = await res.json();
            if (exp.message) expect(body.message ?? body.error).toContain(exp.message);
            if (exp.status === 200) {
              const list = await categories(request);
              expect(list.find((c) => c.id === id)?.name).toBe(input.name);
            }
          } finally {
            await callApi(request, 'PUT', `/api/categories/${id}`, { name: original }, await tokenFor(request, 'admin'));
          }
          break;
        }

        case 'api_empty_list': {
          const token = await tokenFor(request, 'admin');
          const before = await categories(request);
          try {
            for (const c of before) await callApi(request, 'DELETE', `/api/categories/${c.id}`, undefined, token);
            const res = await callApi(request, 'GET', '/api/categories');
            expect(res.status()).toBe(exp.status);
            expect(await res.json()).toEqual([]);
          } finally {
            // Human review: case này xoá TOÀN BỘ seed category. Khôi phục để
            // các case sau (và lần chạy sau) không chết vì DB rỗng.
            for (const c of before) {
              await callApi(request, 'POST', '/api/categories', { name: c.name }, token);
            }
          }
          break;
        }

        case 'api_long_name': {
          const token = await tokenFor(request, 'admin');
          const name = 'Z'.repeat(input.length);
          const res = await callApi(request, 'POST', '/api/categories', { name }, token);
          // Human review: assert cũ chấp nhận gần như mọi status -> vô nghĩa.
          // SRS không quy định max length; chỉ 5xx là defect chắc chắn.
          expect.soft(res.status(), 'không được trả 5xx cho tên dài').toBeLessThan(500);
          const body = await res.json();
          if (body.id) await callApi(request, 'DELETE', `/api/categories/${body.id}`, undefined, token);
          break;
        }

        default:
          throw new Error(`Scenario chưa được automation: ${data.scenario}`);
      }
      });
    });
  }
});
