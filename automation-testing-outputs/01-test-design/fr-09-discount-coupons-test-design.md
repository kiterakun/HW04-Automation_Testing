# Test design — `FR-09 — Mã Giảm Giá (Discount Coupons)`

| Trường | Giá trị |
|---|---|
| FR ID | `FR-09` (Pool B) |
| Tên FR | Mã Giảm Giá tại bước Checkout |
| SUT / trang | `http://localhost:5173/checkout` + API `POST /api/apply-coupon`, `POST /api/coupon-usage`, `POST /api/admin/coupons` |
| Nguồn case | `discount-coupons-feature/domain-testing/test-cases.md` (24 case) + `discount-coupons-feature/bva/test-cases.md` (4 case / 11 điểm biên) |
| Người xác nhận | `23120341` |
| Ngày xác nhận | `2026-12-09 16:55` |
| File spec dự kiến | `tests/fr-09-discount-coupons/fr-09-discount-coupons.spec.ts` |
| File data dự kiến | `tests/data/fr-09-discount-coupons.json` |

## Quy ước thiết kế

- Expected luôn theo SRS (`>=` ngưỡng, percent = `total × value / 100`, final = `total − discount`, JWT bắt buộc, lượt dùng per-user).
- Các case cần số tiền chính xác đến 1₫ hoặc dựng trạng thái lượt dùng chạy qua **API** (`POST /api/coupon-usage` với JWT); case happy-path có thể thao tác UI checkout.
- Mỗi dòng BVA (TC-25 → TC-28) có `input.amounts` gồm 3 điểm biên; spec loop qua từng điểm và assert riêng.

## Danh sách test case (28)

| ID | Loại | Precondition | Steps | Expected (theo SRS) | Data key | Nguồn |
|---|---|---|---|---|---|---|
| TC-01 | positive | User test đăng nhập; SAVE10 chưa dùng | Checkout 500.000₫, nhập `SAVE10`, Áp dụng | Giảm 50.000, thành tiền 450.000; UI hiện "Tiết kiệm 50.000 ₫" | `tc_01` | DT TC-001 |
| TC-02 | positive | BIGBUY chưa dùng | Checkout 600.000₫, áp `BIGBUY` | Giảm 50.000 (fixed), thành 550.000 | `tc_02` | DT TC-002 |
| TC-03 | positive | VIP100 count=1/2 | Checkout 400.000₫, áp `VIP100` | Giảm 100.000, thành 300.000 (1 < 2) | `tc_03` | DT TC-003 |
| TC-04 | negative | Đăng nhập | Áp `INVALIDCODE`, 500.000₫ | 404 "Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa" | `tc_04` | DT TC-004 |
| TC-05 | negative | Coupon `SAVE10OFF` bị `is_active=0` | Áp `SAVE10OFF`, 500.000₫ | Từ chối như mã không tồn tại | `tc_05` | DT TC-005 |
| TC-06 | negative | Đăng nhập | API với `code=""` rồi `code="   "` | 400 "Vui lòng nhập mã giảm giá" cho cả hai | `tc_06` | DT TC-006 |
| TC-07 | negative | Đăng nhập | API với `code="save10"` (raw, không uppercase) | 404 không tồn tại (so khớp chính xác) | `tc_07` | DT TC-007 |
| TC-08 | negative | EXPIRED chưa dùng | Áp `EXPIRED`, 200.000₫ | 400 "Mã giảm giá đã hết hạn" | `tc_08` | DT TC-008 |
| TC-09 | edge | SAVE10 chưa dùng | API `SAVE10`, total=300.000 (= min) | 200, giảm 30.000, final 270.000 (`>=`) | `tc_09` | DT TC-009 |
| TC-10 | edge | SAVE10 chưa dùng | API `SAVE10`, total=299.999 (min−1) | 400 "chưa đủ 300.000 ₫" | `tc_10` | DT TC-010 |
| TC-11 | negative | Đăng nhập | API `SAVE10`, total=100.000 | 400 chưa đủ ngưỡng | `tc_11` | DT TC-011 |
| TC-12 | negative | Không đăng nhập | API apply-coupon không header Authorization | 401, không áp dụng mã | `tc_12` | DT TC-012 |
| TC-13 | negative | Token `abc.xyz.123` | API apply-coupon với token malformed | 401/403 | `tc_13` | DT TC-013 |
| TC-14 | negative | SAVE10 count=1/1 | API `SAVE10`, 500.000₫ | 400 "đã đạt giới hạn 1 lần" | `tc_14` | DT TC-014 |
| TC-15 | negative | VIP100 count=2/2 | API `VIP100`, 400.000₫ | 400 "đã đạt giới hạn 2 lần" | `tc_15` | DT TC-015 |
| TC-16 | edge | BIGBUY chưa dùng | API `BIGBUY`, total=500.000 (= min) | 200, giảm 50.000, final 450.000 | `tc_16` | DT TC-016 |
| TC-17 | edge | Đăng nhập | API `BIGBUY`, total=499.999 (min−1) | 400 chưa đủ 500.000 ₫ | `tc_17` | DT TC-017 |
| TC-18 | negative | EXPIRED chưa dùng | API `EXPIRED`, total=50.000 | Từ chối với **thông báo hết hạn** (C2 ưu tiên) | `tc_18` | DT TC-018 |
| TC-19 | negative | EXPIRED chưa dùng | API `EXPIRED`, total=200.000 | 400 "Mã giảm giá đã hết hạn" | `tc_19` | DT TC-019 |
| TC-20 | negative | Đăng nhập | API `INVALIDCODE`, total=100.000 | 404 không tồn tại (C1 kiểm trước C3) | `tc_20` | DT TC-020 |
| TC-21 | edge | Admin tạo `FIXBIG` (fixed 500.000, min 0) | API `FIXBIG`, total=100.000 | Không trả final âm — từ chối hoặc clamp final = 0 | `tc_21` | DT TC-021 |
| TC-22 | positive | User A đã dùng SAVE10; User B chưa dùng | User B áp `SAVE10`, 500.000₫ | 200, giảm 50.000, final 450.000 (per-user count) | `tc_22` | DT TC-022 |
| TC-23 | positive | SAVE10 chưa dùng, giỏ 500.000₫ | UI áp `SAVE10` → thanh toán → lịch sử đơn | Đơn lưu total 450.000; usage của user +1 | `tc_23` | DT TC-023 |
| TC-24 | negative | Sau TC-23 (SAVE10 count=1) | Áp `SAVE10` lại, 500.000₫ | 400 "đã đạt giới hạn" | `tc_24` | DT TC-024 |
| TC-25 | edge | SAVE10 chưa dùng | API total = 299.999 / 300.000 / 300.001 | Từ chối / 200 giảm 30.000 / 200 giảm ≈30.000,1 | `tc_25` | BVA-001 (3 điểm) |
| TC-26 | edge | BIGBUY chưa dùng | API total = 499.999 / 500.000 / 500.001 | Từ chối / 200 giảm 50.000 / 200 giảm 50.000 | `tc_26` | BVA-002 (3 điểm) |
| TC-27 | edge | VIP100 count = 0 / 1 / 2 | API `VIP100`, 400.000₫ ở 3 mức count | 200 / 200 / 400 "đã đạt giới hạn" | `tc_27` | BVA-003 (3 điểm) |
| TC-28 | edge | SAVE10 count = 0 / 1 | API `SAVE10`, 500.000₫ ở 2 mức count | 200 giảm 50.000 / 400 "đã đạt giới hạn" | `tc_28` | BVA-004 (2 điểm) |

