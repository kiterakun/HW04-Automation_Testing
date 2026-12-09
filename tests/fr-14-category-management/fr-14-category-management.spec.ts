import { test, expect } from '@playwright/test';
import { loadCases } from '../data-loader';

// FR-14 — Category Management (CRUD)
// Sinh theo prompt ladder: skeleton (Prompt 3). Chưa có assertion đầy đủ.
const cases = loadCases('fr-14-category-management');

test.describe('FR-14 — Quản lý Danh mục', () => {
  for (const data of cases) {
    test(`${data.case_id} — ${data.type}`, async () => {
      // TODO_ASSERT (Prompt 4): DOM state + collection + network.
      expect(data.expect).toBeDefined();
    });
  }
});
