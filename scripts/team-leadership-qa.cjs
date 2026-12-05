const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), require('node:os').homedir()] }));
const { expect } = require(require.resolve('playwright/test', { paths: [process.cwd(), require('node:os').homedir()] }));
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const ROOT = process.cwd().replaceAll('\\', '/');
const BASE = process.argv[2] || 'http://127.0.0.1:4182';
const moduleExports = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('lib/team.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports: moduleExports });
const members = JSON.parse(JSON.stringify(moduleExports.teamMembers));
const paintStyle = 'html{scroll-behavior:auto!important}.defer-render{content-visibility:visible!important;contain-intrinsic-size:auto!important}#header{visibility:hidden!important}';
const screenshots = ROOT + '/screenshots';
fs.mkdirSync(screenshots, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200);
  const html = await response.text();
  for (const member of members) assert(html.includes(member.name) && html.includes(member.role), member.slug + ' initial HTML');
  await page.addStyleTag({ content: paintStyle });
  const section = page.locator('section[aria-labelledby="home-team-title"]');
  const track = page.locator('#home-specialists-track');
  assert.equal(await section.locator('article').count(), 2, 'two founders');
  assert.deepEqual(await section.locator('article h3').allTextContents(), members.slice(0, 2).map(member => member.name));
  assert.equal(await track.locator('li').count(), 7);
  assert.deepEqual(await track.locator('h4').allTextContents(), members.slice(2).map(member => member.name));
  assert.equal(await section.locator('img').count(), 9, 'no repeated mosaic images');
  assert.equal(await section.locator('linearGradient,radialGradient').count(), 0, 'no gradient artwork');

  for (const [width, visible] of [[1440, 5], [1024, 4], [768, 4], [390, 2], [360, 2]]) {
    await page.setViewportSize({ width, height: 1100 });
    await track.evaluate(list => list.scrollTo({ left: 0, behavior: 'instant' }));
    await section.scrollIntoViewIfNeeded(); await page.evaluate(() => document.fonts.ready);
    const heightBefore = await section.evaluate(element => element.getBoundingClientRect().height);
    await section.locator('img').evaluateAll(images => Promise.all(images.map(image => { image.loading = 'eager'; return image.decode(); })));
    const heightAfter = await section.evaluate(element => element.getBoundingClientRect().height);
    assert(Math.abs(heightAfter - heightBefore) < 1, 'image loading has no section height shift');
    const layout = await section.evaluate(element => {
      const founders = [...element.querySelectorAll('article img')].map(image => image.getBoundingClientRect());
      const list = element.querySelector('ul'); const bounds = list.getBoundingClientRect();
      const cards = [...list.querySelectorAll('li')].map(card => card.getBoundingClientRect());
      const previous = element.previousElementSibling.getBoundingClientRect();
      const current = element.getBoundingClientRect(); const next = element.nextElementSibling.getBoundingClientRect();
      return { founders: founders.map(rect => [rect.width, rect.height]), member: cards[0].width,
        visible: cards.filter(rect => Math.max(0, Math.min(rect.right, bounds.right) - Math.max(rect.left, bounds.left)) >= rect.width * .9).length,
        previousGap: current.top - previous.bottom, nextGap: next.top - current.bottom,
        gradients: [...element.querySelectorAll('*')].some(node => /gradient/.test(getComputedStyle(node).backgroundImage)),
        animations: element.getAnimations({ subtree: true }).length };
    });
    assert.deepEqual(layout.founders[0], layout.founders[1], width + ' equal founder frames');
    assert(layout.founders[0][0] / layout.member > 1.9, width + ' founder hierarchy');
    assert.equal(layout.visible, visible, width + ' simultaneous specialists');
    assert(layout.previousGap >= -1 && layout.nextGap >= -1, width + ' neighbouring sections do not overlap');
    assert(!layout.gradients && layout.animations === 0, 'quiet presentation without gradients/autoplay');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), width + ' no page overflow');
    if ([1440, 768, 360].includes(width)) {
      await section.screenshot({ path: screenshots + '/team-leadership-' + width + '.png' });
      const junctionTop = await section.evaluate(element => Math.max(0, element.getBoundingClientRect().top + scrollY - 130));
      await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), junctionTop);
      await page.screenshot({ path: screenshots + '/team-junction-' + width + '.png' });
    }
    console.log('LAYOUT PASS', width, JSON.stringify(layout));
  }

  await page.setViewportSize({ width: 1440, height: 1100 });
  await track.evaluate(list => list.scrollTo({ left: 0, behavior: 'instant' }));
  await expect(page.getByRole('button', { name: 'عضو قبلی', exact: true })).toBeDisabled();
  const initial = await track.evaluate(list => list.scrollLeft);
  await page.waitForTimeout(1500); // Explicitly verify that idle time never starts autoplay.
  assert.equal(await track.evaluate(list => list.scrollLeft), initial, 'no autoplay');
  const next = page.getByRole('button', { name: 'عضو بعدی', exact: true });
  await next.click();
  await expect.poll(() => track.evaluate(list => Math.abs(list.scrollLeft))).toBeGreaterThan(180);
  await expect(page.getByRole('button', { name: 'عضو قبلی', exact: true })).toBeEnabled();
  await track.focus(); await page.keyboard.press('End'); await expect(next).toBeDisabled();
  await page.keyboard.press('Home'); await expect(page.getByRole('button', { name: 'عضو قبلی', exact: true })).toBeDisabled();
  await page.keyboard.press('ArrowLeft'); await expect.poll(() => track.evaluate(list => Math.abs(list.scrollLeft))).toBeGreaterThan(180);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await track.evaluate(list => getComputedStyle(list).scrollBehavior), 'auto');
  await track.focus(); await page.keyboard.press('End'); await expect(next).toBeDisabled();
  console.log('ARROWS/KEYBOARD/IDLE/REDUCED MOTION PASS');

  const performance = await section.evaluate(element => ({ images: element.querySelectorAll('img').length, htmlBytes: new TextEncoder().encode(element.outerHTML).length }));
  performance.homeHtmlBytes = Buffer.byteLength(html);
  console.log('LOCAL PERFORMANCE', JSON.stringify(performance));

  await page.goto(BASE + '/about', { waitUntil: 'domcontentloaded' });
  const about = page.locator('section[aria-labelledby="about-team-title"]');
  assert.equal(await about.locator('li').count(), 9);
  for (const member of members) {
    const card = about.locator('#' + member.slug);
    assert.equal(await card.locator('h3').innerText(), member.name);
    assert((await card.innerText()).includes(member.role));
  }
  for (const route of ['/en/oil-and-gas-erp-afghanistan', '/ps/oil-and-gas-erp-afghanistan']) {
    await page.goto(BASE + route, { waitUntil: 'domcontentloaded' });
    const nodes = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap(raw => JSON.parse(raw)['@graph'] || []);
    const org = nodes.find(node => node['@type'] === 'Organization');
    assert.deepEqual(org.employee.map(person => [person.name, person.jobTitle]), members.map(member => [member.name, member.role]));
  }
  console.log('ABOUT/LANGUAGE CONSISTENCY PASS');

  const touchContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const touchPage = await touchContext.newPage();
  touchPage.on('pageerror', error => errors.push(error.message));
  await touchPage.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await touchPage.addStyleTag({ content: paintStyle });
  const touchTrack = touchPage.locator('#home-specialists-track');
  await touchTrack.scrollIntoViewIfNeeded();
  const box = await touchTrack.boundingBox(); const y = Math.min(box.y + 100, 750);
  const cdp = await touchContext.newCDPSession(touchPage);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 65, y }] });
  for (let x = 85; x <= 305; x += 20) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
    await touchPage.waitForTimeout(18); // Realistic duration of the drag gesture.
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(() => touchTrack.evaluate(list => Math.abs(list.scrollLeft))).toBeGreaterThan(50);
  console.log('REAL TOUCH SWIPE PASS');
  assert.equal(errors.length, 0, JSON.stringify(errors));
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
