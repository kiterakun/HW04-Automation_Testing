import { test, expect } from '@playwright/test';
import { loadCases } from '../data-loader';
import {
  WEB,
  USER_EMAIL,
  login,
  getOtp,
  resetPassword,
  restoreUserPassword,
} from '../helpers';

// Human review / fix:
//  - selector: thay div.bg-green-100 (class Tailwind) bằng getByText(ngữ nghĩa).
//  - dialog: thay expect.poll(callback đọc biến closure) bằng page.waitForEvent('dialog').
//  - assertion: bỏ assert không liên quan (admin login), dùng expect.soft cho
//    "Bước 1 / 2" để defect OTP 4/6 chữ số không bị che.
//  - import: bỏ API, USER_PASS, ADMIN_*, callApi, captureDialog (không dùng).
const cases = loadCases('fr-03-forgot-reset-password');
type Page = import('@playwright/test').Page;

const OTP_MESSAGE = /Mã OTP của bạn là/;

async function requestOtpViaUi(page: Page, email: string): Promise<string> {
  await page.goto(`${WEB}/forgot-password`);
  // Step 1 chỉ có một textbox; dùng role thay vì input[type="text"] positional.
  await page.getByRole('textbox').first().fill(email);
  await page.getByRole('button', { name: 'Lấy mã OTP' }).click();
  const message = page.getByText(OTP_MESSAGE);
  await expect(message).toBeVisible();
  const text = (await message.textContent()) ?? '';
  return (text.match(/\d{4,8}/) ?? [''])[0];
}

async function submitResetForm(page: Page, otp: string, password: string) {
  // Step 2 chỉ có một textbox (ô OTP) — không còn form step 1 trong DOM.
  await page.getByRole('textbox').first().fill(otp);
  await page.locator('input[type="password"]').first().fill(password);
  await page.getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
}

/**
 * Đăng ký listener TRƯỚC khi click. Không await click trước khi accept dialog:
 * alert() chặn renderer nên click() chỉ resolve SAU khi dialog được dismiss —
 * await click trước sẽ deadlock tới hết timeout.
 */
async function submitAndReadDialog(page: Page, otp: string, password: string): Promise<string> {
  const dialogPromise = page.waitForEvent('dialog');
  const clickPromise = submitResetForm(page, otp, password);
  const dialog = await dialogPromise;
  const message = dialog.message();
  await dialog.accept();
  await clickPromise;
  return message;
}

