# BUG-009 — Mã fixed lớn hơn tổng đơn trả final_amount âm

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-009` |
| FR | `FR-09 — Mã Giảm Giá (Discount Coupons)` |
| Test case | `tc_21` |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | major (tiền âm — có thể tạo đơn 0đ/âm tiền nếu checkout dùng giá trị này) |
| Status | open |
| GitHub issue | [#9](https://github.com/kiterakun/HW04-Automation_Testing/issues/9) |
| Screenshot | `reports/screenshots/fr09-tc_21.png` |

## Precondition

- Admin tạo coupon `FIXBIG_<ts>`: type=fixed, discount_value=500.000, min_order_amount=0, hết hạn 2099-12-31, max 1 lần/người.

## Steps to reproduce

1. Admin tạo coupon trên (`POST /api/admin/coupons`).
2. `POST /api/apply-coupon {"code":"FIXBIG…","total_amount":100000,"user_id":2}` (mã 500.000 > đơn 100.000).

## Expected

Không được trả/hiển thị `final_amount` âm — từ chối mã, hoặc giảm tối đa bằng total → `final = 0`.

## Actual

```
Expected: >= 0    Received: -400000
```

Mã nguồn: `backend/server.js:403-406` — `discount_amount = discount_value` không clamp; `final_amount = total - discount_amount`.

## Bằng chứng

- Screenshot: `reports/screenshots/fr09-tc_21.png`
- HTML report: `reports/fr-09-discount-coupons/*/index.html` (stamp `Run by: 23120341`), annotation `defect: BUG-009`
- Assertion fail: `tests/fr-09-discount-coupons/fr-09-discount-coupons.spec.ts:137` — `expect(body.final_amount).toBeGreaterThanOrEqual(exp.min_final_amount)`

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Coupon tự tạo được xoá trong `finally` để không nhiễm case khác. Đây là byproduct của việc không có clamp — gặp cả ở FR-17 (validation tạo coupon yếu).
