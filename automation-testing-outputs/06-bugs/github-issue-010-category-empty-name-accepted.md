<!-- Nội dung sẵn để paste vào GitHub Issue. Không tự publish khi chưa có xác nhận. -->

## Title

`[BUG-010] FR-14: Empty, missing, or whitespace category names are accepted`

## Body

**Describe the bug**
Backend không validate trường `name` khi tạo danh mục tại `server.js:249-251`, trái SRS FR-14 "Tên danh mục là bắt buộc, không được để trống".

**Steps to reproduce**
1. `POST /api/categories {"name":""}` bằng token admin.
2. `POST /api/categories {}` (thiếu field).
3. `POST /api/categories {"name":"   "}`.

**Expected behavior**
HTTP 400 cho cả ba trường hợp.

**Actual behavior**
HTTP 200 "Category created" cho cả ba; danh mục rỗng/thiếu/khoảng trắng được lưu vào DB.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
`![BUG-010](reports/screenshots/fr14-tc_03.png)`

> Khi tạo issue trên GitHub, upload file ảnh thật và thay đường dẫn trên bằng URL ảnh của issue.

**Test case**
`tc_03`, `tc_04`, `tc_05`, `tc_19` trong `tests/data/fr-14-category-management.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-010-category-empty-name-accepted.md`.

## Checklist trước khi publish

- [ ] Screenshot thật, chụp từ lần chạy (không tạo bằng AI).
- [ ] Đã đính kèm file ảnh vào issue.
- [ ] Người dùng đã xác nhận tạo issue.