test.describe('FR-03 — Quên mật khẩu & Đặt lại mật khẩu', () => {
  // Không dùng mode:'serial': một case expected-fail (defect thật) sẽ skip 11 case sau.
  // workers:1 trong config vẫn giữ thứ tự chạy và isolate state giữa các case.

  for (const data of cases) {
    test(`${data.case_id} — ${data.type} — ${data.scenario}`, async ({ page, request }, testInfo) => {
      if (data.defect) testInfo.annotations.push({ type: 'defect', description: data.defect });
      const input = data.input;
      const exp = data.expect;

      // test.step để HTML report hiển thị rõ scenario của từng case.
      await test.step(`${data.case_id} / ${data.scenario}`, async () => {
      switch (data.scenario) {
        case 'request_otp': {
          const otp = await requestOtpViaUi(page, input.email);
          // Kiểu 1 (DOM state) + kiểu 2 (collection/count).
          await expect(page.getByText(OTP_MESSAGE)).toContainText(exp.visible_text);
          expect(otp).toMatch(/^\d{4,8}$/);
          await expect(page.getByRole('button', { name: 'Đặt lại mật khẩu' })).toHaveCount(1);
          break;
        }

        case 'request_otp_not_found': {
          await page.goto(`${WEB}/forgot-password`);
          await page.getByRole('textbox').first().fill(input.email);
          const dialogPromise = page.waitForEvent('dialog');
          const clickPromise = page.getByRole('button', { name: 'Lấy mã OTP' }).click();
          const dialog = await dialogPromise;
          expect(dialog.message()).toContain(exp.error);
          await dialog.accept();
          await clickPromise;
          // Kiểu 4 (URL/state).
          await expect(page).toHaveURL(/\/forgot-password$/);
          break;
        }

        case 'reset_success': {
          try {
            const otp = await requestOtpViaUi(page, input.email);
            const message = await submitAndReadDialog(page, otp, input.new_password);
            expect(message).toContain(exp.visible_text);
            // Kiểu 4: redirect về login.
            await expect(page).toHaveURL(/\/login$/);
            // Kiểu 3: network — đăng nhập bằng mật khẩu mới.
            const token = await login(request, input.email, input.new_password);
            expect(token).toBeTruthy();
          } finally {
            await restoreUserPassword(request);
          }
          break;
        }

        case 'reset_wrong_otp': {
          const otp = await requestOtpViaUi(page, input.email);
          // Assert rằng OTP thật đã được lấy (thay vì so sánh may rủi với '9999').
          expect(otp).toMatch(/^\d+$/);
          const message = await submitAndReadDialog(page, input.otp, input.new_password);
          expect(message).toContain(exp.error);
          await expect(page).toHaveURL(/\/forgot-password$/);
          break;
        }

        case 'weak_password': {
          const otp = await requestOtpViaUi(page, input.email);
          const message = await submitAndReadDialog(page, otp, input.new_password);
          expect(message).toContain(exp.error);
          break;
        }

        case 'boundary_password': {
          try {
            const otp = await requestOtpViaUi(page, input.email);
            const message = await submitAndReadDialog(page, otp, input.new_password);
            if (exp.expect_success) {
              expect(message).toContain(exp.visible_text);
              await expect(page).toHaveURL(/\/login$/);
            } else {
              expect(message).toContain(exp.error);
            }
          } finally {
            await restoreUserPassword(request);
          }
          break;
        }

        case 'otp_other_email': {
          // Kiểu 3: network payload — OTP của user A không dùng được cho email B.
          const otpA = await getOtp(request, input.email_a);
          const res = await resetPassword(request, input.email_b, otpA, input.new_password);
          expect(res.status()).toBe(exp.status);
          expect((await res.json()).error).toContain(exp.error);
          // Bỏ assert login admin: không liên quan tới scenario, chỉ để "có network assert".
          break;
        }

        case 'confirm_field_missing': {
          await requestOtpViaUi(page, input.email);
          // Kiểu 2: count — SRS FR-03 bắt buộc có ô xác nhận mật khẩu mới.
          await expect(page.getByText(exp.confirm_label)).toHaveCount(exp.count);
          await expect(page.locator('input[type="password"]')).toHaveCount(exp.password_inputs);
          break;
        }

        case 'email_format': {
          await page.goto(`${WEB}/forgot-password`);
          // Kiểu 1: DOM state attribute — FR-22 yêu cầu type="email".
          await expect(page.getByRole('textbox').first()).toHaveAttribute('type', exp.input_type);
          await expect(page.locator('input[type="email"]')).toHaveCount(1);
          break;
        }

        case 'otp_reuse': {
          try {
            const otp = await getOtp(request, input.email);
            const first = await resetPassword(request, input.email, otp, input.temp_password);
            expect(first.status()).toBe(exp.first_status);
            const second = await resetPassword(request, input.email, otp, input.new_password);
            expect(second.status()).toBe(exp.status);
            expect((await second.json()).error).toContain(exp.error);
          } finally {
            await restoreUserPassword(request);
          }
          break;
        }

        case 'special_char_password': {
          try {
            const otp = await requestOtpViaUi(page, input.email);
            const message = await submitAndReadDialog(page, otp, input.new_password);
            expect(message).toContain(exp.visible_text);
            await expect(page).toHaveURL(/\/login$/);
          } finally {
            await restoreUserPassword(request);
          }
          break;
        }

        case 'step_indicator_and_otp_length': {
          await page.goto(`${WEB}/forgot-password`);
          // Kiểu 1 + 2: Step Indicator theo SRS FR-03.
          // expect.soft để defect "thiếu step indicator" không che defect OTP 4/6 số.
          await expect.soft(page.getByText(exp.step_text)).toBeVisible();
          const otp = await getOtp(request, input.email);
          // Kiểu 3: network payload — OTP 6 chữ số theo SEC-07/SRS.
          expect(otp).toHaveLength(exp.otp_length);
          expect(otp).toMatch(/^\d{6}$/);
          break;
        }

        case 'weak_password_short': {
          const otp = await requestOtpViaUi(page, input.email);
          const message = await submitAndReadDialog(page, otp, input.new_password);
          expect(message).toContain(exp.error);
          break;
        }

        default:
          throw new Error(`Scenario chưa được automation: ${data.scenario}`);
      }
      });
    });
  }
});
