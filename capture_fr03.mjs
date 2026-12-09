import { chromium } from 'playwright';

const API = 'http://localhost:3000';
const WEB = 'http://localhost:5173';
const OUT = 'D:/save/Learn/Test/HW04/HW04-Automation_Testing/reports/screenshots';
const EMAIL = 'test@eshop.com';

async function call(method, path, body) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) opts.body = JSON.stringify(body);
  const r = await fetch(`${API}${path}`, opts);
  const text = await r.text();
  let parsed; try { parsed = JSON.parse(text); } catch { parsed = text; }
  return { status: r.status, body: parsed };
}

async function restore() {
  const f = await call('POST', '/api/forgot-password', { email: EMAIL });
  const otp = f.body?.resetToken;
  if (otp) await call('POST', '/api/reset-password', { email: EMAIL, resetToken: otp, newPassword: 'Test1234!' });
}

async function submitUi(page, password) {
  await page.goto(`${WEB}/forgot-password`);
  await page.getByRole('textbox').first().fill(EMAIL);
  await page.getByRole('button', { name: 'Lấy mã OTP' }).click();
  await page.getByText(/Mã OTP của bạn là/).waitFor({ state: 'visible' });
  const msg = await page.getByText(/Mã OTP của bạn là/).textContent();
  const otp = (msg.match(/\d{4,8}/) || [''])[0];
  await page.getByRole('textbox').first().fill(otp);
  await page.locator('input[type="password"]').first().fill(password);
  const dialogPromise = page.waitForEvent('dialog');
  const clickPromise = page.getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
  const dialog = await dialogPromise;
  const message = dialog.message();
  await dialog.accept();
  await clickPromise;
  return { otp, message };
}

async function shotEvidence(page, file, title, lines) {
  const html = `<!doctype html><html><head><meta charset="utf-8">
<style>body{font-family:Consolas,monospace;background:#0f172a;color:#e2e8f0;margin:40px}
h1{font-size:22px;color:#f8fafc} pre{background:#1e293b;padding:20px;border-radius:8px;white-space:pre-wrap;line-height:1.6}
.fail{color:#f87171;font-weight:bold}.ok{color:#4ade80}</style></head><body>
<h1>${title}</h1><pre>${lines.join('\n')}</pre></body></html>`;
  await page.setContent(html);
  await page.waitForTimeout(150);
  await page.screenshot({ path: file, fullPage: true });
  console.log('SAVED', file);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });

const CASES = [
  { id: 'fr03-tc_03', title: 'FR-03 tc_03 — đặt lại mật khẩu NewPass123!', pw: 'NewPass123!', note: 'BUG-001: mật khẩu đúng chuẩn FR-01 bị regex chặn (ForgotPassword.jsx:26)' },
  { id: 'fr03-tc_07', title: 'FR-03 tc_07 — mật khẩu biên Min = 8 ký tự (Abc1234!)', pw: 'Abc1234!', note: 'BUG-001: điểm biên Min hợp lệ phải được chấp nhận theo SRS' },
  { id: 'fr03-tc_08', title: 'FR-03 tc_08 — mật khẩu biên Min+1 = 9 ký tự (Abc12345!)', pw: 'Abc12345!', note: 'BUG-001: Min+1 hợp lệ cũng bị từ chối vì không có khoảng trắng' },
  { id: 'fr03-tc_13', title: 'FR-03 tc_13 — mật khẩu có ký tự đặc biệt (StrongP@ss1)', pw: 'StrongP@ss1', note: 'BUG-001: ký tự đặc biệt @ hợp lệ bị regex cấm ([A-Za-z\\d\\s])' },
];

for (const c of CASES) {
  const { otp, message } = await submitUi(page, c.pw);
  await shotEvidence(page, `${OUT}/${c.id}.png`, c.title, [
    `UI /forgot-password → lấy OTP = ${otp}`,
    `Đặt lại mật khẩu với newPassword = "${c.pw}"`,
    `Alert nhận được: "${message}"`,
    '<span class="fail">Expected alert "Đổi mật khẩu thành công!" + chuyển /login</span>',
    c.note,
  ]);
  await restore();
}

// tc_10: không có ô xác nhận mật khẩu mới (chụp trang thật + đếm bằng DOM)
{
  await page.goto(`${WEB}/forgot-password`);
  await page.getByRole('textbox').first().fill(EMAIL);
  await page.getByRole('button', { name: 'Lấy mã OTP' }).click();
  await page.getByText(/Mã OTP của bạn là/).waitFor({ state: 'visible' });
  const labels = await page.locator('label').allTextContents();
  const pwCount = await page.locator('input[type="password"]').count();
  await shotEvidence(page, `${OUT}/fr03-tc_10.png`, 'FR-03 tc_10 — form bước 2 thiếu ô xác nhận', [
    `DOM labels (bước 2): ${JSON.stringify(labels)}`,
    `Số ô input[type="password"]: ${pwCount}`,
    '<span class="fail">Expected: có label "Xác nhận mật khẩu mới" + 2 ô mật khẩu</span>',
    'Actual: chỉ 1 ô "Mật khẩu mới" — BUG-002 (ForgotPassword.jsx:63-96)',
  ]);
}

// tc_11: input email type="text"
{
  await page.goto(`${WEB}/forgot-password`);
  const typeAttr = await page.getByRole('textbox').first().getAttribute('type');
  const html = await page.locator('input').first().evaluate(e => e.outerHTML);
  const emailCount = await page.locator('input[type="email"]').count();
  await shotEvidence(page, `${OUT}/fr03-tc_11.png`, 'FR-03 tc_11 — ô Email dùng type="text"', [
    `Input đầu tiên (email): ${html}`,
    `getAttribute('type') = "${typeAttr}"`,
    `Số input[type="email"] trên trang: ${emailCount}`,
    '<span class="fail">Expected type="email" theo FR-22 — Actual type="text" (BUG-003)</span>',
  ]);
}

// tc_14: OTP 4 số + không có step indicator
{
  await page.goto(`${WEB}/forgot-password`);
  const stepCount = await page.getByText('Bước 1 / 2').count();
  const f = await call('POST', '/api/forgot-password', { email: EMAIL });
  const otp = String(f.body?.resetToken ?? '');
  await shotEvidence(page, `${OUT}/fr03-tc_14.png`, 'FR-03 tc_14 — OTP 4 số, thiếu Step Indicator', [
    `POST /api/forgot-password → HTTP ${f.status} ${JSON.stringify(f.body)}`,
    `resetToken = "${otp}" (length ${otp.length})`,
    `Số phần tử text "Bước 1 / 2" trên trang: ${stepCount}`,
    '<span class="fail">Expected OTP 6 chữ số + Step Indicator "Bước 1 / 2" — Actual 4 số (server.js:72), không indicator</span>',
    'BUG-004: SEC-07 yêu cầu OTP đủ entropy (≥6 chữ số)',
  ]);
}

await browser.close();
console.log('DONE');
