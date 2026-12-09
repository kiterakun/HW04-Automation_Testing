import { readFileSync } from 'node:fs';
import path from 'node:path';

// Prompt 2 + Prompt 5 — schema chung cho mọi FR; dữ liệu nằm hoàn toàn ở tests/data/*.json.
export interface CaseData {
  case_id: string;
  type: 'positive' | 'negative' | 'edge' | 'informational';
  scenario: string;
  input: Record<string, any>;
  expect: Record<string, any>;
  defect?: string;
}

export function loadCases(slug: string): CaseData[] {
  const file = path.join(__dirname, 'data', `${slug}.json`);
  const parsed = JSON.parse(readFileSync(file, 'utf-8'));
  return (parsed.cases ?? []) as CaseData[];
}
