# PROGRESS — automation testing

| Thời gian | Bước | Sự kiện | Commit |
|---|---|---|---|
| 2026-12-09 16:55 | 0 | Xác nhận FR-03/FR-09/FR-14, nguồn case, hybrid UI+API, StudentID 23120341, repo HW04-Automation_Testing | `docs(intake): confirm FR scope` (không tính vào 8 commit spec) |
| 2026-12-09 17:05 | 1 | Test design 3 FR (14+28+26 case), xác nhận bởi chủ sở hữu; init_feature.py tạo skeleton | `docs(testdesign): add fr test cases` (không tính) |
| - | 1 | Init feature FR-03 (fr-03-forgot-reset-password) | - |
| - | 1 | Init feature FR-09 (fr-09-discount-coupons) | - |
| - | 1 | Init feature FR-14 (fr-14-category-management) | - |
| 2026-12-09 17:06 | 4 | AI review 9 findings, HARD STOP | `docs(review): ai findings` (không tính) |
| 2026-12-09 17:15 | 4 | Chủ sở hữu viết `human-review.md`, sửa 14 finding + chấp nhận 3 tech debt | — |
| 2026-12-09 17:20 | 4 | Verify fix, sửa tc_27 (0/1/2), tạo `scripts/stamp_report.py`, README Node ≥22 | `fix(fr): address human review findings` (spec commit #7) |
| 2026-12-09 18:29 | 5 | Xác nhận 9 lần chạy trên 3 FR × 3 browser và stamp report | `test(fr): link failing cases to BUG ids via test annotations` (Bước 6) |
| 2026-12-09 20:48 | 6 | Phân loại 32 case failed thành 14 defect, chụp lại ảnh bằng chứng API/DOM gồm cả `fr03-tc_11.png`, tạo 14 bug report và 14 GitHub issue body | `docs(bugs): document defects and evidence screenshots` (commit thứ 11 trên toàn repo; tổng spec commits vẫn là 10) |
