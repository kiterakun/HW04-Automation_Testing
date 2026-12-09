import { chromium } from 'playwright';

const WEB = 'http://localhost:5173';
const OUT = 'D:/save/Learn/Test/HW04/HW04-Automation_Testing/reports/screenshots/fr03-tc_11.png';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
await page.goto(`${WEB}/forgot-password`);
await page.waitForSelector('input');

const info = await page.evaluate(() => {
  const inputs = [...document.querySelectorAll('input')].map((e) => ({
    type: e.getAttribute('type'),
    placeholder: e.getAttribute('placeholder'),
    required: e.hasAttribute('required'),
    outerHTML: e.outerHTML,
  }));
  return {
    inputs,
    emailCount: document.querySelectorAll('input[type="email"]').length,
    firstType: inputs[0]?.type,
  };
});

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const lines = [
  esc(`Trang: ${WEB}/forgot-password (bước 1)`),
  esc(`Input đầu tiên (email): type="${info.firstType}"`),
  ...info.inputs.map((i, idx) => esc(`  input[${idx}] type="${i.type}" required=${i.required} outerHTML=${i.outerHTML}`)),
  esc(`getAttribute('type') = "${info.firstType}"`),
  esc(`Số input[type="email"] trên trang: ${info.emailCount}`),
  '<span class="fail">Expected type="email" theo FR-22 — Actual type="text" (BUG-003)</span>',
  esc('Mã nguồn: frontend-web/src/pages/ForgotPassword.jsx:50 dùng input type="text"'),
];

const html = `<!doctype html><html><head><meta charset="utf-8">
<style>body{font-family:Consolas,monospace;background:#0f172a;color:#e2e8f0;margin:40px}
h1{font-size:22px;color:#f8fafc} pre{background:#1e293b;padding:20px;border-radius:8px;white-space:pre-wrap;line-height:1.6;word-break:break-all}
.fail{color:#f87171;font-weight:bold}</style></head><body>
<h1>FR-03 tc_11 — ô Email dùng type="text"</h1><pre>${lines.join('\n')}</pre></body></html>`;

await page.setContent(html);
await page.waitForTimeout(150);
await page.screenshot({ path: OUT, fullPage: true });
console.log('SAVED', OUT);
console.log(JSON.stringify(info, null, 2));
await browser.close();
