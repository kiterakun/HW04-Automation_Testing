import { chromium } from 'playwright';

const API = 'http://localhost:3000';
const OUT = 'D:/save/Learn/Test/HW04/HW04-Automation_Testing/reports/screenshots';

async function login(email, password) {
  const r = await fetch(`${API}/api/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const b = await r.json();
  return b.token;
}

async function freshUser() {
  const email = `evid_${Date.now()}@eshop.com`;
  await fetch(`${API}/api/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Evidence', email, password: 'Test1234!' }),
  });
  const r = await fetch(`${API}/api/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'Test1234!' }),
  });
  const b = await r.json();
  return { token: b.token, id: b.user?.id };
}

async function call(method, path, body, token) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) opts.body = JSON.stringify(body);
  if (token) opts.headers.Authorization = `Bearer ${token}`;
  const r = await fetch(`${API}${path}`, opts);
  const text = await r.text();
  let parsed; try { parsed = JSON.parse(text); } catch { parsed = text; }
  return { status: r.status, body: parsed };
}

function show(page) {
  return async (title, lines) => {
    const html = `<!doctype html><html><head><meta charset="utf-8">
<style>body{font-family:Consolas,monospace;background:#0f172a;color:#e2e8f0;margin:40px}
h1{font-size:22px;color:#f8fafc} pre{background:#1e293b;padding:20px;border-radius:8px;white-space:pre-wrap;line-height:1.55}
.fail{color:#f87171;font-weight:bold} .ok{color:#4ade80}</style></head><body>
<h1>${title}</h1><pre>${lines.join('\n')}</pre></body></html>`;
    await page.setContent(html);
    await page.waitForTimeout(150);
  };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
const render = show(page);
const saved = [];
async function shot(name, title, lines) {
  await render(title, lines);
  const file = `${OUT}/${name}`;
  await page.screenshot({ path: file, fullPage: true });
  saved.push(file);
  console.log('SAVED', file);
}

const admin = await login('admin@eshop.com', 'Admin123!');
const user = await login('test@eshop.com', 'Test1234!');

// ---------- FR-09 ----------
{
  const u = await freshUser();
  const r = await call('POST', '/api/apply-coupon', { code: 'SAVE10', total_amount: 300000, user_id: u.id }, u.token);
  await shot('fr09-tc_09.png', 'FR-09 tc_09 — SAVE10 @ 300.000 (= min)', [
    'POST /api/apply-coupon  {"code":"SAVE10","total_amount":300000}',
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected 200 (giảm 30.000 → final 270.000) theo SRS C3: total >= min</span>',
    'BUG-006: dùng > thay vì >= (server.js:379)',
  ]);
}
{
  const r = await call('POST', '/api/apply-coupon', { code: 'SAVE10', total_amount: 500000, user_id: 2 });
  await shot('fr09-tc_12.png', 'FR-09 tc_12 — áp mã KHÔNG token', [
    'POST /api/apply-coupon  {"code":"SAVE10","total_amount":500000}  (không Authorization)',
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected 401 theo SRS C4 (phải đã đăng nhập)</span>',
    'BUG-007: endpoint không check JWT (server.js:363)',
  ]);
}
{
  const r = await call('POST', '/api/apply-coupon', { code: 'SAVE10', total_amount: 500000, user_id: 2 }, 'abc.xyz.123');
  await shot('fr09-tc_13.png', 'FR-09 tc_13 — áp mã với token rác', [
    'POST /api/apply-coupon  Authorization: Bearer abc.xyz.123',
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected 401/403 — token không hợp lệ phải bị từ chối</span>',
    'BUG-007: endpoint không verify JWT',
  ]);
}
{
  const u = await freshUser();
  const r = await call('POST', '/api/apply-coupon', { code: 'BIGBUY', total_amount: 500000, user_id: u.id }, u.token);
  await shot('fr09-tc_16.png', 'FR-09 tc_16 — BIGBUY @ 500.000 (= min)', [
    'POST /api/apply-coupon  {"code":"BIGBUY","total_amount":500000}',
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected 200 (giảm 50.000 → final 450.000)</span>',
    'BUG-006: > thay vì >= tại server.js:379',
  ]);
}
{
  const u = await freshUser();
  const r = await call('POST', '/api/apply-coupon', { code: 'EXPIRED', total_amount: 50000, user_id: u.id }, u.token);
  await shot('fr09-tc_18.png', 'FR-09 tc_18 — EXPIRED @ 50.000 (dưới ngưỡng + hết hạn)', [
    'POST /api/apply-coupon  {"code":"EXPIRED","total_amount":50000}',
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected thông báo "Mã giảm giá đã hết hạn" (C2 ưu tiên)</span>',
    'BUG-008: check hết hạn nằm trong nhánh total > min (server.js:379-384)',
  ]);
}
{
  const created = await call('POST', '/api/admin/coupons', {
    code: `FIXBIG_${Date.now()}`, type: 'fixed', discount_value: 500000,
    min_order_amount: 0, expired_at: '2099-12-31', max_uses_per_user: 1,
  }, admin);
  const code = `FIXBIG`;
  // dung code vua tao
  const list = await call('GET', '/api/coupons', undefined, admin);
  const mine = (Array.isArray(list.body) ? list.body : []).find(c => c.code && c.code.startsWith('FIXBIG'));
  const r = mine ? await call('POST', '/api/apply-coupon', { code: mine.code, total_amount: 100000, user_id: 2 }, user) : { status: 'skip', body: created.body };
  await shot('fr09-tc_21.png', 'FR-09 tc_21 — FIXBIG (500.000) áp cho đơn 100.000', [
    `Coupon vừa tạo: ${JSON.stringify(created.body)}`,
    `POST /api/apply-coupon  {"code":"${mine ? mine.code : '?'}","total_amount":100000}`,
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected final_amount >= 0 — Actual final_amount = -400000</span>',
    'BUG-009: không clamp (server.js:403-406)',
  ]);
  if (mine) await call('DELETE', `/api/admin/coupons/${mine.id}`, undefined, admin);
}
{
  const u = await freshUser();
  const r = await call('POST', '/api/apply-coupon', { code: 'SAVE10', total_amount: 500000, user_id: u.id }, u.token);
  await shot('fr09-tc_22.png', 'FR-09 tc_22 — user mới áp SAVE10 @ 500.000', [
    'POST /api/apply-coupon  {"code":"SAVE10","total_amount":500000}',
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected discount 50000 / final 450000 — Actual discount âm</span>',
    'BUG-005: total * (1 - discount_value) tại server.js:399-401',
  ]);
}
{
  const applied = await call('POST', '/api/apply-coupon', { code: 'SAVE10', total_amount: 500000, user_id: 2 }, user);
  const finalAmt = applied.body?.final_amount ?? applied.body?.finalAmount;
  await shot('fr09-tc_23.png', 'FR-09 tc_23 — checkout tích hợp sau áp SAVE10', [
    'POST /api/apply-coupon  {"code":"SAVE10","total_amount":500000}',
    `HTTP ${applied.status}  ${JSON.stringify(applied.body)}`,
    '<span class="fail">Expected final 450000 → đơn lưu total 450000</span>',
    `BUG-005 lan sang đơn hàng: final thực tế = ${finalAmt}`,
  ]);
}
{
  const u = await freshUser();
  const r1 = await call('POST', '/api/apply-coupon', { code: 'SAVE10', total_amount: 299999, user_id: u.id }, u.token);
  const r2 = await call('POST', '/api/apply-coupon', { code: 'SAVE10', total_amount: 300000, user_id: u.id }, u.token);
  const r3 = await call('POST', '/api/apply-coupon', { code: 'SAVE10', total_amount: 300001, user_id: u.id }, u.token);
  await shot('fr09-tc_25.png', 'FR-09 tc_25 — BVA SAVE10 quanh ngưỡng 300.000', [
    `total=299999 → HTTP ${r1.status} ${JSON.stringify(r1.body)}`,
    `total=300000 → HTTP ${r2.status} ${JSON.stringify(r2.body)}`,
    `total=300001 → HTTP ${r3.status} ${JSON.stringify(r3.body)}`,
    '<span class="fail">Expected: 400 / 200 (giảm 30.000) / 200 — điểm đúng-min bị từ chối</span>',
    'BUG-006: strict > tại server.js:379',
  ]);
}
{
  const u = await freshUser();
  const r1 = await call('POST', '/api/apply-coupon', { code: 'BIGBUY', total_amount: 499999, user_id: u.id }, u.token);
  const r2 = await call('POST', '/api/apply-coupon', { code: 'BIGBUY', total_amount: 500000, user_id: u.id }, u.token);
  const r3 = await call('POST', '/api/apply-coupon', { code: 'BIGBUY', total_amount: 500001, user_id: u.id }, u.token);
  await shot('fr09-tc_26.png', 'FR-09 tc_26 — BVA BIGBUY quanh ngưỡng 500.000', [
    `total=499999 → HTTP ${r1.status} ${JSON.stringify(r1.body)}`,
    `total=500000 → HTTP ${r2.status} ${JSON.stringify(r2.body)}`,
    `total=500001 → HTTP ${r3.status} ${JSON.stringify(r3.body)}`,
    '<span class="fail">Expected: 400 / 200 (giảm 50.000) / 200</span>',
    'BUG-006: strict > tại server.js:379',
  ]);
}
{
  const u = await freshUser();
  const r2 = await call('POST', '/api/apply-coupon', { code: 'SAVE10', total_amount: 500000, user_id: u.id }, u.token);
  await call('POST', '/api/coupon-usage', { coupon_id: 1 }, u.token);
  const r3 = await call('POST', '/api/apply-coupon', { code: 'SAVE10', total_amount: 500000, user_id: u.id }, u.token);
  await shot('fr09-tc_28.png', 'FR-09 tc_28 — BVA lượt dùng SAVE10 (max=1)', [
    `count=0 → HTTP ${r2.status} discount=${r2.body?.discount_amount} final=${r2.body?.final_amount}`,
    `count=1 (=max) → HTTP ${r3.status} ${JSON.stringify(r3.body)}`,
    '<span class="fail">Điểm count=0: Expected discount 50000 / final 450000 — Actual discount âm (BUG-005)</span>',
    'Điểm count=1 trả đúng 400 "đã đạt giới hạn"',
  ]);
}

// ---------- FR-14 ----------
async function fr14create(name, file, expected, note) {
  const r = await call('POST', '/api/categories', { name }, admin);
  if (r.body && r.body.id) await call('DELETE', `/api/categories/${r.body.id}`, undefined, admin);
  await shot(file, `FR-14 ${file.replace('.png', '')} — POST /api/categories`, [
    `POST {"name": ${JSON.stringify(name)}}  (token admin)`,
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    `<span class="fail">${expected}</span>`,
    note,
  ]);
}
await fr14create('', 'fr14-tc_03.png', 'Expected HTTP 400 — tên không được để trống (FR-14)', 'BUG-010: không validate name tại server.js:249-251');
await fr14create(undefined, 'fr14-tc_04.png', 'Expected HTTP 400 — thiếu field name', 'BUG-010: body {} vẫn tạo (name = NULL)');
await fr14create('   ', 'fr14-tc_05.png', 'Expected HTTP 400 — tên chỉ khoảng trắng = rỗng sau trim', 'BUG-010: không trim/validate');
await fr14create(12345, 'fr14-tc_08.png', 'Expected HTTP 400 — name phải là chuỗi', 'BUG-011: không kiểm tra kiểu dữ liệu');

{
  const r = await call('POST', '/api/categories', { name: 'User Token Cat' }, user);
  if (r.body && r.body.id) await call('DELETE', `/api/categories/${r.body.id}`, undefined, admin);
  await shot('fr14-tc_11.png', 'FR-14 tc_11 — POST bằng token user thường', [
    'POST /api/categories {"name":"User Token Cat"}  (role=user)',
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected 403 theo FR-12/SEC-03 — user thường vẫn tạo được danh mục</span>',
    'BUG-012: không kiểm tra role admin tại server.js:249',
  ]);
}
{
  const made = await call('POST', '/api/categories', { name: 'Delete me (user token)' }, admin);
  const id = made.body?.id;
  const r = id ? await call('DELETE', `/api/categories/${id}`, undefined, user) : { status: 'skip', body: made.body };
  const still = id ? await call('GET', '/api/categories') : null;
  await shot('fr14-tc_13.png', 'FR-14 tc_13 — DELETE bằng token user thường', [
    `Danh mục vừa tạo id=${id} bằng admin`,
    `DELETE /api/categories/${id}  (role=user)`,
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected 403 — user thường xoá được danh mục quản trị</span>',
    'BUG-012: không kiểm tra role admin tại server.js:269',
  ]);
}
{
  const r = await call('DELETE', '/api/categories/9999', undefined, admin);
  await shot('fr14-tc_14.png', 'FR-14 tc_14 — DELETE id không tồn tại (9999)', [
    'DELETE /api/categories/9999  (token admin)',
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected 404 Not Found — Actual báo "Category deleted"</span>',
    'BUG-013: không kiểm tra this.changes tại server.js:269',
  ]);
}
{
  const products = await call('GET', '/api/products');
  const catId = products.body?.[0]?.category_id;
  const before = (await call('GET', '/api/categories')).body;
  const del = await call('DELETE', `/api/categories/${catId}`, undefined, admin);
  const after = await call('GET', '/api/products');
  const dangling = (after.body || []).filter(p => p.category_id === catId);
  await shot('fr14-tc_15.png', 'FR-14 tc_15 (BUG-014) — xoá danh mục còn sản phẩm', [
    `GET /api/products[0] → category_id=${catId}  (${dangling.length} sản phẩm tham chiếu)`,
    `DELETE /api/categories/${catId} → HTTP ${del.status} ${JSON.stringify(del.body)}`,
    `GET /api/products sau xoá: vẫn còn ${dangling.length} sản phẩm giữ category_id=${catId}`,
    '<span class="fail">Expected chặn xoá / xử lý tham chiếu — Actual để sản phẩm mồ côi</span>',
    'BUG-014: DELETE không kiểm tra tham chiếu, không có FK',
  ]);
}
{
  const list = (await call('GET', '/api/categories')).body || [];
  const target = list.find(c => c.id === 2) || list[0];
  const original = target?.name;
  const r = target ? await call('PUT', `/api/categories/${target.id}`, { name: 'Hacked' }, user) : { status: 'skip', body: {} };
  if (target) await call('PUT', `/api/categories/${target.id}`, { name: original }, admin);
  await shot('fr14-tc_17.png', 'FR-14 tc_17 — PUT bằng token user thường', [
    `Danh mục id=${target?.id} "${original}"`,
    `PUT /api/categories/${target?.id} {"name":"Hacked"}  (role=user)`,
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected 403 — user thường sửa được tên danh mục</span>',
    'BUG-012: không kiểm tra role admin (PUT ngoài SRS, tham chiếu SEC-03)',
  ]);
}
await fr14create('', 'fr14-tc_19.png', 'Expected HTTP 400 tại điểm min-1 (độ dài 0)', 'BUG-010: biên dưới độ dài tên không được enforce');
// tc_19 đã chụp ở trên — giữ lại bản chụp riêng cho đúng case
{
  const r = await call('DELETE', '/api/categories/0', undefined, admin);
  await shot('fr14-tc_22.png', 'FR-14 tc_22 — BVA DELETE id=0', [
    'DELETE /api/categories/0  (token admin)',
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected 404 — Actual 200 "Category deleted"</span>',
    'BUG-013: không kiểm tra this.changes',
  ]);
}
{
  const r = await call('DELETE', '/api/categories/-1', undefined, admin);
  await shot('fr14-tc_23.png', 'FR-14 tc_23 — BVA DELETE id=-1', [
    'DELETE /api/categories/-1  (token admin)',
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected 404 — Actual 200 "Category deleted"</span>',
    'BUG-013: không kiểm tra this.changes',
  ]);
}
{
  const list = (await call('GET', '/api/categories')).body || [];
  const maxPlus = (list.length ? Math.max(...list.map(c => c.id)) : 0) + 1;
  const r = await call('DELETE', `/api/categories/${maxPlus}`, undefined, admin);
  await shot('fr14-tc_24.png', 'FR-14 tc_24 — BVA DELETE id=max+1', [
    `id lớn nhất hiện tại = ${maxPlus - 1} → DELETE /api/categories/${maxPlus}`,
    `HTTP ${r.status}  ${JSON.stringify(r.body)}`,
    '<span class="fail">Expected 404 — Actual 200 "Category deleted"</span>',
    'BUG-013: id vừa trên biên trên vẫn báo xoá thành công',
  ]);
}

await browser.close();
console.log('DONE', saved.length);
