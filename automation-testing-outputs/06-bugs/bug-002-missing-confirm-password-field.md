# BUG-002 — Bước 2 đổi mật khẩu thiếu ô "Xác nhận mật khẩu mới"

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-002` |
| FR | `FR-03 — Quên mật khẩu & Đặt lại mật khẩu` |
| Test case | `tc_10` |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | major (thiếu ràng buộc chống nhập nhầm; vi phạm FR-22) |
| Status | open |
| GitHub issue | [#2](https://github.com/kiterakun/HW04-Automation_Testing/issues/2) |
| Screenshot | `reports/screenshots/fr03-tc_10.png` |

## Precondition

- User `test@eshop.com`; đã lấy OTP, đang ở bước 2.

## Steps to reproduce

1. Vào `/forgot-password`, nhập email, bấm **Lấy mã OTP**.
2. Quan sát form bước 2: các ô hiển thị.

## Expected

SRS FR-03 bước 2: nhập **OTP, Mật khẩu mới, và Xác nhận mật khẩu mới**; hai trường mật khẩu phải khớp → form có **2 ô mật khẩu** và nhãn "Xác nhận mật khẩu mới". FR-22 yêu cầu trường bắt buộc có dấu `*`.

## Actual

Form bước 2 chỉ có **1 ô mật khẩu** (`input[type=password]` count = 1), **không có** ô xác nhận; test `expect(page.getByText('Xác nhận mật khẩu mới')).toHaveCount(1)` nhận **0**.

Mã nguồn: `frontend-web/src/pages/ForgotPassword.jsx:63-96` — chỉ render ô OTP + một ô `Mật khẩu mới`; không có field confirm, không có label `*`.

## Bằng chứng

- Screenshot: `reports/screenshots/fr03-tc_10.png`
- HTML report: `reports/fr-03-forgot-reset-password/*/index.html` (stamp `Run by: 23120341`)
- Assertion fail: `tests/fr-03-forgot-reset-password/fr-03-forgot-reset-password.spec.ts` — `await expect(page.getByText(exp.confirm_label)).toHaveCount(exp.count)`

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Chính vì thiếu field này mà test design dùng kết hợp UI (kiểm tra field/hiển thị) + API (kiểm tra nghiệp vụ đổi mật khẩu). Không sửa expected để "pass".
