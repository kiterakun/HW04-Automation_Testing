<!-- Đã publish: https://github.com/kiterakun/HW04-Automation_Testing/issues/11 bằng gh issue create. -->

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
![BUG-011](https://raw.githubusercontent.com/kiterakun/HW04-Automation_Testing/master/reports/screenshots/fr14-tc_08.png)

> Ảnh defect thật chụp từ request/DOM trong lần chạy Playwright; host tại raw.githubusercontent.com — không phải ảnh do AI tạo.

**Test case**
`tc_08` trong `tests/data/fr-14-category-management.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-011-category-name-wrong-type.md`.

## Checklist trước khi publish

- [x] Published: https://github.com/kiterakun/HW04-Automation_Testing/issues/11
- [x] Đã đính kèm ảnh defect thật (raw.githubusercontent.com).
- [x] Người dùng đã xác nhận tạo issue.
