import { test, expect } from '@playwright/test';
import { loadCases } from '../data-loader';

// FR-09 — Discount Coupons
// Sinh theo prompt ladder: skeleton (Prompt 3). Chưa có assertion đầy đủ.
const cases = loadCases('fr-09-discount-coupons');

test.describe('FR-09 — Mã Giảm Giá', () => {
  for (const data of cases) {
    test(`${data.case_id} — ${data.type}`, async () => {
      // TODO_ASSERT (Prompt 4): DOM state + collection + network.
      expect(data.expect).toBeDefined();
    });
  }
});
