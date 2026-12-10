# BUG-008 — Thứ tự ưu tiên lỗi: mã hết hạn lại báo "chưa đủ ngưỡng"

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-008` |
| FR | `FR-09 — Mã Giảm Giá (Discount Coupons)` |
| Test case | `tc_18` |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | minor (sai thông báo lỗi — từ chối đúng nhưng giải thích sai nguyên nhân) |
| Status | open |
| GitHub issue | [#8](https://github.com/kiterakun/HW04-Automation_Testing/issues/8) |
| Screenshot | `reports/screenshots/fr09-tc_18.png` |

## Precondition

- Coupon `EXPIRED` (min 100.000, đã hết hạn 2020-01-01), user mới đăng ký.

## Steps to reproduce

1. `POST /api/apply-coupon {"code":"EXPIRED","total_amount":50000}` (dưới ngưỡng **và** hết hạn).

## Expected

Từ chối với thông báo **"Mã giảm giá đã hết hạn"** (C2 ưu tiên — chứng minh hai điều kiện được tách riêng; tc_19 dùng total=200.000 nên nhận đúng thông báo hết hạn và **pass**).

## Actual

```
Expected substring: "Mã giảm giá đã hết hạn"
Received string:    "Đơn hàng chưa đủ giá trị tối thiểu 100,000 ₫ để áp dụng mã này"
```

Mã nguồn: `backend/server.js:379-384` — kiểm tra hết hạn nằm **trong** nhánh `total > min`, nên khi total ≤ min, server trả lỗi ngưỡng trước.

## Bằng chứng

- Screenshot: `reports/screenshots/fr09-tc_18.png`
- HTML report: `reports/fr-09-discount-coupons/*/index.html` (stamp `Run by: 23120341`), annotation `defect: BUG-008`
- Assertion fail: `tests/helpers.ts:70` — `expect(body.error ?? body.message).toContain(expected.error)`

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Status vẫn đúng (400) — đây là defect về chuỗi thông báo, vẫn đáng báo vì người dùng tra cứu mã sẽ hiểu sai nguyên nhân.
