# Run manifest — 3 FR × 3 browser

| Trường | Giá trị |
|---|---|
| Người chạy | `23120341` |
| Lần chạy cuối | `2026-12-09T12:33:50Z` → `2026-12-09T12:38:14Z` (ISO, UTC) — lần chạy lại sau khi gắn annotation defect vào spec/data; kết quả pass/fail không đổi |
| Lệnh | `npx playwright test tests/<fr-slug>/<fr-slug>.spec.ts --project=<browser>` |
| Reporter | Playwright HTML, `outputFolder = reports/<fr-slug>/<browser>` (env `PLAYWRIGHT_HTML_OUTPUT_DIR`) |
| Stamp | `python scripts/stamp_report.py --report-dir <dir> --student-id 23120341 --reporter playwright` |
| DB | `run-matrix.ps1` restart backend trước **mỗi** lần chạy → `database.js` DROP + seed lại |
| Ghi chú | `Exit=1` là do các case expected-fail theo SRS (defect thật của SUT), không phải lỗi chạy |

## 9 lần chạy

| FR | Browser | Passed | Failed | Exit | Report | Stamp | RunAt (UTC) |
|---|---|---:|---:|---:|---|---|---|
| FR-03 Forgot/Reset | chromium | 7 | 7 | 1 | `reports/fr-03-forgot-reset-password/chromium/index.html` | ✅ `Run by: 23120341` | 2026-12-09T12:33:50Z |
| FR-03 Forgot/Reset | firefox | 7 | 7 | 1 | `reports/fr-03-forgot-reset-password/firefox/index.html` | ✅ | 2026-12-09T12:34:51Z |
| FR-03 Forgot/Reset | webkit | 7 | 7 | 1 | `reports/fr-03-forgot-reset-password/webkit/index.html` | ✅ | 2026-12-09T12:35:22Z |
| FR-09 Coupons | chromium | 16 | 12 | 1 | `reports/fr-09-discount-coupons/chromium/index.html` | ✅ | 2026-12-09T12:35:50Z |
| FR-09 Coupons | firefox | 16 | 12 | 1 | `reports/fr-09-discount-coupons/firefox/index.html` | ✅ | 2026-12-09T12:36:30Z |
| FR-09 Coupons | webkit | 16 | 12 | 1 | `reports/fr-09-discount-coupons/webkit/index.html` | ✅ | 2026-12-09T12:36:53Z |
| FR-14 Categories | chromium | 13 | 13 | 1 | `reports/fr-14-category-management/chromium/index.html` | ✅ | 2026-12-09T12:37:16Z |
| FR-14 Categories | firefox | 13 | 13 | 1 | `reports/fr-14-category-management/firefox/index.html` | ✅ | 2026-12-09T12:37:55Z |
| FR-14 Categories | webkit | 13 | 13 | 1 | `reports/fr-14-category-management/webkit/index.html` | ✅ | 2026-12-09T12:38:14Z |

## Tổng hợp

| Chỉ số | Giá trị |
|---|---|
| FR | 3 |
| Case/FR | 14 / 28 / 26 (tổng 68) |
| Browser runs | 9 |
| Test executions | 68 × 3 = 204 |
| Passed | 36 × 3 = 108 |
| Failed (defect evidence) | 32 × 3 = 96 |
| Báo cáo đã stamp | 9/9 |
| Fail do môi trường | 0 (sau khi sửa flake Firefox `tc_01` bằng `expect().toPass()`) |

## Kiểm tra stamp

```powershell
Select-String -Path reports/*/*/index.html -Pattern 'Run by: 23120341'
Select-String -Path reports/*/*/index.html -Pattern 'Run at: 2026-12-09T'
```

Cả 9 file đều có banner `Run by: 23120341 | Run at: <ISO>` do `stamp_report.py` chèn (marker `data-automation-testing-stamp`).

## Case fail (giống hệt trên cả 3 browser)

| FR | Case ID |
|---|---|
| FR-03 | `tc_03`, `tc_07`, `tc_08`, `tc_10`, `tc_11`, `tc_13`, `tc_14` |
| FR-09 | `tc_01`, `tc_09`, `tc_12`, `tc_13`, `tc_16`, `tc_18`, `tc_21`, `tc_22`, `tc_23`, `tc_25`, `tc_26`, `tc_28` |
| FR-14 | `tc_03`, `tc_04`, `tc_05`, `tc_08`, `tc_11`, `tc_13`, `tc_14`, `tc_15`, `tc_17`, `tc_19`, `tc_22`, `tc_23`, `tc_24` |

> Các case này là bằng chứng defect theo SRS — xem `06-bugs/` (Bước 6). Không "sửa expected cho pass".

## Ảnh bằng chứng Bước 6

Sau lần chạy matrix, các ảnh screenshot mặc định của case thuần API được chụp lại bằng request thật và hiển thị status/response. Riêng `fr03-tc_11.png` được chụp lại lần cuối từ DOM thật, hiển thị rõ ô email có `type="text"` và số lượng `input[type="email"] = 0`. Chi tiết phân loại và ánh xạ case → BUG nằm trong `06-bugs/bug-classification.md`.
