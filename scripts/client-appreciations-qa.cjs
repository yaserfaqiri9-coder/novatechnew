const { chromium } = require(require.resolve('playwright', {paths:[process.cwd(), require('node:os').homedir()]}));

const assert = require('node:assert/strict');
const ROOT = process.cwd().replaceAll('\\', '/');
const TARGET_URL = process.argv[2] || 'http://127.0.0.1:4182';
(async () => {
 const browser = await chromium.launch({headless:true});
 const context = await browser.newContext({viewport:{width:1440,height:1100}});
 const page = await context.newPage();
 const errors=[]; page.on('pageerror', e=>errors.push(e.message));
 await page.goto(TARGET_URL+'/successful-launches',{waitUntil:'domcontentloaded'});
 const launchTypography=await page.locator('h1').evaluate(e=>{const c=getComputedStyle(e);return [c.fontFamily,c.fontSize,c.fontWeight,c.lineHeight]});
 const paths=['/','/client-appreciations','/client-appreciations/almas-sharq','/client-appreciations/afghan-ariana','/portfolio/mirwais-yaqoobi','/portfolio/arg-company'];
 for(const route of paths){
  const response=await page.goto(TARGET_URL+route,{waitUntil:'domcontentloaded'});
  assert.equal(response.status(),200,route);
  const html=await response.text();
  assert.equal(await page.locator('h1').count(),1,`${route} h1`);
  if(route.startsWith('/client-appreciations')) assert.deepEqual(await page.locator('h1').evaluate(e=>{const c=getComputedStyle(e);return [c.fontFamily,c.fontSize,c.fontWeight,c.lineHeight]}),launchTypography,route+' matches launch typography');
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://novatechsoft.com'+(route==='/'?'':route),`${route} canonical`);
  assert(!(await page.locator('meta[name="robots"]').getAttribute('content')).includes('noindex'),`${route} robots`);
  for(const raw of await page.locator('script[type="application/ld+json"]').allTextContents()){
    const schema=JSON.parse(raw); assert(schema['@context']);
    const text=JSON.stringify(schema); assert(!/AggregateRating|"Review"/.test(text));
  }
  if(route==='/'||route==='/client-appreciations'){
    for(const name of ['مجتمع تجارتی الماس شرق','کلینیک OPD میرویس یعقوبی','Afghan Ariana','ARG COMPANY']) assert(html.includes(name),`${route} SSR ${name}`);
  }else{
    assert(await page.locator('#client-appreciation').count(),`${route} evidence`);
    assert(html.includes('بازنویسی بخش خوانای سند'),`${route} readable SSR transcription`);
  }
  console.log('HTML/SEO OK',route);
 }
 await page.goto(TARGET_URL+'/',{waitUntil:'domcontentloaded'});
 await page.addStyleTag({content:'html {scroll-behavior:auto!important} .defer-render {content-visibility:visible!important;contain-intrinsic-size:auto!important}'});
 const section=page.locator('section[aria-labelledby="client-appreciations-heading"]');
 const sharedDesign=await page.evaluate(()=>{
   const reference=document.querySelector('#home-portfolio-title');
   const current=document.querySelector('#client-appreciations-heading');
   const originalSurface=reference.closest('section').querySelector('[class*="surface"]');
   const currentSurface=current.closest('section').querySelector(':scope > div');
   return {originalBackground:getComputedStyle(originalSurface).backgroundColor,currentBackground:getComputedStyle(currentSurface).backgroundColor,
     originalTitle:getComputedStyle(reference).fontSize,currentTitle:getComputedStyle(current).fontSize};
 });
 assert.equal(sharedDesign.currentBackground,sharedDesign.originalBackground,'same portfolio background');
 assert.equal(sharedDesign.currentTitle,sharedDesign.originalTitle,'same portfolio title size');
 const waveMatch=await page.evaluate(()=>{
   const reference=document.querySelector('#home-portfolio-title').closest('section');
   const current=document.querySelector('#client-appreciations-heading').closest('section');
   const geometry=(root,selector)=>[...root.querySelectorAll(selector)].flatMap(svg=>[...svg.querySelectorAll('path')].map(p=>p.getAttribute('d')));
   return {referenceTop:geometry(reference,':scope > svg'),currentTop:geometry(current,':scope > svg'),referenceBottom:geometry(reference,':scope > div > svg'),currentBottom:geometry(current,':scope > div > svg')};
 });
 assert(waveMatch.currentTop.length>0&&waveMatch.currentBottom.length>0,'both portfolio waves exist');
 assert.deepEqual(waveMatch.currentTop,waveMatch.referenceTop,'exact portfolio top wave');
 assert.deepEqual(waveMatch.currentBottom,waveMatch.referenceBottom,'exact portfolio bottom wave');
 await section.scrollIntoViewIfNeeded(); await page.evaluate(()=>document.fonts.ready); assert.equal(await section.locator('#client-appreciations-heading').evaluate(e=>getComputedStyle(e).fontFamily),await page.locator('#successful-launches-heading').evaluate(e=>getComputedStyle(e).fontFamily),'section heading matches existing site font'); assert.equal(await section.locator('p').first().evaluate(e=>getComputedStyle(e).fontFamily),await page.locator('section[aria-labelledby=successful-launches-heading] p').first().evaluate(e=>getComputedStyle(e).fontFamily),'body matches existing site font');
 await section.locator('img').evaluateAll(imgs=>Promise.all(imgs.filter(i=>i.getClientRects().length).map(i=>{i.loading="eager"; return i.decode().catch(()=>{})})));
 await page.addStyleTag({content:'#header { visibility:hidden !important; }'}); await section.screenshot({path:ROOT+'/screenshots/client-appreciations-desktop.png'});
 const cards=section.locator('li article');
 assert.equal(await cards.count(),4);
 assert.equal(await section.locator('blockquote').count(),0,'homepage cards omit long documentary quotes');
 assert.equal(await cards.locator(':scope > p').count(),0,'homepage cards omit descriptions');
 assert.equal(await section.locator('#featured-appreciation').count(),0,'separate quote panel removed');
 assert(!(await section.innerText()).includes('متن خوانا و جزئیات'),'removed detail label');
 assert(!(await section.innerText()).includes('بخشی از لوح سپاس'),'removed standalone attribution label');
 for(let i=0;i<4;i++){
  assert((await cards.nth(i).evaluate(card=>card.getBoundingClientRect().height))<520,'compact homepage card');
  assert.equal(await cards.nth(i).locator('h3 a').count(),1,'issuer links to evidence details');
  const opener=section.locator('button[aria-haspopup="dialog"]').nth(i);
  await opener.focus(); await page.keyboard.press('Enter');
  const dialog=section.locator('dialog[open]'); assert.equal(await dialog.count(),1);
  for(let n=0;n<5;n++){await page.keyboard.press('Tab'); assert(await dialog.evaluate(d=>d.contains(document.activeElement)),'modal focus trap');}
  await page.keyboard.press('Escape'); assert.equal(await section.locator('dialog[open]').count(),0);
  assert(await opener.evaluate(e=>e===document.activeElement),'focus restored');
 }
 await page.setViewportSize({width:360,height:800});
 await section.scrollIntoViewIfNeeded(); await page.evaluate(()=>document.fonts.ready); assert.equal(await section.locator('#client-appreciations-heading').evaluate(e=>getComputedStyle(e).fontFamily),await page.locator('#successful-launches-heading').evaluate(e=>getComputedStyle(e).fontFamily),'section heading matches existing site font'); assert.equal(await section.locator('p').first().evaluate(e=>getComputedStyle(e).fontFamily),await page.locator('section[aria-labelledby=successful-launches-heading] p').first().evaluate(e=>getComputedStyle(e).fontFamily),'body matches existing site font');
 await page.addStyleTag({content:'#header { visibility:hidden !important; }'}); await section.screenshot({path:ROOT+'/screenshots/client-appreciations-mobile.png'});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'homepage overflow');
 for(const route of paths.slice(1)){
  await page.goto(TARGET_URL+route,{waitUntil:'domcontentloaded'});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' overflow');
 }
 await page.goto(TARGET_URL+'/client-appreciations',{waitUntil:'domcontentloaded'});
 await page.screenshot({path:ROOT+'/screenshots/client-appreciations-collection-mobile.png',fullPage:true});
 const links=await page.locator('a[href*="client-appreciations"],a[href*="/portfolio/arg-company"],a[href*="/portfolio/mirwais-yaqoobi"]').evaluateAll(as=>[...new Set(as.map(a=>a.getAttribute('href')))]);
 for(const href of links){const r=await context.request.get(TARGET_URL+href); assert.equal(r.status(),200,href);}
 const sitemap=await context.request.get(TARGET_URL+'/sitemap.xml'); const xml=await sitemap.text();
 for(const route of paths.slice(1)) assert(xml.includes('https://novatechsoft.com'+route),'sitemap '+route);
 const robots=await context.request.get(TARGET_URL+'/robots.txt'); console.log('ROBOTS',await robots.text());
 assert.equal((await context.request.get(TARGET_URL+'/client-appreciations/nonexistent')).status(),404);
 const touch=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true}); const touchPage=await touch.newPage(); await touchPage.goto(TARGET_URL+'/client-appreciations/almas-sharq'); await touchPage.locator('button[aria-haspopup=dialog]').tap(); assert.equal(await touchPage.locator('dialog[open]').count(),1,'touch enlargement'); await touchPage.getByRole('button',{name:'بستن تصویر'}).tap(); assert.equal(await touchPage.locator('dialog[open]').count(),0); await touch.close(); const nojs=await browser.newContext({javaScriptEnabled:false}); const plain=await nojs.newPage();
 await plain.goto(TARGET_URL+'/client-appreciations');
 assert.equal(await plain.locator('article').count(),4,'crawlable no-JS collection');
 assert.equal(await plain.locator('article div[class*="actions"] a[href$=".webp"]').count(),4,'ordinary originals no JS');
 console.log('INTERACTION/MOBILE/LINKS/SCHEMA PASS'); console.log('PAGE ERRORS',JSON.stringify(errors));
 assert.equal(errors.length,0,'browser errors'); await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
