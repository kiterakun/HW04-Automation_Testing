<!-- Nội dung sẵn để paste vào GitHub Issue. Không tự publish khi chưa có xác nhận. -->

## Title

`[BUG-002] FR-03: Reset form missing "Confirm new password" field required by SRS`

## Body

**Describe the bug**
Form bước 2 chỉ có một ô mật khẩu; SRS FR-03 yêu cầu cả ô xác nhận và kiểm tra khớp.

**Steps to reproduce**
1. Vào `/forgot-password` → lấy OTP → quan sát form bước 2.

**Expected behavior**
Có nhãn "Xác nhận mật khẩu mới" và 2 ô `input[type=password]`; gửi khi hai ô không khớp phải bị từ chối.

**Actual behavior**
`getByText('Xác nhận mật khẩu mới')` count = 0; chỉ có 1 ô mật khẩu.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
`![BUG-002](reports/screenshots/fr03-tc_10.png)`

> Khi tạo issue trên GitHub, upload file ảnh thật và thay đường dẫn trên bằng URL ảnh của issue.

**Test case**
`tc_10` trong `tests/data/fr-03-forgot-reset-password.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-002-missing-confirm-password-field.md`.

## Checklist trước khi publish

- [ ] Screenshot thật, chụp từ lần chạy (không tạo bằng AI).
- [ ] Đã đính kèm file ảnh vào issue.
- [ ] Người dùng đã xác nhận tạo issue.
