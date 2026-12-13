<!-- Đã publish: https://github.com/kiterakun/HW04-Automation_Testing/issues/14 bằng gh issue create. -->

## Title

`[BUG-014] FR-14: Deleting a category with products leaves orphaned products`

## Body

**Describe the bug**
`DELETE /api/categories/:id` xoá danh mục đang được sản phẩm tham chiếu mà không chặn cũng không xử lý tham chiếu, để lại sản phẩm mồ côi (dangling `category_id`). Mã nguồn: `server.js:269`; schema không có FK tại `database.js:23-27,63-71`.

**Steps to reproduce**
1. `GET /api/products` → lấy `category_id` của sản phẩm đầu tiên.
2. `DELETE /api/categories/<category_id>` bằng token admin.
3. `GET /api/products` lần nữa và kiểm tra sản phẩm còn giữ `category_id` đã xoá.

**Expected behavior**
Chặn xoá (400/409) hoặc xử lý tham chiếu; không để sản phẩm trỏ tới danh mục không tồn tại.

**Actual behavior**
DELETE trả HTTP 200 "Category deleted"; sau đó vẫn còn 2 sản phẩm giữ `category_id=1` đã bị xoá.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
![BUG-014](https://raw.githubusercontent.com/kiterakun/HW04-Automation_Testing/master/reports/screenshots/fr14-tc_15.png)

> Ảnh defect thật chụp từ request/DOM trong lần chạy Playwright; host tại raw.githubusercontent.com — không phải ảnh do AI tạo.

**Test case**
`tc_15` trong `tests/data/fr-14-category-management.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-014-category-delete-orphan-products.md`.

## Checklist trước khi publish

- [x] Published: https://github.com/kiterakun/HW04-Automation_Testing/issues/14
- [x] Đã đính kèm ảnh defect thật (raw.githubusercontent.com).
- [x] Người dùng đã xác nhận tạo issue.
