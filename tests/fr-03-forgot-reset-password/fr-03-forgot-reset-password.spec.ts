import { test, expect } from '@playwright/test';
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
  getOtp,
  resetPassword,
  restoreUserPassword,
  captureDialog,
} from '../helpers';

// Prompt 1 — selector đã rà soát: form FR-03 không có data-testid nên dùng role/type + vị trí.
// Prompt 4 — 4 kiểu assertion: DOM state, collection/count, network, URL/state.
const cases = loadCases('fr-03-forgot-reset-password');

async function requestOtpViaUi(page: import('@playwright/test').Page, email: string): Promise<string> {
  await page.goto(`${WEB}/forgot-password`);
  await page.locator('input[type="text"]').first().fill(email);
  await page.getByRole('button', { name: 'Lấy mã OTP' }).click();
  await expect(page.locator('div.bg-green-100')).toBeVisible();
  const text = (await page.locator('div.bg-green-100').textContent()) ?? '';
  return (text.match(/\d{4,8}/) ?? [''])[0];
}

async function submitResetForm(
  page: import('@playwright/test').Page,
  otp: string,
  password: string,
) {
  await page.locator('input[type="text"]').first().fill(otp);
  await page.locator('input[type="password"]').first().fill(password);
  await page.getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
}

test.describe('FR-03 — Quên mật khẩu & Đặt lại mật khẩu', () => {
  test.describe.configure({ mode: 'serial' });

  for (const data of cases) {
    test(`${data.case_id} — ${data.type} — ${data.scenario}`, async ({ page, request }) => {
      const input = data.input;
      const exp = data.expect;

      switch (data.scenario) {
        case 'request_otp': {
          const otp = await requestOtpViaUi(page, input.email);
          // Kiểu 1 (DOM state) + kiểu 2 (collection/count).
          await expect(page.locator('div.bg-green-100')).toContainText(exp.visible_text);
          expect(otp.length).toBeGreaterThan(0);
          await expect(page.getByRole('button', { name: 'Đặt lại mật khẩu' })).toHaveCount(1);
          break;
        }

        case 'request_otp_not_found': {
          const readDialog = captureDialog(page);
          await page.goto(`${WEB}/forgot-password`);
          await page.locator('input[type="text"]').first().fill(input.email);
          await page.getByRole('button', { name: 'Lấy mã OTP' }).click();
          await expect.poll(readDialog).toContain(exp.error);
          // Kiểu 4 (URL/state).
          await expect(page).toHaveURL(/\/forgot-password$/);
          break;
        }

        case 'reset_success': {
          try {
            const otp = await requestOtpViaUi(page, input.email);
            const readDialog = captureDialog(page);
            await submitResetForm(page, otp, input.new_password);
            await expect.poll(readDialog).toContain(exp.visible_text);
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
          expect(otp).not.toBe(input.otp);
          const readDialog = captureDialog(page);
          await submitResetForm(page, input.otp, input.new_password);
          await expect.poll(readDialog).toContain(exp.error);
          await expect(page).toHaveURL(/\/forgot-password$/);
          break;
        }

        case 'weak_password': {
          const otp = await requestOtpViaUi(page, input.email);
          const readDialog = captureDialog(page);
          await submitResetForm(page, otp, input.new_password);
          await expect.poll(readDialog).toContain(exp.error);
          break;
        }

        case 'boundary_password': {
          try {
            const otp = await requestOtpViaUi(page, input.email);
            const readDialog = captureDialog(page);
            await submitResetForm(page, otp, input.new_password);
            if (exp.expect_success) {
              await expect.poll(readDialog).toContain(exp.visible_text);
              await expect(page).toHaveURL(/\/login$/);
            } else {
              await expect.poll(readDialog).toContain(exp.error);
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
          const adminToken = await login(request, ADMIN_EMAIL, ADMIN_PASS);
          expect(adminToken).toBeTruthy();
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
          await expect(page.locator('input').first()).toHaveAttribute('type', exp.input_type);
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
            const readDialog = captureDialog(page);
            await submitResetForm(page, otp, input.new_password);
            await expect.poll(readDialog).toContain(exp.visible_text);
            await expect(page).toHaveURL(/\/login$/);
          } finally {
            await restoreUserPassword(request);
          }
          break;
        }

        case 'step_indicator_and_otp_length': {
          await page.goto(`${WEB}/forgot-password`);
          // Kiểu 1 + 2: Step Indicator theo SRS FR-03.
          await expect(page.getByText(exp.step_text)).toBeVisible();
          const otp = await getOtp(request, input.email);
          // Kiểu 3: network payload — OTP 6 chữ số theo SEC-07/SRS.
          expect(otp).toHaveLength(exp.otp_length);
          expect(otp).toMatch(/^\d{6}$/);
          break;
        }

        case 'weak_password_short': {
          const otp = await requestOtpViaUi(page, input.email);
          const readDialog = captureDialog(page);
          await submitResetForm(page, otp, input.new_password);
          await expect.poll(readDialog).toContain(exp.error);
          break;
        }

        default:
          throw new Error(`Scenario chưa được automation: ${data.scenario}`);
      }
    });
  }
});
