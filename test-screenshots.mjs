import { chromium } from 'playwright';

const URL = 'file:///Users/cal/Desktop/virtus-ai-v2/index.html';
const DIR = '/Users/cal/Desktop/virtus-ai-v2/screenshots';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });

  // Wait for GSAP animations to settle
  await page.waitForTimeout(2000);

  // 1. Hero on load
  await page.screenshot({ path: `${DIR}/01-hero.png`, fullPage: false });
  console.log('1/6 Hero captured');

  // 2. Scroll to products section
  await page.evaluate(() => {
    document.querySelector('#products').scrollIntoView({ behavior: 'instant' });
  });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${DIR}/02-products.png`, fullPage: false });
  console.log('2/6 Products captured');

  // 3. Chat demo
  await page.evaluate(() => {
    document.querySelector('#chatDemo').scrollIntoView({ behavior: 'instant' });
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${DIR}/03-chat.png`, fullPage: false });
  console.log('3/6 Chat captured');

  // 4. Services
  await page.evaluate(() => {
    document.querySelector('#services').scrollIntoView({ behavior: 'instant' });
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${DIR}/04-services.png`, fullPage: false });
  console.log('4/6 Services captured');

  // 5. Score
  await page.evaluate(() => {
    document.querySelector('#score').scrollIntoView({ behavior: 'instant' });
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${DIR}/05-score.png`, fullPage: false });
  console.log('5/6 Score captured');

  // 6. Social proof / contact
  await page.evaluate(() => {
    document.querySelector('#proof').scrollIntoView({ behavior: 'instant' });
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${DIR}/06-proof.png`, fullPage: false });
  console.log('6/6 Proof captured');

  // Mobile viewport
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${DIR}/07-mobile-hero.png`, fullPage: false });
  console.log('7 Mobile hero captured');

  await browser.close();
  console.log(`\nAll screenshots saved to ${DIR}`);
})();
