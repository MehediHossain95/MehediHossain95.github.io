import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {serve} from './server.mjs';

const browser = await chromium.launch();
const server = await serve();
const errors = [];
try {
  const paths = ['/', '/404.html', '/training.html', '/projects/monitoring/', '/projects/mail/', '/projects/linux/', '/projects/docker/', '/projects/zain-hms/', '/projects/ai-copilot/', '/projects/dhakacart/'];
  for (const width of [320, 1280]) {
    const context = await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'});
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('requestfailed', r => errors.push(r.url()));
    page.on('response', r => { if (!r.ok()) errors.push(r.url()); });
    for (const path of paths) {
      await page.goto(server.origin+path);
      assert.equal(await page.locator('h1').count(),1);
      assert.equal(await page.locator('a[href="#"], form').count(),0);
      if (path === "/") assert.equal(await page.locator("a[href^=mailto]").getAttribute("href"),"mailto:mhbabo95@outlook.com");
      const links = await page.locator('a,link[rel=icon],meta[property="og:image"]').evaluateAll(items =>
        items.map(el=>el.href || el.content));
      for (const link of links) {
        const url = new URL(link);
        if (url.protocol==='mailto:') continue;
        if (url.origin!==server.origin && url.hostname!=='mehedihossain95.github.io') {
          assert.equal(url.protocol,'https:');
          continue;
        }
        const target = await context.request.get(server.origin+url.pathname);
        assert.equal(target.status(),200,link);
        if (url.hash) assert.ok((await target.text()).includes('id="'+url.hash.slice(1)+'"'),link);
      }
      for (let mode=0;mode<2;mode++) {
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),path);
        const {violations} = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
        for(const v of violations) errors.push([path,v.id,v.nodes.map(n=>n.target)]);
        await page.locator('#theme').click();
      }
    }
    await page.goto(server.origin);
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('href'),'#main');
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await page.locator('#theme').click();
    await page.locator('.card').first().click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    await page.locator('#theme').click();
    await page.locator('a[href="/#projects"]').last().click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await context.close();
    console.log(width,'px checked');
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  server.close();
}
