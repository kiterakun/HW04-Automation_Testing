# BUG-003 — Ô Email dùng type="text" thay vì type="email"

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-003` |
| FR | `FR-03 — Quên mật khẩu & Đặt lại mật khẩu` (+ FR-22) |
| Test case | `tc_11` |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | minor (mất validate định dạng phía client; vẫn có check server 404 cho email không tồn tại) |
| Status | open |
| GitHub issue | [#3](https://github.com/kiterakun/HW04-Automation_Testing/issues/3) |
| Screenshot | `reports/screenshots/fr03-tc_11.png` |

## Precondition

- Trang `/forgot-password` ở bước 1.

## Steps to reproduce

1. Mở `http://localhost:5173/forgot-password`.
2. Kiểm tra attribute của input email (`getByRole('textbox').first()`).

## Expected

SRS FR-22: trường Email phải dùng `type="email"` (validate HTML5 format) → `input[type="email"]` count = 1.

## Actual

`type="text"` → `toHaveAttribute('type', 'email')` nhận **"text"**; `input[type="email"]` count = 0.

Mã nguồn: `frontend-web/src/pages/ForgotPassword.jsx:50` — `<input type="text" ... required />`.

## Bằng chứng

- Screenshot: `reports/screenshots/fr03-tc_11.png`
- HTML report: `reports/fr-03-forgot-reset-password/*/index.html` (stamp `Run by: 23120341`)
- Assertion fail: `tests/fr-03-forgot-reset-password/fr-03-forgot-reset-password.spec.ts` — `await expect(page.getByRole('textbox').first()).toHaveAttribute('type', exp.input_type)`

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Không nằm trong phạm vi 9 lần chạy matrix của skill (đóng góp bằng chứng từ tc_11 của FR-03 đã chạy 3 browser).
