import { writeFile } from "node:fs/promises";

const widths = [1920, 1440, 1280, 1024, 390];
const targets = await fetch("http://localhost:9223/json").then((response) =>
  response.json(),
);
const target = targets.find((entry) => entry.type === "page");
const socket = new WebSocket(target.webSocketDebuggerUrl);
const pending = new Map();
const consoleErrors = [];
let messageId = 0;

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);

  if (message.method === "Runtime.exceptionThrown") {
    consoleErrors.push(message.params.exceptionDetails.text);
  }

  if (
    message.method === "Log.entryAdded" &&
    ["error", "warning"].includes(message.params.entry.level)
  ) {
    consoleErrors.push(message.params.entry.text);
  }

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

function wait(duration) {
  return new Promise((resolve) => setTimeout(resolve, duration));
}

async function evaluate(expression) {
  const evaluation = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
  });

  return evaluation.result.value;
}

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");

const results = [];

for (const width of widths) {
  const height = width === 390 ? 844 : 1000;

  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url: "http://localhost:3001/" });
  await wait(1200);
  await evaluate(`(() => {
    document.documentElement.style.scrollBehavior = "auto";
    const section = document.querySelector("#data-sources");
    window.scrollTo(0, section.getBoundingClientRect().top + scrollY - 40);
  })()`);
  await wait(width === 390 ? 1200 : 3200);

  const metrics = await evaluate(`(() => {
    const section = document.querySelector("#data-sources");
    const canvas = section.querySelector("canvas");
    const labels = [...section.querySelectorAll('[style*="--planet-label-width"]')];
    const rect = (element) => {
      const bounds = element.getBoundingClientRect();
      return {
        left: bounds.left,
        right: bounds.right,
        top: bounds.top,
        bottom: bounds.bottom,
        width: bounds.width,
        height: bounds.height,
      };
    };
    const labelRects = labels.map((label) => ({
      text: label.textContent.trim(),
      opacity: getComputedStyle(label).opacity,
      ...rect(label),
    }));
    const overlaps = [];

    for (let first = 0; first < labelRects.length; first += 1) {
      for (let second = first + 1; second < labelRects.length; second += 1) {
        const a = labelRects[first];
        const b = labelRects[second];
        const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);

        if (overlapX > 1 && overlapY > 1) {
          overlaps.push([a.text, b.text]);
        }
      }
    }

    const sectionRect = rect(section);
    const canvasRect = canvas ? rect(canvas) : null;
    const textures = performance
      .getEntriesByType("resource")
      .map((entry) => entry.name)
      .filter((name) => name.includes("/data-sources/textures/"))
      .map((name) => name.split("/").at(-1))
      .sort();

    return {
      viewport: innerWidth,
      section: sectionRect,
      absoluteTop: sectionRect.top + scrollY,
      canvas: canvasRect,
      labels: labelRects,
      overlaps,
      textures: [...new Set(textures)],
      horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
    };
  })()`);

  results.push(metrics);

  if (width === 1440) {
    const hoverPoint = await evaluate(`(() => {
      const label = [...document.querySelectorAll('[style*="--planet-label-width"]')]
        .find((element) => element.textContent.trim() === "Public procurement");
      const bounds = label.getBoundingClientRect();
      return { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
    })()`);

    await send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: hoverPoint.x,
      y: hoverPoint.y,
    });
    await wait(250);
    const pausedStart = await evaluate(`document.querySelector('[style*="--planet-label-width"]').style.transform`);
    await wait(1000);
    const pausedEnd = await evaluate(`document.querySelector('[style*="--planet-label-width"]').style.transform`);

    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 2, y: 2 });
    await wait(150);
    const resumedStart = await evaluate(`document.querySelector('[style*="--planet-label-width"]').style.transform`);
    await wait(1000);
    const resumedEnd = await evaluate(`document.querySelector('[style*="--planet-label-width"]').style.transform`);

    metrics.hoverTest = {
      paused: pausedStart === pausedEnd,
      resumed: resumedStart !== resumedEnd,
    };
  }

  const screenshot = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: {
      x: 0,
      y: metrics.absoluteTop,
      width,
      height: metrics.section.height,
      scale: 1,
    },
  });
  await writeFile(
    `.solar-system-${width}.png`,
    Buffer.from(screenshot.data, "base64"),
  );
}

console.log(JSON.stringify({ results, consoleErrors }, null, 2));
socket.close();
process.exit(0);
