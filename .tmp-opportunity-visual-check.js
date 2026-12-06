const fs = require("fs");

const endpoint = process.argv[2];
const socket = new WebSocket(endpoint);
let messageId = 0;
const pending = new Map();

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (!message.id || !pending.has(message.id)) return;
  const { resolve, reject } = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) reject(new Error(message.error.message));
  else resolve(message.result);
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
  const result = await send("Runtime.evaluate", { expression, returnByValue: true });
  return result.result.value;
}

async function capture(name, width, height, mobile) {
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
  });
  await send("Page.navigate", { url: "http://127.0.0.1:3001/#discover" });
  await delay(1600);
  await evaluate("document.querySelector('#discover [aria-label=\"Opportunity discovery illustration\"]')?.scrollIntoView({ block: 'center' })");
  await delay(2400);
  const diagnostics = await evaluate(`(() => {
    const preview = document.querySelector('#discover [aria-label="Opportunity discovery illustration"]');
    const visual = preview?.parentElement;
    const cards = [...document.querySelectorAll('#discover article[class*=resultCard]')];
    const rect = visual?.getBoundingClientRect();
    return {
      viewport: [innerWidth, innerHeight],
      pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      visual: rect ? [Math.round(rect.width), Math.round(rect.height)] : null,
      cards: cards.map((card) => {
        const bounds = card.getBoundingClientRect();
        return [Math.round(bounds.left), Math.round(bounds.top), Math.round(bounds.width), Math.round(bounds.height)];
      }),
      cursor: cards[0] ? getComputedStyle(cards[0]).cursor : null,
      decorativeSvgCount: document.querySelectorAll('#discover .visual svg[class*=orbits]').length,
      scores: cards.map((card) => card.querySelector('strong')?.textContent),
    };
  })()`);
  const screenshot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(`.tmp-opportunity-${name}.png`, Buffer.from(screenshot.data, "base64"));
  return diagnostics;
}

socket.addEventListener("open", async () => {
  try {
    await send("Page.enable");
    await send("Runtime.enable");
    const desktop = await capture("desktop", 1280, 900, false);
    const mobile = await capture("mobile", 360, 800, true);
    process.stdout.write(JSON.stringify({ desktop, mobile }, null, 2));
    socket.close();
  } catch (error) {
    console.error(error);
    socket.close();
    process.exitCode = 1;
  }
});
