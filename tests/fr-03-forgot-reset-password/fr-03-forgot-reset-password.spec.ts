import { test, expect } from '@playwright/test';
import { loadCases } from '../data-loader';

// FR-03 — Forgot Password and Reset (2 steps)
// Sinh theo prompt ladder: skeleton (Prompt 3). Chưa có assertion đầy đủ.
const cases = loadCases('fr-03-forgot-reset-password');

test.describe('FR-03 — Quên mật khẩu & Đặt lại mật khẩu', () => {
  for (const data of cases) {
    test(`${data.case_id} — ${data.type}`, async () => {
      // TODO_ASSERT (Prompt 4): DOM state + collection + network.
      expect(data.expect).toBeDefined();
    });
  }
});
