import type { APIRequestContext, Page } from '@playwright/test';
import { expect } from '@playwright/test';

// Prompt 1 — selector ổn định: API trước, UI sau (hybrid đã được chủ sở hữu xác nhận).
export const API = process.env.API_BASE || 'http://localhost:3000';
export const WEB = process.env.WEB_BASE || 'http://localhost:5173';
export const ADMIN = process.env.ADMIN_BASE || 'http://localhost:5174';

export const ADMIN_EMAIL = 'admin@eshop.com';
export const ADMIN_PASS = 'Admin123!';
export const USER_EMAIL = 'test@eshop.com';
export const USER_PASS = 'Test1234!';

export async function login(
  request: APIRequestContext,
  email: string,
  password: string,
): Promise<string> {
  const res = await request.post(`${API}/api/login`, { data: { email, password } });
  expect(res, `login ${email}`).toBeOK();
  const body = await res.json();
  return body.token as string;
}

export function bearer(token?: string): Record<string, string> | undefined {
  return token ? { Authorization: `Bearer ${token}` } : undefined;
}

export async function callApi(
  request: APIRequestContext,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  pathName: string,
  data?: unknown,
  token?: string,
) {
  return request.fetch(`${API}${pathName}`, {
    method,
    data,
    headers: bearer(token),
  });
}

export async function getOtp(request: APIRequestContext, email: string): Promise<string> {
  const res = await callApi(request, 'POST', '/api/forgot-password', { email });
  expect(res, 'forgot-password').toBeOK();
  const body = await res.json();
  return String(body.resetToken);
}

export async function resetPassword(
  request: APIRequestContext,
  email: string,
  otp: string,
  newPassword: string,
) {
  return callApi(request, 'POST', '/api/reset-password', {
    email,
    resetToken: otp,
    newPassword,
  });
}

/** Kiểu assertion network dùng chung: status + thông báo lỗi/thành công. */
export async function assertApiResult(
  res: import('@playwright/test').APIResponse,
  expected: { status: number; error?: string; message?: string },
): Promise<any> {
  expect(res.status()).toBe(expected.status);
  const body = await res.json().catch(() => ({}));
  if (expected.error) expect(body.error ?? body.message).toContain(expected.error);
  if (expected.message) expect(body.message ?? body.error).toContain(expected.message);
  return body;
}

export async function restoreUserPassword(request: APIRequestContext): Promise<void> {
  const otp = await getOtp(request, USER_EMAIL);
  const res = await resetPassword(request, USER_EMAIL, otp, USER_PASS);
  expect(res, 'restore test user password').toBeOK();
}

/** Bắt dialog alert của UI và trả về hàm đọc nội dung (không dùng wait cố định). */
export function captureDialog(page: Page): () => string {
  let message = '';
  page.once('dialog', async (dialog) => {
    message = dialog.message();
    await dialog.accept();
  });
  return () => message;
}

export async function injectToken(page: Page, key: 'token' | 'adminToken', token: string) {
  await page.addInitScript(
    ([storageKey, value]) => localStorage.setItem(storageKey as string, value as string),
    [key, token],
  );
}
