const fs = require("fs");

const endpoint = process.argv[2];
const socket = new WebSocket(endpoint);
let messageId = 0;
const pending = new Map();

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (!message.id || !pending.has(message.id)) return;
  const request = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) request.reject(new Error(message.error.message));
  else request.resolve(message.result);
});

function send(method, params = {}) {
  const id = ++messageId;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
}

async function scrollTo(label) {
  await evaluate(`document.querySelector('[aria-label=${JSON.stringify(label)}]')?.scrollIntoView({ block: 'center' })`);
  await delay(120);
}

async function capture(name) {
  const result = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(`.tmp-${name}.png`, Buffer.from(result.data, "base64"));
}

async function setup(width, height) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 769 });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  await send("Page.navigate", { url: "http://127.0.0.1:3001/" });
  await delay(1200);
}

socket.addEventListener("open", async () => {
  try {
    await send("Page.enable");
    await send("Runtime.enable");
    await setup(1280, 900);

    await scrollTo("Company intelligence illustration");
    await delay(2100);
    const company = await evaluate(`(() => {
      const preview = document.querySelector('[aria-label="Company intelligence illustration"]');
      const cards = [...preview.querySelectorAll('section')];
      const relationshipCard = cards.find((card) => card.textContent.includes('Business relationships'));
      const health = cards.find((card) => card.textContent.includes('Financial health'));
      const bars = [...preview.querySelectorAll('button[aria-label^="Revenue for FY"]')];
      return {
        active: preview.dataset.visible,
        cardCount: cards.length,
        relationshipTiles: relationshipCard.querySelectorAll('[class*=logoTile]').length,
        relationshipText: relationshipCard.innerText,
        visibleLogoContainers: [...relationshipCard.querySelectorAll('[class*=logoTile]')].map((tile) => getComputedStyle(tile).backgroundColor),
        score: health.querySelector('strong')?.textContent,
        progress: health.querySelector('[class*=healthTrack] > span')?.style.width,
        barCount: bars.length,
        selectedBar: bars.findIndex((bar) => bar.getAttribute('aria-pressed') === 'true'),
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    })()`);
    await capture("company-intelligence-preview");

    await evaluate(`document.querySelector('[aria-label="Company intelligence illustration"] button[aria-label^="Revenue for FY"]')?.click()`);
    const selectedBeforeReplay = await evaluate(`(() => {
      const preview = document.querySelector('[aria-label="Company intelligence illustration"]');
      return [...preview.querySelectorAll('button[aria-label^="Revenue for FY"]')].findIndex((bar) => bar.getAttribute('aria-pressed') === 'true');
    })()`);

    await scrollTo("Market monitoring illustration");
    await delay(1800);
    const coveredCompanyState = await evaluate(`document.querySelector('[aria-label="Company intelligence illustration"]').dataset.visible`);
    const market = await evaluate(`(() => {
      const preview = document.querySelector('[aria-label="Market monitoring illustration"]');
      const cards = [...preview.querySelectorAll('article')];
      return {
        active: preview.dataset.visible,
        cardCount: cards.length,
        titles: cards.map((card) => card.querySelector('h4')?.textContent),
        iconSizes: cards.map((card) => {
          const icon = card.querySelector('[class*=iconBox]');
          return [icon.offsetWidth, icon.offsetHeight];
        }),
        dots: cards.map((card) => ({ opacity: getComputedStyle(card.querySelector('[class*=notificationDot]')).opacity, size: card.querySelector('[class*=notificationDot]').offsetWidth })),
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    })()`);
    await capture("market-monitoring-preview");

    await scrollTo("Company intelligence illustration");
    await delay(120);
    const healthDuringReplay = await evaluate(`document.querySelector('[aria-label="Company intelligence illustration"] [class*=healthScore] strong')?.textContent`);
    await delay(1900);
    const replayedCompany = await evaluate(`(() => {
      const preview = document.querySelector('[aria-label="Company intelligence illustration"]');
      const bars = [...preview.querySelectorAll('button[aria-label^="Revenue for FY"]')];
      return {
        active: preview.dataset.visible,
        health: preview.querySelector('[class*=healthScore] strong')?.textContent,
        progress: preview.querySelector('[class*=healthTrack] > span')?.style.width,
        selectedBar: bars.findIndex((bar) => bar.getAttribute('aria-pressed') === 'true'),
      };
    })()`);

    await scrollTo("Opportunity discovery illustration");
    await delay(2000);
    const opportunity = await evaluate(`(() => {
      const preview = document.querySelector('[aria-label="Opportunity discovery illustration"]');
      const cards = [...preview.querySelectorAll('article')];
      return {
        active: preview.dataset.visible,
        cardCount: cards.length,
        scores: cards.map((card) => card.querySelector('[class*=score] strong')?.textContent),
        transforms: cards.map((card) => getComputedStyle(card).transform),
      };
    })()`);

    const mobileResults = {};
    for (const width of [320, 360, 390, 430]) {
      await setup(width, 800);
      await scrollTo("Market monitoring illustration");
      await delay(1200);
      mobileResults[width] = await evaluate(`(() => {
        const preview = document.querySelector('[aria-label="Market monitoring illustration"]');
        const rect = preview.getBoundingClientRect();
        return {
          cardCount: preview.querySelectorAll('article').length,
          rect: [Math.round(rect.left), Math.round(rect.width), Math.round(rect.height)],
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          titlesVisible: [...preview.querySelectorAll('h4')].every((title) => title.scrollWidth <= title.clientWidth),
        };
      })()`);
    }

    await setup(390, 800);
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await send("Page.reload");
    await delay(900);
    await scrollTo("Company intelligence illustration");
    const reduced = await evaluate(`(() => {
      const preview = document.querySelector('[aria-label="Company intelligence illustration"]');
      return {
        health: preview.querySelector('[class*=healthScore] strong')?.textContent,
        bars: [...preview.querySelectorAll('[class*=bar]')].map((bar) => getComputedStyle(bar).transform),
      };
    })()`);

    process.stdout.write(JSON.stringify({ company, selectedBeforeReplay, coveredCompanyState, market, healthDuringReplay, replayedCompany, opportunity, mobileResults, reduced }, null, 2));
    socket.close();
  } catch (error) {
    console.error(error);
    socket.close();
    process.exitCode = 1;
  }
});
