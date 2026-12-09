# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr-03-forgot-reset-password\fr-03-forgot-reset-password.spec.ts >> FR-03 — Quên mật khẩu & Đặt lại mật khẩu >> tc_04 — negative — reset_wrong_otp
- Location: tests\fr-03-forgot-reset-password\fr-03-forgot-reset-password.spec.ts:61:5

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected substring: "Mã OTP không đúng"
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
        - generic [ref=e14]: "Mã OTP của bạn là: 3037"
        - generic [ref=e15]:
          - generic [ref=e16]: Mã OTP (4 số)
          - textbox [ref=e17]: "9999"
        - generic [ref=e18]:
          - generic [ref=e19]: Mật khẩu mới
          - textbox [ref=e20]: NewPass123!
        - button "Đặt lại mật khẩu" [active] [ref=e21] [cursor=pointer]
        - button "← Quay lại" [ref=e22] [cursor=pointer]
  - contentinfo [ref=e23]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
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
  61  |     test(`${data.case_id} — ${data.type} — ${data.scenario}`, async ({ page, request }) => {
  62  |       const input = data.input;
  63  |       const exp = data.expect;
  64  | 
  65  |       switch (data.scenario) {
  66  |         case 'request_otp': {
  67  |           const otp = await requestOtpViaUi(page, input.email);
  68  |           // Kiểu 1 (DOM state) + kiểu 2 (collection/count).
  69  |           await expect(page.getByText(OTP_MESSAGE)).toContainText(exp.visible_text);
  70  |           expect(otp).toMatch(/^\d{4,8}$/);
  71  |           await expect(page.getByRole('button', { name: 'Đặt lại mật khẩu' })).toHaveCount(1);
  72  |           break;
  73  |         }
  74  | 
  75  |         case 'request_otp_not_found': {
  76  |           await page.goto(`${WEB}/forgot-password`);
  77  |           await page.getByRole('textbox').first().fill(input.email);
  78  |           const dialogPromise = page.waitForEvent('dialog');
  79  |           const clickPromise = page.getByRole('button', { name: 'Lấy mã OTP' }).click();
  80  |           const dialog = await dialogPromise;
  81  |           expect(dialog.message()).toContain(exp.error);
  82  |           await dialog.accept();
  83  |           await clickPromise;
  84  |           // Kiểu 4 (URL/state).
  85  |           await expect(page).toHaveURL(/\/forgot-password$/);
  86  |           break;
  87  |         }
  88  | 
  89  |         case 'reset_success': {
  90  |           try {
  91  |             const otp = await requestOtpViaUi(page, input.email);
  92  |             const message = await submitAndReadDialog(page, otp, input.new_password);
  93  |             expect(message).toContain(exp.visible_text);
  94  |             // Kiểu 4: redirect về login.
  95  |             await expect(page).toHaveURL(/\/login$/);
  96  |             // Kiểu 3: network — đăng nhập bằng mật khẩu mới.
  97  |             const token = await login(request, input.email, input.new_password);
  98  |             expect(token).toBeTruthy();
  99  |           } finally {
  100 |             await restoreUserPassword(request);
  101 |           }
  102 |           break;
  103 |         }
  104 | 
  105 |         case 'reset_wrong_otp': {
  106 |           const otp = await requestOtpViaUi(page, input.email);
  107 |           // Assert rằng OTP thật đã được lấy (thay vì so sánh may rủi với '9999').
  108 |           expect(otp).toMatch(/^\d+$/);
  109 |           const message = await submitAndReadDialog(page, input.otp, input.new_password);
> 110 |           expect(message).toContain(exp.error);
      |                           ^ Error: expect(received).toContain(expected) // indexOf
  111 |           await expect(page).toHaveURL(/\/forgot-password$/);
  112 |           break;
  113 |         }
  114 | 
  115 |         case 'weak_password': {
  116 |           const otp = await requestOtpViaUi(page, input.email);
  117 |           const message = await submitAndReadDialog(page, otp, input.new_password);
  118 |           expect(message).toContain(exp.error);
  119 |           break;
  120 |         }
  121 | 
  122 |         case 'boundary_password': {
  123 |           try {
  124 |             const otp = await requestOtpViaUi(page, input.email);
  125 |             const message = await submitAndReadDialog(page, otp, input.new_password);
  126 |             if (exp.expect_success) {
  127 |               expect(message).toContain(exp.visible_text);
  128 |               await expect(page).toHaveURL(/\/login$/);
  129 |             } else {
  130 |               expect(message).toContain(exp.error);
  131 |             }
  132 |           } finally {
  133 |             await restoreUserPassword(request);
  134 |           }
  135 |           break;
  136 |         }
  137 | 
  138 |         case 'otp_other_email': {
  139 |           // Kiểu 3: network payload — OTP của user A không dùng được cho email B.
  140 |           const otpA = await getOtp(request, input.email_a);
  141 |           const res = await resetPassword(request, input.email_b, otpA, input.new_password);
  142 |           expect(res.status()).toBe(exp.status);
  143 |           expect((await res.json()).error).toContain(exp.error);
  144 |           // Bỏ assert login admin: không liên quan tới scenario, chỉ để "có network assert".
  145 |           break;
  146 |         }
  147 | 
  148 |         case 'confirm_field_missing': {
  149 |           await requestOtpViaUi(page, input.email);
  150 |           // Kiểu 2: count — SRS FR-03 bắt buộc có ô xác nhận mật khẩu mới.
  151 |           await expect(page.getByText(exp.confirm_label)).toHaveCount(exp.count);
  152 |           await expect(page.locator('input[type="password"]')).toHaveCount(exp.password_inputs);
  153 |           break;
  154 |         }
  155 | 
  156 |         case 'email_format': {
  157 |           await page.goto(`${WEB}/forgot-password`);
  158 |           // Kiểu 1: DOM state attribute — FR-22 yêu cầu type="email".
  159 |           await expect(page.getByRole('textbox').first()).toHaveAttribute('type', exp.input_type);
  160 |           await expect(page.locator('input[type="email"]')).toHaveCount(1);
  161 |           break;
  162 |         }
  163 | 
  164 |         case 'otp_reuse': {
  165 |           try {
  166 |             const otp = await getOtp(request, input.email);
  167 |             const first = await resetPassword(request, input.email, otp, input.temp_password);
  168 |             expect(first.status()).toBe(exp.first_status);
  169 |             const second = await resetPassword(request, input.email, otp, input.new_password);
  170 |             expect(second.status()).toBe(exp.status);
  171 |             expect((await second.json()).error).toContain(exp.error);
  172 |           } finally {
  173 |             await restoreUserPassword(request);
  174 |           }
  175 |           break;
  176 |         }
  177 | 
  178 |         case 'special_char_password': {
  179 |           try {
  180 |             const otp = await requestOtpViaUi(page, input.email);
  181 |             const message = await submitAndReadDialog(page, otp, input.new_password);
  182 |             expect(message).toContain(exp.visible_text);
  183 |             await expect(page).toHaveURL(/\/login$/);
  184 |           } finally {
  185 |             await restoreUserPassword(request);
  186 |           }
  187 |           break;
  188 |         }
  189 | 
  190 |         case 'step_indicator_and_otp_length': {
  191 |           await page.goto(`${WEB}/forgot-password`);
  192 |           // Kiểu 1 + 2: Step Indicator theo SRS FR-03.
  193 |           // expect.soft để defect "thiếu step indicator" không che defect OTP 4/6 số.
  194 |           await expect.soft(page.getByText(exp.step_text)).toBeVisible();
  195 |           const otp = await getOtp(request, input.email);
  196 |           // Kiểu 3: network payload — OTP 6 chữ số theo SEC-07/SRS.
  197 |           expect(otp).toHaveLength(exp.otp_length);
  198 |           expect(otp).toMatch(/^\d{6}$/);
  199 |           break;
  200 |         }
  201 | 
  202 |         case 'weak_password_short': {
  203 |           const otp = await requestOtpViaUi(page, input.email);
  204 |           const message = await submitAndReadDialog(page, otp, input.new_password);
  205 |           expect(message).toContain(exp.error);
  206 |           break;
  207 |         }
  208 | 
  209 |         default:
  210 |           throw new Error(`Scenario chưa được automation: ${data.scenario}`);
```