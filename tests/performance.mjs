import lighthouse from 'lighthouse';
import {chromium} from 'playwright';
import {launch} from 'chrome-launcher';
import {serve} from './server.mjs';

const browser = await launch({
  chromePath:process.env.GITHUB_ACTIONS ? "/usr/bin/google-chrome" : chromium.executablePath(),
  chromeFlags:['--headless','--disable-dev-shm-usage']
});
const server = await serve();
try {
  const {lhr} = await lighthouse(server.origin,{port:browser.port,logLevel:'error',output:'json'});
  for (const name of ['performance','accessibility','best-practices','seo']) {
    const score = lhr.categories[name].score;
    console.log(name,score);
    if (score == null || score < 0.95) process.exitCode = 1;
  }
} finally {
  await browser.kill();
  server.close();
}
