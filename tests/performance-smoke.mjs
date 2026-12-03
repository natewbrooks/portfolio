// Run with Vite on :5173 and Chromium --remote-debugging-port=9333.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
const origin = process.env.TEST_ORIGIN || 'http://127.0.0.1:5173';
const tabs = await fetch('http://127.0.0.1:9333/json').then(r => r.json());
const socket = new WebSocket(tabs.find(tab => tab.type === 'page').webSocketDebuggerUrl);
await new Promise(resolve => socket.addEventListener('open', resolve, { once: true }));
let id = 0;
const pending = new Map();
let releaseActivity;
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (message.id) {
    const callback = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) callback.reject(message.error); else callback.resolve(message.result);
  }
  if (message.method === 'Fetch.requestPaused') {
    const { requestId, request } = message.params;
    const failed = request.url.includes('current-streak');
    const respond = () => send('Fetch.fulfillRequest', {
      requestId, responseCode: failed ? 503 : 200,
      responseHeaders: [{ name: 'Content-Type', value: 'application/json' }],
      body: Buffer.from(JSON.stringify(request.url.includes('now-playing')
        ? { name: 'smoke test song', artists: ['test artist'], isPlaying: true }
        : {})).toString('base64')
    });
    if (request.url.includes('current-streak')) releaseActivity = respond;
    else void respond();
  }
});
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true });
  assert.ok(!result.exceptionDetails, JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
async function waitFor(expression) {
  for (let i = 0; i < 100; i++) {
    if (await evaluate(expression)) return;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.fail(expression);
}
try {
  const html = await fetch(origin + '/').then(r => r.text());
  assert.match(html, /nate w\. brooks/);
  assert.doesNotMatch(html, /<embed/);
  assert.match(html, /images\/optimized\/nate-avatar.webp/);
  await send('Network.enable');
  await send('Network.setBlockedURLs', { urls: [] });
  await send('Fetch.enable', { patterns: [{ urlPattern: '*/api/*' }] });
  await send('Page.navigate', { url: origin + '/' });
  await waitFor(`!!document.querySelector('[aria-label="Loading activity"]')`);
  assert.equal(await evaluate(`!!document.querySelector('.marquee-copy')`), false);
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.status-strip')).visibility`), 'visible');
  await evaluate(`window.stripHeightBefore = document.querySelector('.status-strip').getBoundingClientRect().height`);
  while (!releaseActivity) await new Promise(resolve => setTimeout(resolve, 10));
  await releaseActivity();
  await waitFor('document.body?.textContent.includes("smoke test song")');
  assert.equal(await evaluate(`!!document.querySelector('[aria-label="Loading activity"]')`), false);
  assert.ok(await evaluate(`Math.abs(document.querySelector('.status-strip').getBoundingClientRect().height - window.stripHeightBefore) < 1`));
  // Changing the loop's width must not jump its current pixel offset.
  await evaluate(`document.querySelectorAll('.marquee-copy').forEach(copy => { const animation = copy.getAnimations()[0]; animation.pause(); animation.currentTime = 10000; }); window.beforeMarqueeX = new DOMMatrix(getComputedStyle(document.querySelector('.marquee-copy')).transform).m41; document.querySelectorAll('.marquee-copy').forEach(copy => { const extra = document.createElement('span'); extra.textContent = 'late activity '.repeat(12); copy.appendChild(extra); });`);
  await waitFor(`Math.abs(new DOMMatrix(getComputedStyle(document.querySelector('.marquee-copy')).transform).m41 - window.beforeMarqueeX) < 2`);
  await evaluate(`document.querySelectorAll('.marquee-copy').forEach(copy => copy.lastElementChild.remove())`);
  assert.equal(await evaluate(`document.querySelector('a[href="http://www.gopanda.dev"]').textContent`), 'gopanda');
  // The exact-age display should advance smoothly rather than once per second.
  await evaluate(`window.ageBefore = document.querySelector('main .pb-4 .text-orange').textContent`);
  await new Promise(resolve => setTimeout(resolve, 150));
  assert.notEqual(await evaluate(`document.querySelector('main .pb-4 .text-orange').textContent`), await evaluate('window.ageBefore'));
  await waitFor('!!document.querySelector("swiper-container")?.swiper');
  await evaluate('document.querySelector("swiper-container").swiper.autoplay.stop()');
  for (const width of [1280, 390]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: width < 640 });
    await waitFor(`(() => {
      const carousel = document.querySelector('.project-carousel');
      const swiper = carousel.querySelector('swiper-container').swiper;
      return Math.abs(swiper.width - carousel.getBoundingClientRect().width) < 1;
    })()`);
    assert.ok(await evaluate(`(() => {
      const carousel = document.querySelector('.project-carousel');
      const slide = carousel.querySelector('.swiper-slide-active');
      const image = slide.querySelector('img');
      const available = carousel.getBoundingClientRect().width;
      return Math.abs(slide.getBoundingClientRect().width * ${width < 768 ? 1 : 2} + ${width < 768 ? 0 : 8} - available) < 2
        && Math.abs(image.getBoundingClientRect().width - slide.getBoundingClientRect().width) < 1
        && Math.abs(available - document.querySelector('#projects').getBoundingClientRect().width) < 1;
    })()`), `Responsive thumbnails must fit without cropping at ${width}px`);
  }

  await evaluate(`document.querySelector('[aria-label="Next slide"]').click()`);
  await waitFor('document.querySelector("swiper-container").swiper.realIndex === 1');
  await evaluate('document.querySelector("swiper-slide button").click()');
  await waitFor('document.querySelectorAll("swiper-container").length === 2');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
  await waitFor('document.querySelectorAll("swiper-container").length === 1');
  // Verify both copies cover the viewport through every part of the loop.
  for (const width of [1280, 390]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: width < 640 });
    for (const progress of [0, 0.25, 0.5, 0.9999, 1.0001, 2.9999]) {
      await evaluate(`document.querySelectorAll('.marquee-copy').forEach(copy => { const animation = copy.getAnimations()[0]; animation.pause(); animation.currentTime = ${progress} * 40000; })`);
      assert.ok(await evaluate(`(() => {
        const viewport = document.querySelector('.marquee').getBoundingClientRect();
        const [first, second] = [...document.querySelectorAll('.marquee-copy')].map(el => el.getBoundingClientRect());
        return first.left <= viewport.left + 1 && second.right >= viewport.right - 1 && Math.abs(first.right - second.left) < 1;
      })()`), `Marquee gap at width ${width}, progress ${progress}`);
    }
  }
  // Even a single short status must fill a desktop-width cycle.
  await evaluate(`document.querySelectorAll('.marquee-copy').forEach(copy => { while(copy.children.length > 1) copy.lastElementChild.remove(); })`);
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 844, deviceScaleFactor: 1, mobile: false });
  assert.ok(await evaluate(`document.querySelector('.marquee-copy').getBoundingClientRect().width >= document.querySelector('.marquee').getBoundingClientRect().width`));
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.marquee-copy')).animationName`), 'none');
  await send('Emulation.setEmulatedMedia', { features: [] });
  await evaluate(`document.querySelector('[data-umami-event-tab="resume"]').click()`);
  await waitFor('location.pathname === "/cv" && document.querySelector("embed")');
  assert.equal(await evaluate('!!document.querySelector("swiper-container")'), false);
  await waitFor('!document.querySelector(".content-fade-in")');
  await evaluate(`document.querySelector('[data-umami-event-tab="home"]').click()`);
  await waitFor('location.pathname === "/" && !!document.querySelector("swiper-container")?.swiper');
  assert.equal(await evaluate('!!document.querySelector("embed")'), false);
  for (const width of [1280, 390]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: width < 640 });
    assert.ok(await evaluate(`(() => {
      const dots = [...document.querySelectorAll('.timeline-dot')].map(el => el.getBoundingClientRect());
      const start = document.querySelector('.timeline-start').getBoundingClientRect();
      const end = document.querySelector('.timeline-end').getBoundingClientRect();
      return Math.abs(start.top - (dots[0].top + dots[0].height / 2)) < 1
        && Math.abs(end.bottom - (dots.at(-1).top + dots.at(-1).height / 2)) < 1;
    })()`), `Timeline must end at dot centers at ${width}px`);
  }
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('header img')).filter`), 'none');
  await evaluate(`document.querySelector('#work').scrollIntoView()`);
  const screenshot = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile('/tmp/portfolio-section-colors.png', Buffer.from(screenshot.data, 'base64'));
  console.log('PASS: original design, nonblocking SSR, activity updates with partial failure, desktop/mobile marquee loops, reduced motion, carousel/modal, inactive-view cleanup, return navigation');
} finally {
  await send('Fetch.disable');
  socket.close();
}
