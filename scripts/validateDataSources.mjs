import { writeFile } from "node:fs/promises";

const widths = [1440, 390];
const targets = await fetch("http://localhost:9223/json").then((response) =>
  response.json(),
);
const target = targets.find((entry) => entry.type === "page");
const socket = new WebSocket(target.webSocketDebuggerUrl);
const pending = new Map();
let messageId = 0;

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  const request = pending.get(message.id);

  if (!request) return;

  pending.delete(message.id);
  request.resolve(message.result);
});

await new Promise((resolve) => socket.addEventListener("open", resolve));

function send(method, params = {}) {
  messageId += 1;

  return new Promise((resolve) => {
    pending.set(messageId, { resolve });
    socket.send(JSON.stringify({ id: messageId, method, params }));
  });
}

await send("Page.enable");
await send("Runtime.enable");

const results = [];

for (const width of widths) {
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url: "http://localhost:3001/" });
  await new Promise((resolve) => setTimeout(resolve, 1800));

  const evaluation = await send("Runtime.evaluate", {
    returnByValue: true,
    expression: `(() => {
      const section = document.querySelector("#data-sources");
      const container = section.children[1];
      const dividerBefore = section.previousElementSibling;
      const dividerAfter = section.nextElementSibling;
      const rect = (element) => {
        const { left, right, top, bottom, width, height } = element.getBoundingClientRect();
        return { left, right, top, bottom, width, height };
      };
      const sectionRect = rect(section);
      const containerStyle = getComputedStyle(container);
      const beforeStyle = getComputedStyle(dividerBefore);

      return {
        viewport: innerWidth,
        absoluteTop: scrollY + sectionRect.top,
        section: sectionRect,
        container: rect(container),
        dividerBefore: rect(dividerBefore),
        dividerAfter: rect(dividerAfter),
        dividerPattern: beforeStyle.backgroundImage !== "none",
        borderLeft: containerStyle.borderLeftWidth,
        borderRight: containerStyle.borderRightWidth,
        horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
      };
    })()`,
  });
  const result = evaluation.result.value;
  results.push(result);

  const screenshot = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: {
      x: 0,
      y: result.absoluteTop,
      width,
      height: result.section.height,
      scale: 1,
    },
  });
  await writeFile(
    `.datasources-${width}.png`,
    Buffer.from(screenshot.data, "base64"),
  );
}

console.log(JSON.stringify(results, null, 2));
socket.close();
process.exit(0);
