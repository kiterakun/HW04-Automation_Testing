# HW04 — Automation Testing (23120341)

Bộ script Playwright TypeScript cho FR-03, FR-09, FR-14 của SUT EShop.

## Yêu cầu môi trường

- **Node.js ≥ 22** — case `tc_05` (FR-09) dùng `node:sqlite` (`DatabaseSync`) để dựng coupon `is_active = 0`; API này ổn định từ Node 22. Máy đang dùng `v24.10.0`. Nếu chạy Node 20, case này phải đánh dấu "không automate được do môi trường" (xem `automation-testing-outputs/04-review/human-review.md` §5 F4).
- Python 3 (để chạy `scripts/stamp_report.py` và `scripts/generate_commit_log.py`).
- Playwright browsers: `npx playwright install chromium firefox webkit`.

## Cài đặt & chạy

```bash
npm install
npx playwright test --project=chromium --project=firefox --project=webkit
python scripts/stamp_report.py --report-dir reports/html --student-id 23120341
```

Backend/web/admin cần chạy ở `localhost:3000` / `5173` / `5174` (xem `eshop-sut/run_servers.sh` và `setup_guide.md`).

## Cấu trúc

```text
tests/data/*.json          # 68 case, tách hoàn toàn khỏi spec
tests/<fr-slug>/*.spec.ts  # 3 spec, ≥3 kiểu assertion/FR
tests/helpers.ts           # API/login/dialog/assert dùng chung
tests/data-loader.ts       # readFileSync + JSON.parse
reports/html/              # HTML reporter, stamp "Run by: 23120341 | Run at: <ISO>"
automation-testing-outputs/# intake, test design, review, run manifest, bug report
scripts/                   # stamp_report.py, generate_commit_log.py
```

## Tech debt đã chấp nhận (human review §5)

- F16: schema FR-09 lưu expected trong `input.*` (khác FR-03/FR-14) — giữ để không mất mapping 1-1 với test design.
- F17: `tc_23` ghi vĩnh viễn 1 order + 1 coupon_usage cho user seed — không ảnh hưởng case khác sau F5.
- F19: FR-03/FR-14 dùng `mode:'serial'`, FR-09 không — giữ `workers: 1` cho đến khi isolate DB xong.
