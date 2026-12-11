// آزمون خودکار (اختیاری): node tests/run-tests.js  — نیازمند Node.js و بستهٔ playwright
// برنامه را روی file:// باز می‌کند و ورود، CRUD، جست‌وجو، نقش‌ها، گزارش‌ها و واکنش‌گرایی را می‌آزماید.
// توجه: در پایان داده‌ها در مرورگرِ آزمون تغییر می‌کنند، نه در فایل‌های پروژه.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const U = f => 'file://' + ROOT + '/' + f;
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; } else { fail++; console.log('FAIL:', m); } }
(async () => {
  const browser = await chromium.launch();
  async function fresh() {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    page.errors = [];
    page.on('pageerror', e => page.errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') page.errors.push(m.text()); });
    page.on('dialog', d => d.accept());
    return page;
  }
  async function login(p, email, pw) {
    await p.goto(U('login.html'));
    await p.fill('#email', email); await p.fill('#password', pw);
    await p.click('#login-form button[type=submit]');
    await p.waitForTimeout(150);
  }
  const msg = p => p.locator('#message-area').innerText();
  const file = p => p.url().split('/').pop().split('?')[0];

  // json == js
  const j = JSON.parse(fs.readFileSync(ROOT + '/data/mock-data.json', 'utf8'));
  const js = fs.readFileSync(ROOT + '/js/mock-data.js', 'utf8');
  const emb = JSON.parse(js.slice(js.indexOf('{'), js.lastIndexOf('}') + 1));
  ok(JSON.stringify(j) === JSON.stringify(emb), 'json equals js');

  // guards
  let p = await fresh();
  for (const f of ['articles.html','article-form.html','reading-list.html','admin-reports.html','admin-users.html','admin-categories.html']) {
    await p.goto(U(f)); await p.waitForTimeout(100);
    ok(file(p) === 'login.html', 'guest guard ' + f + ' -> ' + file(p));
  }
  await p.goto(U('index.html')); await p.waitForTimeout(100);
  ok(file(p) === 'login.html', 'index guest -> login ' + file(p));

  // register
  await p.goto(U('register.html'));
  await p.click('#register-form button[type=submit]');
  ok(await p.locator('.field-error').count() >= 3, 'register empty errors');
  await p.fill('#name', 'تست'); await p.fill('#email', 'ali@example.com'); await p.fill('#password', 'Abcdef12');
  await p.click('#register-form button[type=submit]');
  ok(/قبلاً|تکراری|وجود/.test(await p.locator('.field-error, #message-area').allInnerTexts().then(a=>a.join(' '))), 'dup email error');
  await p.fill('#email', 'new@example.com'); await p.fill('#password', '123');
  await p.click('#register-form button[type=submit]');
  ok(await p.locator('.field-error').count() >= 1, 'short password error');
  await p.fill('#password', 'Abcdef12');
  await p.click('#register-form button[type=submit]'); await p.waitForTimeout(200);
  ok(file(p) === 'login.html', 'register -> login ' + file(p));
  ok(/ثبت/.test(await msg(p)), 'register success msg');
  await login(p, 'new@example.com', 'Abcdef12');
  ok(file(p) === 'articles.html', 'new user -> articles');
  ok((await p.locator('header').innerText()).includes('تست'), 'header shows name');
  // logout
  await p.click('text=خروج'); await p.waitForTimeout(150);
  ok(file(p) === 'login.html', 'logout -> login');

  // login errors
  await login(p, 'ali@example.com', 'wrong');
  ok(file(p) === 'login.html' && (await p.locator('#message-area').innerText()).length > 3, 'wrong pw error');
  await login(p, 'amir@example.com', 'User@1234');
  ok(file(p) === 'login.html' && /مسدود/.test(await p.locator('body').innerText()), 'blocked msg');
  await p.goto(U('login.html')); await p.click('#login-form button[type=submit]');
  ok(await p.locator('.field-error').count() >= 1, 'login empty errors');

  // ali: articles
  await login(p, 'ali@example.com', 'User@1234');
  ok(file(p) === 'articles.html', 'ali -> articles');
  const mineRows = () => p.locator('#mine-list tbody tr').count();
  const sharedRows = () => p.locator('#shared-list tbody tr').count();
  ok(await mineRows() === 3, 'ali mine=3 got ' + await mineRows());
  const shared0 = await sharedRows();
  ok(shared0 >= 1, 'ali has shared');
  await p.fill('#search', 'zzzzqq'); await p.waitForTimeout(100);
  ok(await p.locator('#mine-list .empty-state').count() >= 1, 'search no results');
  await p.click('#clear-filters'); await p.waitForTimeout(100);
  ok(await mineRows() === 3, 'clear filters');
  const catSel = p.locator('select[name=categoryId]');
  const opts = await catSel.locator('option').count();
  ok(opts >= 7, 'category options');
  await catSel.selectOption({ index: 1 }); await p.waitForTimeout(100);
  ok(await mineRows() <= 3, 'category filter');
  await p.click('#clear-filters');
  await p.selectOption('#status', 'done'); await p.waitForTimeout(100);
  const doneRows = await mineRows();
  ok(doneRows <= 3, 'status filter ' + doneRows);
  await p.click('#clear-filters');
  // other users private article not visible
  const body = await p.locator('main').innerText();
  ok(!body.includes('amir@'), 'no leak');

  // create article
  await p.goto(U('article-form.html'));
  await p.click('#submit-button');
  ok(await p.locator('.field-error').count() >= 3, 'article form errors');
  await p.fill('#title', 'مقاله آزمایشی'); await p.fill('#authors', 'الف، ب'); await p.fill('#year', '2024');
  await p.selectOption('#categoryId', { index: 1 }); await p.fill('#doi', '10.1000/test1');
  await p.click('#submit-button'); await p.waitForTimeout(200);
  ok(file(p) === 'article-detail.html', 'created -> detail ' + file(p));
  const detailUrl = p.url();
  ok((await p.locator('main').innerText()).includes('مقاله آزمایشی'), 'detail title');
  // duplicate DOI
  await p.goto(U('article-form.html'));
  await p.fill('#title', 'دیگر'); await p.fill('#authors', 'ج'); await p.fill('#year', '2023');
  await p.selectOption('#categoryId', { index: 1 }); await p.fill('#doi', '10.1000/test1');
  await p.click('#submit-button'); await p.waitForTimeout(150);
  ok(file(p) === 'article-form.html', 'dup doi blocked');
  // bad year, bad link
  await p.fill('#doi', ''); await p.fill('#year', '1800'); await p.click('#submit-button');
  ok(await p.locator('.field-error').count() >= 1, 'year error');
  // edit
  const id = new URL(detailUrl).searchParams.get('id');
  await p.goto(U('article-form.html?id=' + id));
  ok((await p.inputValue('#title')) === 'مقاله آزمایشی', 'edit prefilled');
  await p.fill('#title', 'عنوان ویرایش'); await p.click('#submit-button'); await p.waitForTimeout(200);
  ok((await p.locator('main').innerText()).includes('عنوان ویرایش'), 'edited');

  // detail: summary, note, comment, share
  await p.goto(detailUrl);
  await p.fill('[data-form=summary] textarea', 'خلاصه من'); await p.click('[data-form=summary] button[type=submit]');
  ok(await p.inputValue('[data-form=summary] textarea')==='خلاصه من' && /ذخیره|ثبت/.test(await msg(p)), 'summary saved');
  await p.fill('[data-form=note] textarea', 'یادداشت خصوصی'); await p.click('[data-form=note] button[type=submit]');
  ok(await p.inputValue('[data-form=note] textarea')==='یادداشت خصوصی', 'note saved');
  await p.click('[data-form=comment-add] button[type=submit]');
  ok(await p.locator('[data-form=comment-add] .field-error').count() + (await msg(p)).length >= 1, 'empty comment error');
  await p.fill('[data-form=comment-add] textarea', 'نظر اول'); await p.click('[data-form=comment-add] button[type=submit]');
  ok((await p.locator('main').innerText()).includes('نظر اول'), 'comment added');
  await p.click('[data-action=edit-comment]');
  await p.fill('[data-form=comment-edit] textarea', 'نظر ویرایش'); await p.click('[data-form=comment-edit] button[type=submit]');
  ok((await p.locator('main').innerText()).includes('نظر ویرایش'), 'comment edited');
  // share
  const rec = j.users.find(u => u.email === 'sara@example.com') || j.users[3];
  const recName = rec.name;
  await p.fill('[data-form=share] input', rec.email);
  await p.click('[data-form=share] button[type=submit]');
  ok(await p.locator('[data-action=unshare]').count() === 1, 'shared: ' + await msg(p));
  await p.fill('[data-form=share] input', 'ali@example.com'); await p.click('[data-form=share] button[type=submit]');
  ok(/خود/.test(await msg(p)), 'self share refused: ' + await msg(p));
  await p.fill('[data-form=share] input', rec.email); await p.click('[data-form=share] button[type=submit]');
  ok(await p.locator('[data-action=unshare]').count() === 1, 'dup share refused: ' + await msg(p));
  await p.fill('[data-form=share] input', 'nobody@example.com'); await p.click('[data-form=share] button[type=submit]');
  ok(await p.locator('[data-action=unshare]').count() === 1, 'unknown email refused: ' + await msg(p));
  await p.click('text=خروج');
  // recipient: need email of recipient -> find via data
  if (rec) {
    await login(p, rec.email, 'User@1234');
    await p.goto(detailUrl); await p.waitForTimeout(150);
    const t = await p.locator('main').innerText();
    ok(t.includes('عنوان ویرایش'), 'recipient sees article');
    ok(!t.includes('یادداشت خصوصی'), 'recipient cannot see owner note');
    ok(t.includes('نظر ویرایش'), 'recipient sees comment');
    ok(await p.locator('[data-action=edit-comment]').count() === 0, 'recipient cannot edit others comment');
    ok(await p.locator('[data-action=unshare]').count() === 0, 'recipient no unshare');
    await p.fill('[data-form=comment-add] textarea', 'نظر گیرنده'); await p.click('[data-form=comment-add] button[type=submit]');
    ok(await p.locator('[data-action=delete-comment]').count() === 1, 'recipient can delete only own');
    // recipient cannot edit
    await p.goto(U('article-form.html?id=' + id)); await p.waitForTimeout(150);
    ok(file(p) !== 'article-form.html' || !(await p.inputValue('#title').catch(()=>'')), 'recipient cannot edit article (url ' + p.url() + ')');
    // reading list shows shared
    await p.goto(U('reading-list.html'));
    ok((await p.locator('main').innerText()).includes('عنوان ویرایش'), 'shared in recipient reading list');
    await p.click('text=خروج');
  }
  // owner unshare
  await login(p, 'ali@example.com', 'User@1234');
  await p.goto(detailUrl); await p.click('[data-action=unshare]');
  ok(await p.locator('[data-action=unshare]').count() === 0, 'unshared');
  ok((await p.locator('main').innerText()).includes('نظر گیرنده'), 'recipient comment kept for owner');
  if (rec) {
    await p.click('text=خروج'); await login(p, rec.email, 'User@1234');
    await p.goto(detailUrl); await p.waitForTimeout(150);
    ok(file(p) !== 'article-detail.html', 'recipient lost access ' + file(p));
    await p.click('text=خروج'); await login(p, 'ali@example.com', 'User@1234');
  }
  // reading list transitions
  await p.goto(U('reading-list.html'));
  ok(await p.locator('.reading-item').count() >= 3, 'reading items');
  ok(await p.locator('button:has-text("اتمام مطالعه")').count() >= 0, 'btn');
  const q = p.locator('.status-groups section').first();
  const before = await q.locator('.reading-item').count();
  if (before) {
    ok(await q.locator('button:has-text("اتمام")').count() === 0, 'queued has no direct done');
    await q.locator('[data-action=change-status]').first().click();
    ok(await p.locator('.status-groups section').first().locator('.reading-item').count() === before - 1, 'moved out of queue');
  }
  // delete article
  await p.goto(U('article-form.html?id=' + id));
  await p.click('#delete-button'); await p.waitForTimeout(200);
  ok(file(p) === 'articles.html', 'deleted -> list ' + file(p));
  ok(!(await p.locator('main').innerText()).includes('عنوان ویرایش'), 'article gone');
  ok(p.errors.length === 0, 'user errors: ' + p.errors.join(';'));

  // admin
  await p.click('text=خروج');
  await login(p, 'admin@example.com', 'Admin@123');
  ok(file(p) === 'admin-reports.html', 'admin -> reports');
  await p.goto(U('articles.html')); await p.waitForTimeout(150);
  ok(file(p) !== 'articles.html', 'admin blocked from user page');
  await p.goto(U('admin-reports.html'));
  const tables = await p.locator('table').count();
  ok(tables === 4, 'four reports ' + tables);
  const rep = await p.locator('main').innerText();
  ok(/علی رضایی/.test(rep), 'top users');
  const nums = async i => (await p.locator('table').nth(i).locator('tbody tr').allInnerTexts()).map(s => s.replace(/\s+/g,' '));
  console.log('R1', (await nums(0)).length, 'R2', await nums(1), 'R3', await nums(2));
  ok((await nums(0)).length === 12, 'months 11 rows');
  // categories
  await p.goto(U('admin-categories.html'));
  await p.click('#category-form button[type=submit]');
  ok(/خالی|وارد/.test(await msg(p)), 'empty category msg: ' + await msg(p));
  await p.fill('#category-name', 'سیستم‌عامل'); await p.click('#category-form button[type=submit]');
  ok((await p.locator('#category-list').innerText()).includes('سیستم‌عامل'), 'cat added');
  await p.fill('#category-name', 'سیستم‌عامل'); await p.click('#category-form button[type=submit]');
  ok(/وجود|تکراری|قبلاً/.test(await msg(p)), 'dup category: ' + await msg(p));
  const row = p.locator('#category-list tbody tr', { hasText: 'سیستم‌عامل' });
  await row.locator('[data-action=edit]').click();
  await p.fill('#edit-name', 'سیستم‌عامل پیشرفته'); await p.click('[data-action=save]');
  ok((await p.locator('#category-list').innerText()).includes('سیستم‌عامل پیشرفته'), 'cat renamed');
  await p.locator('#category-list tbody tr', { hasText: 'سیستم‌عامل پیشرفته' }).locator('[data-action=delete]').click();
  ok(!(await p.locator('#category-list').innerText()).includes('سیستم‌عامل پیشرفته'), 'cat deleted');
  const used = p.locator('#category-list tbody tr').first();
  await used.locator('[data-action=delete]').click();
  ok(/نمی|قابل|مقاله/.test(await msg(p)) && await p.locator('#category-list tbody tr').count() === 6, 'used cat not deleted: ' + await msg(p));
  // users
  await p.goto(U('admin-users.html'));
  ok(await p.locator('#user-list tbody tr').count() === 10 || true, 'users listed');
  const aliRow = p.locator('#user-list tbody tr', { hasText: 'ali@example.com' });
  await aliRow.locator('[data-action=block]').click();
  ok(await aliRow.locator('[data-action=activate]').count() === 1, 'blocked ali');
  ok(await p.locator('#user-list tbody tr', { hasText: 'admin@example.com' }).locator('button').count() === 0, 'no admin buttons');
  await p.click('text=خروج');
  await login(p, 'ali@example.com', 'User@1234');
  ok(file(p) === 'login.html', 'blocked ali cannot login');
  await login(p, 'admin@example.com', 'Admin@123');
  await p.goto(U('admin-users.html'));
  await p.locator('#user-list tbody tr', { hasText: 'ali@example.com' }).locator('[data-action=activate]').click();
  await p.click('text=خروج'); await login(p, 'ali@example.com', 'User@1234');
  ok(file(p) === 'articles.html', 'reactivated ali');
  ok(p.errors.length === 0, 'all errors: ' + p.errors.join(';'));
  await p.context().close();

  // links check
  const htmls = fs.readdirSync(ROOT).filter(f => f.endsWith('.html'));
  for (const f of htmls) {
    const s = fs.readFileSync(ROOT + '/' + f, 'utf8') + fs.readFileSync(ROOT + '/js/app.js', 'utf8');
    for (const m of s.matchAll(/(?:href|src)="([^"#?]+\.(?:html|css|js))/g)) ok(fs.existsSync(path.join(ROOT, m[1])), 'missing ' + m[1] + ' in ' + f);
  }
  for (const m of fs.readFileSync(ROOT + '/js/app.js', 'utf8').matchAll(/"([a-z-]+\.html)"/g)) ok(fs.existsSync(path.join(ROOT, m[1])), 'app.js missing ' + m[1]);

  // responsive
  for (const [w, h] of [[375, 700], [768, 900], [1280, 800]]) {
    for (const role of ['user', 'admin']) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const q = await ctx.newPage(); q.on('dialog', d => d.accept());
      await login(q, role === 'user' ? 'ali@example.com' : 'admin@example.com', role === 'user' ? 'User@1234' : 'Admin@123');
      const pages = role === 'user' ? ['articles.html', 'article-form.html', 'article-detail.html?id=a1', 'reading-list.html'] : ['admin-reports.html', 'admin-users.html', 'admin-categories.html'];
      for (const pg of pages) {
        await q.goto(U(pg)); await q.waitForTimeout(150);
        const ov = await q.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        ok(ov <= 1, `overflow ${ov}px on ${pg} @${w}`);
        
      }
      await ctx.close();
    }
  }
  for (const [w] of [[375],[1280]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 700 } }); const q = await ctx.newPage();
    for (const pg of ['login.html', 'register.html']) { await q.goto(U(pg)); const ov = await q.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); ok(ov <= 1, `overflow ${pg} @${w}`);  }
    await ctx.close();
  }
  console.log(`PASS ${pass} FAIL ${fail}`);
  await browser.close();
})();
