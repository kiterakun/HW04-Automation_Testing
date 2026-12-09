<!-- Nội dung sẵn để paste vào GitHub Issue. Không tự publish khi chưa có xác nhận. -->

## Title

`[BUG-003] FR-03: Email input uses type="text" instead of type="email"`

## Body

**Describe the bug**
Ô email ở `/forgot-password` dùng `type="text"` (`ForgotPassword.jsx:50`), vi phạm FR-22 (validate HTML5 format).

**Steps to reproduce**
1. Mở `/forgot-password`.
2. Kiểm tra attribute của input đầu tiên.

**Expected behavior**
`type="email"`; `input[type="email"]` count = 1.

**Actual behavior**
`type="text"`; `input[type="email"]` count = 0.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
`![BUG-003](reports/screenshots/fr03-tc_11.png)`

> Khi tạo issue trên GitHub, upload file ảnh thật và thay đường dẫn trên bằng URL ảnh của issue.

**Test case**
`tc_11` trong `tests/data/fr-03-forgot-reset-password.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-003-email-input-type-text.md`.

## Checklist trước khi publish

- [ ] Screenshot thật, chụp từ lần chạy (không tạo bằng AI).
- [ ] Đã đính kèm file ảnh vào issue.
- [ ] Người dùng đã xác nhận tạo issue.
