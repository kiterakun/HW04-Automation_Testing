# Test design — `FR-14 — Quản lý Danh mục (CRUD)`

| Trường | Giá trị |
|---|---|
| FR ID | `FR-14` (Pool C) |
| Tên FR | Quản lý Danh mục — Thêm / Xem / Xóa (SRS); API PUT có thêm nhưng ngoài SRS |
| SUT / trang | `http://localhost:5174` (Web Admin) + API `GET/POST/PUT/DELETE /api/categories` |
| Nguồn case | `category-management-feature/domain-testing/test-cases.md` (18 case) + `category-management-feature/bva/test-cases.md` (7 case chính thức + 1 thăm dò) |
| Người xác nhận | `23120341` |
| Ngày xác nhận | `2026-12-09 16:55` |
| File spec dự kiến | `tests/fr-14-category-management/fr-14-category-management.spec.ts` |
| File data dự kiến | `tests/data/fr-14-category-management.json` |

## Quy ước thiết kế

- Expected theo SRS FR-14 (tên bắt buộc, không rỗng) + FR-12/SEC-03 (POST/PUT/DELETE yêu cầu `role='admin'`) + hành vi REST chuẩn (404 cho id không tồn tại).
- Case có token admin/user/không token dùng API request của Playwright; case tạo/xóa danh mục có thể thao tác UI Admin.
- BVA-08 là case thăm dò (10.000 ký tự) — giữ lại nhưng đánh dấu `informational`, vẫn đếm vào số case.

## Danh sách test case (26)

| ID | Loại | Precondition | Steps | Expected (theo SRS) | Data key | Nguồn |
|---|---|---|---|---|---|---|
| TC-01 | positive | DB seed, có token admin | `POST /api/categories` `{"name":"Máy tính bảng"}` | 200 "Category created"; GET thấy danh mục mới | `tc_01` | DT-01 |
| TC-02 | positive | Có ít nhất 1 danh mục | `GET /api/categories` | 200, mảng đầy đủ `id`, `name` | `tc_02` | DT-02 |
| TC-03 | negative | Có token admin | `POST` `{"name":""}` | 400, từ chối (tên không được rỗng) | `tc_03` | DT-03 |
| TC-04 | negative | Có token admin | `POST` `{}` | 400, từ chối (thiếu trường name) | `tc_04` | DT-04 |
| TC-05 | negative | Có token admin | `POST` `{"name":"   "}` | 400, từ chối (rỗng sau trim) | `tc_05` | DT-05 |
| TC-06 | edge | "Điện thoại" đã tồn tại | `POST` `{"name":"Điện thoại"}` | SRS không cấm trùng → ghi nhận hành vi thực tế | `tc_06` | DT-06 |
| TC-07 | positive | Có token admin | `POST` `{"name":"Laptop-Gaming!@# 🎮"}` | 200, lưu/hiển thị đúng (SRS không cấm ký tự đặc biệt) | `tc_07` | DT-07 |
| TC-08 | negative | Có token admin | `POST` `{"name":12345}` | 400, từ chối sai kiểu dữ liệu | `tc_08` | DT-08 |
| TC-09 | negative | Không gửi token | `POST` `{"name":"No Token Cat"}` | 401 Unauthorized | `tc_09` | DT-09 |
| TC-10 | negative | Token `abc.def.ghi` | `POST` `{"name":"Bad Token Cat"}` | 401/403 | `tc_10` | DT-10 |
| TC-11 | negative | Token user thường | `POST` `{"name":"User Token Cat"}` | 403 — yêu cầu role admin (FR-12/SEC-03) | `tc_11` | DT-11 |
| TC-12 | negative | Danh mục id=4 tồn tại, không token | `DELETE /api/categories/4` | 401; danh mục còn nguyên | `tc_12` | DT-12 |
| TC-13 | negative | Danh mục id=4, token user | `DELETE /api/categories/4` | 403; danh mục còn nguyên | `tc_13` | DT-13 |
| TC-14 | negative | Token admin, id=9999 không tồn tại | `DELETE /api/categories/9999` | 404 Not Found | `tc_14` | DT-14 |
| TC-15 | negative | id=1 có 2 sản phẩm tham chiếu | `DELETE /api/categories/1` | Chặn xóa hoặc xử lý tham chiếu — không để sản phẩm mồ côi | `tc_15` | DT-15 |
| TC-16 | positive (tham chiếu) | Token admin, id=2 | `PUT /api/categories/2` `{"name":"Laptop & Notebook"}` + khôi phục | 200, chỉ id=2 đổi (ngoài SRS) | `tc_16` | DT-16 |
| TC-17 | negative (tham chiếu) | Token user, id=2 | `PUT /api/categories/2` `{"name":"Hacked"}` + khôi phục | 403 — yêu cầu role admin | `tc_17` | DT-17 |
| TC-18 | edge | DB seed sạch 3 danh mục | Xóa id 1,2,3 rồi `GET` | 200, mảng rỗng `[]` (empty state) | `tc_18` | DT-18 |
| TC-19 | edge | Token admin | `POST` `{"name":""}` (min−1 = 0 ký tự) | 400 | `tc_19` | BVA-01 |
| TC-20 | edge | Token admin | `POST` `{"name":"X"}` (min = 1) | 200 | `tc_20` | BVA-02 |
| TC-21 | edge | Token admin | `POST` `{"name":"XY"}` (min+1 = 2) | 200 | `tc_21` | BVA-03 |
| TC-22 | edge | Token admin, id=0 không tồn tại | `DELETE /api/categories/0` | 404 | `tc_22` | BVA-04 |
| TC-23 | edge | Token admin, id=−1 | `DELETE /api/categories/-1` | 404 | `tc_23` | BVA-05 |
| TC-24 | edge | Token admin, id=max+1 không tồn tại | `DELETE /api/categories/15` | 404 | `tc_24` | BVA-06 |
| TC-25 | positive | Token admin, id=14 tồn tại | `DELETE /api/categories/14` | 200, xóa đúng bản ghi cuối | `tc_25` | BVA-07 |
| TC-26 | informational | Token admin | `POST` với tên 10.000 ký tự, xóa bản ghi sau test | Ghi nhận hành vi; SRS không quy định max → không Pass/Fail | `tc_26` | BVA-08 |

