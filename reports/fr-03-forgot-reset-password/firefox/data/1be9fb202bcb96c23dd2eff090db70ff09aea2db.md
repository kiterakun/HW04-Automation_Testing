# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr-03-forgot-reset-password\fr-03-forgot-reset-password.spec.ts >> FR-03 — Quên mật khẩu & Đặt lại mật khẩu >> tc_03 — positive — reset_success
- Location: tests\fr-03-forgot-reset-password\fr-03-forgot-reset-password.spec.ts:61:5

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected substring: "Đổi mật khẩu thành công!"
Received string:    "Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT."
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - link "EShop" [ref=e5] [cursor=pointer]:
      - /url: /
    - navigation [ref=e6]:
      - link "Giỏ hàng" [ref=e7] [cursor=pointer]:
        - /url: /cart
      - link "Đăng nhập" [ref=e8] [cursor=pointer]:
        - /url: /login
      - link "Đăng ký" [ref=e9] [cursor=pointer]:
        - /url: /register
  - main [ref=e10]:
    - generic [ref=e11]:
      - heading "Quên Mật Khẩu" [level=2] [ref=e12]
      - generic [ref=e13]:
        - generic [ref=e14]: "Mã OTP của bạn là: 3636"
        - generic [ref=e15]:
          - generic [ref=e16]: Mã OTP (4 số)
          - textbox [ref=e17]: "3636"
        - generic [ref=e18]:
          - generic [ref=e19]: Mật khẩu mới
          - textbox [ref=e20]: NewPass123!
        - button "Đặt lại mật khẩu" [active] [ref=e21] [cursor=pointer]
        - button "← Quay lại" [ref=e22] [cursor=pointer]
  - contentinfo [ref=e23]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | import { loadCases } from '../data-loader';
  3   | import {
  4   |   WEB,
  5   |   USER_EMAIL,
  6   |   login,
  7   |   getOtp,
  8   |   resetPassword,
  9   |   restoreUserPassword,
  10  | } from '../helpers';
  11  | 
  12  | // Human review / fix:
  13  | //  - selector: thay div.bg-green-100 (class Tailwind) bằng getByText(ngữ nghĩa).
  14  | //  - dialog: thay expect.poll(callback đọc biến closure) bằng page.waitForEvent('dialog').
  15  | //  - assertion: bỏ assert không liên quan (admin login), dùng expect.soft cho
  16  | //    "Bước 1 / 2" để defect OTP 4/6 chữ số không bị che.
  17  | //  - import: bỏ API, USER_PASS, ADMIN_*, callApi, captureDialog (không dùng).
  18  | const cases = loadCases('fr-03-forgot-reset-password');
  19  | type Page = import('@playwright/test').Page;
  20  | 
  21  | const OTP_MESSAGE = /Mã OTP của bạn là/;
  22  | 
  23  | async function requestOtpViaUi(page: Page, email: string): Promise<string> {
  24  |   await page.goto(`${WEB}/forgot-password`);
  25  |   // Step 1 chỉ có một textbox; dùng role thay vì input[type="text"] positional.
  26  |   await page.getByRole('textbox').first().fill(email);
  27  |   await page.getByRole('button', { name: 'Lấy mã OTP' }).click();
  28  |   const message = page.getByText(OTP_MESSAGE);
  29  |   await expect(message).toBeVisible();
  30  |   const text = (await message.textContent()) ?? '';
  31  |   return (text.match(/\d{4,8}/) ?? [''])[0];
  32  | }
  33  | 
  34  | async function submitResetForm(page: Page, otp: string, password: string) {
  35  |   // Step 2 chỉ có một textbox (ô OTP) — không còn form step 1 trong DOM.
  36  |   await page.getByRole('textbox').first().fill(otp);
  37  |   await page.locator('input[type="password"]').first().fill(password);
  38  |   await page.getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
  39  | }
  40  | 
  41  | /**
  42  |  * Đăng ký listener TRƯỚC khi click. Không await click trước khi accept dialog:
  43  |  * alert() chặn renderer nên click() chỉ resolve SAU khi dialog được dismiss —
  44  |  * await click trước sẽ deadlock tới hết timeout.
  45  |  */
  46  | async function submitAndReadDialog(page: Page, otp: string, password: string): Promise<string> {
  47  |   const dialogPromise = page.waitForEvent('dialog');
  48  |   const clickPromise = submitResetForm(page, otp, password);
  49  |   const dialog = await dialogPromise;
  50  |   const message = dialog.message();
  51  |   await dialog.accept();
  52  |   await clickPromise;
  53  |   return message;
  54  | }
  55  | 
  56  | test.describe('FR-03 — Quên mật khẩu & Đặt lại mật khẩu', () => {
  57  |   // Không dùng mode:'serial': một case expected-fail (defect thật) sẽ skip 11 case sau.
  58  |   // workers:1 trong config vẫn giữ thứ tự chạy và isolate state giữa các case.
  59  | 
  60  |   for (const data of cases) {
  61  |     test(`${data.case_id} — ${data.type} — ${data.scenario}`, async ({ page, request }, testInfo) => {
  62  |       if (data.defect) testInfo.annotations.push({ type: 'defect', description: data.defect });
  63  |       const input = data.input;
  64  |       const exp = data.expect;
  65  | 
  66  |       // test.step để HTML report hiển thị rõ scenario của từng case.
  67  |       await test.step(`${data.case_id} / ${data.scenario}`, async () => {
  68  |       switch (data.scenario) {
  69  |         case 'request_otp': {
  70  |           const otp = await requestOtpViaUi(page, input.email);
  71  |           // Kiểu 1 (DOM state) + kiểu 2 (collection/count).
  72  |           await expect(page.getByText(OTP_MESSAGE)).toContainText(exp.visible_text);
  73  |           expect(otp).toMatch(/^\d{4,8}$/);
  74  |           await expect(page.getByRole('button', { name: 'Đặt lại mật khẩu' })).toHaveCount(1);
  75  |           break;
  76  |         }
  77  | 
  78  |         case 'request_otp_not_found': {
  79  |           await page.goto(`${WEB}/forgot-password`);
  80  |           await page.getByRole('textbox').first().fill(input.email);
  81  |           const dialogPromise = page.waitForEvent('dialog');
  82  |           const clickPromise = page.getByRole('button', { name: 'Lấy mã OTP' }).click();
  83  |           const dialog = await dialogPromise;
  84  |           expect(dialog.message()).toContain(exp.error);
  85  |           await dialog.accept();
  86  |           await clickPromise;
  87  |           // Kiểu 4 (URL/state).
  88  |           await expect(page).toHaveURL(/\/forgot-password$/);
  89  |           break;
  90  |         }
  91  | 
  92  |         case 'reset_success': {
  93  |           try {
  94  |             const otp = await requestOtpViaUi(page, input.email);
  95  |             const message = await submitAndReadDialog(page, otp, input.new_password);
> 96  |             expect(message).toContain(exp.visible_text);
      |                             ^ Error: expect(received).toContain(expected) // indexOf
  97  |             // Kiểu 4: redirect về login.
  98  |             await expect(page).toHaveURL(/\/login$/);
  99  |             // Kiểu 3: network — đăng nhập bằng mật khẩu mới.
  100 |             const token = await login(request, input.email, input.new_password);
  101 |             expect(token).toBeTruthy();
  102 |           } finally {
  103 |             await restoreUserPassword(request);
  104 |           }
  105 |           break;
  106 |         }
  107 | 
  108 |         case 'reset_wrong_otp': {
  109 |           const otp = await requestOtpViaUi(page, input.email);
  110 |           // Assert rằng OTP thật đã được lấy (thay vì so sánh may rủi với '9999').
  111 |           expect(otp).toMatch(/^\d+$/);
  112 |           const message = await submitAndReadDialog(page, input.otp, input.new_password);
  113 |           expect(message).toContain(exp.error);
  114 |           await expect(page).toHaveURL(/\/forgot-password$/);
  115 |           break;
  116 |         }
  117 | 
  118 |         case 'weak_password': {
  119 |           const otp = await requestOtpViaUi(page, input.email);
  120 |           const message = await submitAndReadDialog(page, otp, input.new_password);
  121 |           expect(message).toContain(exp.error);
  122 |           break;
  123 |         }
  124 | 
  125 |         case 'boundary_password': {
  126 |           try {
  127 |             const otp = await requestOtpViaUi(page, input.email);
  128 |             const message = await submitAndReadDialog(page, otp, input.new_password);
  129 |             if (exp.expect_success) {
  130 |               expect(message).toContain(exp.visible_text);
  131 |               await expect(page).toHaveURL(/\/login$/);
  132 |             } else {
  133 |               expect(message).toContain(exp.error);
  134 |             }
  135 |           } finally {
  136 |             await restoreUserPassword(request);
  137 |           }
  138 |           break;
  139 |         }
  140 | 
  141 |         case 'otp_other_email': {
  142 |           // Kiểu 3: network payload — OTP của user A không dùng được cho email B.
  143 |           const otpA = await getOtp(request, input.email_a);
  144 |           const res = await resetPassword(request, input.email_b, otpA, input.new_password);
  145 |           expect(res.status()).toBe(exp.status);
  146 |           expect((await res.json()).error).toContain(exp.error);
  147 |           // Bỏ assert login admin: không liên quan tới scenario, chỉ để "có network assert".
  148 |           break;
  149 |         }
  150 | 
  151 |         case 'confirm_field_missing': {
  152 |           await requestOtpViaUi(page, input.email);
  153 |           // Kiểu 2: count — SRS FR-03 bắt buộc có ô xác nhận mật khẩu mới.
  154 |           await expect(page.getByText(exp.confirm_label)).toHaveCount(exp.count);
  155 |           await expect(page.locator('input[type="password"]')).toHaveCount(exp.password_inputs);
  156 |           break;
  157 |         }
  158 | 
  159 |         case 'email_format': {
  160 |           await page.goto(`${WEB}/forgot-password`);
  161 |           // Kiểu 1: DOM state attribute — FR-22 yêu cầu type="email".
  162 |           await expect(page.getByRole('textbox').first()).toHaveAttribute('type', exp.input_type);
  163 |           await expect(page.locator('input[type="email"]')).toHaveCount(1);
  164 |           break;
  165 |         }
  166 | 
  167 |         case 'otp_reuse': {
  168 |           try {
  169 |             const otp = await getOtp(request, input.email);
  170 |             const first = await resetPassword(request, input.email, otp, input.temp_password);
  171 |             expect(first.status()).toBe(exp.first_status);
  172 |             const second = await resetPassword(request, input.email, otp, input.new_password);
  173 |             expect(second.status()).toBe(exp.status);
  174 |             expect((await second.json()).error).toContain(exp.error);
  175 |           } finally {
  176 |             await restoreUserPassword(request);
  177 |           }
  178 |           break;
  179 |         }
  180 | 
  181 |         case 'special_char_password': {
  182 |           try {
  183 |             const otp = await requestOtpViaUi(page, input.email);
  184 |             const message = await submitAndReadDialog(page, otp, input.new_password);
  185 |             expect(message).toContain(exp.visible_text);
  186 |             await expect(page).toHaveURL(/\/login$/);
  187 |           } finally {
  188 |             await restoreUserPassword(request);
  189 |           }
  190 |           break;
  191 |         }
  192 | 
  193 |         case 'step_indicator_and_otp_length': {
  194 |           await page.goto(`${WEB}/forgot-password`);
  195 |           // Kiểu 1 + 2: Step Indicator theo SRS FR-03.
  196 |           // expect.soft để defect "thiếu step indicator" không che defect OTP 4/6 số.
```