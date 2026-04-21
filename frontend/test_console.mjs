import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER_LOG:', msg.text()));
  page.on('pageerror', error => console.error('BROWSER_ERROR:', error));
  
  try {
    await page.goto('http://localhost:5173', { waitUntil: 'load', timeout: 5000 });
  } catch (err) {
    console.error('NAV ERROR', err);
  }
  
  await browser.close();
})();
