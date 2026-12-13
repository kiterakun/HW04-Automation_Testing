<!-- Đã publish: https://github.com/kiterakun/HW04-Automation_Testing/issues/12 bằng gh issue create. -->

## Title

`[BUG-012] FR-14/FR-12: Category POST/PUT/DELETE does not enforce admin role`

## Body

**Describe the bug**
User thường (role=`user`) vẫn tạo, sửa và xoá được danh mục vì route categories không kiểm tra `role === 'admin'`, vi phạm FR-12/SEC-03.

**Steps to reproduce**
1. Đăng nhập `test@eshop.com` lấy token user.
2. `POST /api/categories {"name":"User Token Cat"}` bằng token đó.
3. `DELETE /api/categories/<id>` và `PUT /api/categories/<id> {"name":"Hacked"}` bằng token đó.

**Expected behavior**
HTTP 403 cho cả POST, PUT và DELETE.

**Actual behavior**
HTTP 200 cho cả ba thao tác; user thường thay đổi được dữ liệu quản trị.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
![BUG-012](https://raw.githubusercontent.com/kiterakun/HW04-Automation_Testing/master/reports/screenshots/fr14-tc_11.png)

> Ảnh defect thật chụp từ request/DOM trong lần chạy Playwright; host tại raw.githubusercontent.com — không phải ảnh do AI tạo.

**Test case**
`tc_11`, `tc_13`, `tc_17` trong `tests/data/fr-14-category-management.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-012-category-no-role-check.md`.

## Checklist trước khi publish

- [x] Published: https://github.com/kiterakun/HW04-Automation_Testing/issues/12
- [x] Đã đính kèm ảnh defect thật (raw.githubusercontent.com).
- [x] Người dùng đã xác nhận tạo issue.
