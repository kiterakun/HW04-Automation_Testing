<!-- Nội dung sẵn để paste vào GitHub Issue. Không tự publish khi chưa có xác nhận. -->

## Title

`[BUG-011] FR-14: Numeric category name is accepted instead of rejected`

## Body

**Describe the bug**
Backend không kiểm tra kiểu dữ liệu của `name` khi tạo danh mục; giá trị số được lưu thẳng vào cột TEXT.

**Steps to reproduce**
1. `POST /api/categories {"name":12345}` bằng token admin.

**Expected behavior**
HTTP 400 — tên phải là chuỗi ký tự.

**Actual behavior**
HTTP 200 "Category created"; GET trả về name dạng số.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
`![BUG-011](reports/screenshots/fr14-tc_08.png)`

> Khi tạo issue trên GitHub, upload file ảnh thật và thay đường dẫn trên bằng URL ảnh của issue.

**Test case**
`tc_08` trong `tests/data/fr-14-category-management.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-011-category-name-wrong-type.md`.

## Checklist trước khi publish

- [ ] Screenshot thật, chụp từ lần chạy (không tạo bằng AI).
- [ ] Đã đính kèm file ảnh vào issue.
- [ ] Người dùng đã xác nhận tạo issue.
