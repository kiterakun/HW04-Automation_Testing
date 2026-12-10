# BUG-004 — OTP chỉ 4 chữ số và thiếu Step Indicator

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-004` |
| FR | `FR-03 — Quên mật khẩu & Đặt lại mật khẩu` + SEC-07 |
| Test case | `tc_14` |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | major (OTP 4 số: độ entropy thấp, dễ dò; thiếu step indicator vi phạm FR-03/FR-22) |
| Status | open |
| GitHub issue | [#4](https://github.com/kiterakun/HW04-Automation_Testing/issues/4) |
| Screenshot | `reports/screenshots/fr03-tc_14.png` |

## Precondition

- Trang `/forgot-password`; backend đang chạy.

## Steps to reproduce

1. Mở `http://localhost:5173/forgot-password` → tìm text **"Bước 1 / 2"**.
2. `POST /api/forgot-password {"email":"test@eshop.com"}` → đọc `resetToken`.

## Expected

SRS FR-03 + SEC-07: OTP **6 chữ số** ngẫu nhiên (khó đoán, có hạn), UI hiển thị **Step Indicator** "Bước 1 / 2" → "Bước 2 / 2".

## Actual

- `expect.soft(getByText('Bước 1 / 2')).toBeVisible()` → không thấy indicator nào trên cả 2 bước.
- `resetToken` = `"1264"` (ví dụ chụp trong report) — **4 chữ số**; `expect(otp).toHaveLength(6)` nhận length **4**.

Mã nguồn: `backend/server.js:72` — `Math.floor(1000 + Math.random() * 9000).toString()` (chỉ 4 số); `frontend-web/src/pages/ForgotPassword.jsx` không render step indicator, nhãn ghi "Mã OTP (4 số)".

## Bằng chứng

- Screenshot: `reports/screenshots/fr03-tc_14.png`
- HTML report: `reports/fr-03-forgot-reset-password/*/index.html` (stamp `Run by: 23120341`)
- Assertion fail: `tests/fr-03-forgot-reset-password/fr-03-forgot-reset-password.spec.ts:189-191` — `expect(otp).toHaveLength(exp.otp_length)` + `/^\d{6}$/`

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Dùng `expect.soft` cho step-indicator để defect OTP không bị che (review finding F13). Đây là bằng chứng thứ hai cho BUG-004 trong cùng một case.