## Coverage summary

| Loại | Số case | Tỷ lệ |
|---|---|---|
| Positive | 7 (TC-01, 02, 07, 16, 20, 21, 25) | 7/26 |
| Negative | 16 (TC-03, 04, 05, 08…15, 17, 19, 22, 23, 24) | 16/26 |
| Edge | 2 (TC-06, 18) | 2/26 |
| Informational | 1 (TC-26) | 1/26 |
| **Tổng** | **26** | 100% |

> Phân bổ theo nhóm chính, không đụng loại; các case biên (TC-19, 22…24) được xếp vào negative vì expected là từ chối.

## Assertion dự kiến

| Kiểu assertion | Dùng cho case | Ghi chú |
|---|---|---|
| DOM state (`toHaveText` / `toContainText`) | TC-01, 07, 10, 16 | UI Admin hiển thị danh mục sau tạo/cập nhật; thông báo lỗi |
| Collection / count (`toHaveCount` / `toContainText`) | TC-02, 06, 18 | Số dòng bảng danh mục; empty state; bản ghi trùng tên |
| Network (`status()` / payload) | TC-03…15, 17, 19…26 | 200/400/401/403/404 + `message`/`error` |
| URL / state (`toHaveURL`) | TC-01, 16 | Chuyển trang quản lý danh mục sau thao tác UI |

## Nguồn & xác nhận

- [x] Đã đọc SUT/docs/source cho FR này (`server.js` category routes, `database.js:23-27`).
- [x] Case lấy từ 2 tài liệu `category-management-feature/*`, đối chiếu SRS FR-14/FR-12/SEC-03.
- [x] Chủ sở hữu mã `23120341` đã xác nhận danh sách FR (xem project brief).

## Ghi chú đặc biệt

- **Phá huỷ dữ liệu**: TC-15 xóa danh mục có sản phẩm, TC-18 xóa cả 3 danh mục seed → phải chạy ở cuối mỗi browser worker và re-seed DB (`node -e "require('./database')"` hoặc restart backend) trước mỗi browser.
- TC-16/17 (PUT) là tham chiếu ngoài SRS FR-14; vẫn giữ để phủ access control, phải khôi phục tên "Laptop" sau test.
- Bug đã biết cần xác nhận lại bằng automation: BUG-01 (tên rỗng vẫn tạo), BUG-02 (khoảng trắng), BUG-03 (sai kiểu), BUG-04 (user thường tạo/sửa/xóa được), BUG-05 (xóa danh mục để sản phẩm mồ côi), BUG-06 (DELETE id lạ trả 200).