## Coverage summary

| Loại | Số case | Tỷ lệ |
|---|---|---|
| Positive | 5 (TC-01, 02, 03, 22, 23) | 5/28 |
| Negative | 14 (TC-04…08, 11…15, 18…20, 24) | 14/28 |
| Edge | 9 (TC-09, 10, 16, 17, 21, 25, 26, 27, 28) | 9/28 |
| **Tổng** | **28** | 100% |

## Assertion dự kiến

| Kiểu assertion | Dùng cho case | Ghi chú |
|---|---|---|
| DOM state (`toHaveText` / `toContainText`) | TC-01, 02, 03, 23 | Thông báo "Tiết kiệm …", "Thành tiền …" trên checkout |
| Collection / count (`toHaveCount`) | TC-23 | Số dòng đơn trong lịch sử sau thanh toán |
| Network (`status()` / payload `discount_amount`, `final_amount`, `error`) | TC-04…21, 24…28 | Status 200/400/401/404 + payload API |
| URL / state (`toHaveURL`) | TC-23 | Checkout → order history |

## Nguồn & xác nhận

- [x] Đã đọc SUT/docs/source cho FR này (`server.js:363-454`, `database.js:105-111`).
- [x] Case được lấy từ 2 tài liệu `discount-coupons-feature/*`, đối chiếu SRS FR-09; không tự bịa case.
- [x] Chủ sở hữu mã `23120341` đã xác nhận danh sách FR (xem project brief).

## Ghi chú đặc biệt

- Mỗi lần restart backend, `database.js` DROP + seed lại → lượt dùng coupon về 0. Script phải setup usage trong từng test bằng `/api/coupon-usage`.
- TC-05 cần coupon `is_active=0`: tạo bằng admin API rồi sửa DB (hoặc đánh dấu `skip` nếu không sửa được DB qua API — ghi rõ ở Bước 4/6).
- TC-21 cần tạo coupon `FIXBIG`; phải xóa sau test để không ảnh hưởng case khác (`DELETE /api/admin/coupons/:id`).
- TC-12/13 dự kiến FAIL vì endpoint không kiểm tra JWT; TC-09/16/25/26 dự kiến FAIL vì code dùng `>` thay vì `>=`; TC-01/22/23 dự kiến FAIL vì công thức percent sai.
