<!-- Đã publish: https://github.com/kiterakun/HW04-Automation_Testing/issues/13 bằng gh issue create. -->

## Title

`[BUG-013] FR-14: DELETE nonexistent category returns 200 instead of 404`

## Body

**Describe the bug**
`DELETE /api/categories/:id` báo `"Category deleted"` với HTTP 200 ngay cả khi id không tồn tại, vì handler không kiểm tra `this.changes` tại `server.js:269`.

**Steps to reproduce**
1. `DELETE /api/categories/9999` bằng token admin.
2. Lặp lại với id `0`, `-1` và `max+1`.

**Expected behavior**
HTTP 404 Not Found.

**Actual behavior**
HTTP 200 `{"message":"Category deleted"}` cho mọi id không tồn tại.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
![BUG-013](https://raw.githubusercontent.com/kiterakun/HW04-Automation_Testing/master/reports/screenshots/fr14-tc_14.png)

> Ảnh defect thật chụp từ request/DOM trong lần chạy Playwright; host tại raw.githubusercontent.com — không phải ảnh do AI tạo.

**Test case**
`tc_14`, `tc_22`, `tc_23`, `tc_24` trong `tests/data/fr-14-category-management.json`

**Additional context**
Ảnh tc_24 chụp bổ sung dùng max hiện tại (3 → DELETE /4); assertion matrix dùng id=15 cố định — cùng defect 200 thay vì 404. Xem `automation-testing-outputs/06-bugs/bug-013-delete-nonexistent-returns-200.md`.

## Checklist trước khi publish

- [x] Published: https://github.com/kiterakun/HW04-Automation_Testing/issues/13
- [x] Đã đính kèm ảnh defect thật (raw.githubusercontent.com).
- [x] Người dùng đã xác nhận tạo issue.
