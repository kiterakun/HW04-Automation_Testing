import {{ test, expect }} from '@playwright/test';
import {{ readFileSync }} from 'node:fs';
import path from 'node:path';

// FR: FR-14 — Category Management
// Sinh theo prompt ladder; xem references/prompt-ladder.md.
const dataFile = path.join(__dirname, '..', 'data', 'fr-14-category-management.json');
const {{ cases }} = JSON.parse(readFileSync(dataFile, 'utf-8'));

test.describe('FR-14 — Category Management', () => {{
  for (const data of cases) {{
    test(`${{data.case_id}} — ${{data.type}}`, async ({{ page }}) => {{
      // TODO_ASSERT: xem references/assertion-patterns.md (toi thieu 3 kieu assertion).
      // TODO_SELECTOR: thay bang getByRole / getByTestId on dinh.
      expect(data.expect).toBeDefined();
    }});
  }}
}});
