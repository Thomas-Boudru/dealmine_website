const fs = require("fs");

const socket = new WebSocket("ws://127.0.0.1:9225/devtools/page/746B76100022D5CF3CF94B45811F721B");
let commandId = 0;
const pending = new Map();
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  }
};
const send = (method, params = {}) => new Promise((resolve) => {
  const id = ++commandId;
  pending.set(id, resolve);
  socket.send(JSON.stringify({ id, method, params }));
});
const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
async function evaluate(expression) {
  const response = await send("Runtime.evaluate", { expression, returnByValue: true });
  if (response.result.exceptionDetails) {
    throw new Error(response.result.exceptionDetails.exception?.description || response.result.exceptionDetails.text);
  }
  return response.result.result.value;
}
async function openPeople(path, width) {
  await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 });
  await send("Page.navigate", { url: `http://localhost:3001${path}` });
  await wait(2200);
  await evaluate('document.querySelector("[role=group]").querySelectorAll("button")[1].click()');
  await wait(250);
  await evaluate('document.querySelector("#company-tab-people").click()');
  await wait(250);
  await evaluate('Array.from(document.querySelectorAll("#company-panel-people button")).find(button => button.textContent.includes("Stefan Goethaert")).click()');
  await wait(250);
}
async function inspect() {
  return JSON.parse(await evaluate(`JSON.stringify((() => {
    const aside = document.querySelector("aside");
    const buttons = Array.from(aside.querySelectorAll("button"));
    const refresh = buttons[2];
    const email = buttons[3];
    const phone = buttons[4];
    const freshness = refresh.parentElement;
    const style = (element) => getComputedStyle(element);
    return {
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      freshnessBackground: style(freshness).backgroundColor,
      refresh: { background: style(refresh).backgroundColor, display: style(refresh).display, height: refresh.getBoundingClientRect().height },
      email: { background: style(email).backgroundColor, display: style(email).display, width: email.getBoundingClientRect().width, height: email.getBoundingClientRect().height, whiteSpace: style(email).whiteSpace },
      phone: { background: style(phone).backgroundColor, display: style(phone).display, width: phone.getBoundingClientRect().width, height: phone.getBoundingClientRect().height, whiteSpace: style(phone).whiteSpace },
      emailIconShrink: style(email.querySelector("svg")).flexShrink,
      phoneIconShrink: style(phone.querySelector("svg")).flexShrink
    };
  })())`));
}
socket.onopen = async () => {
  const results = {};
  for (const [locale, path] of [["en", "/"], ["fr", "/fr"], ["nl", "/nl"]]) {
    await openPeople(path, 1440);
    results[locale] = await inspect();
  }
  await openPeople("/fr", 320);
  results.mobile = await inspect();
  await evaluate('document.querySelector("#company-tab-people").scrollIntoView({block:"start"})');
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  fs.writeFileSync(`${process.env.TEMP}/dealmine-people-refinements.png`, Buffer.from(shot.result.data, "base64"));
  console.log(JSON.stringify(results, null, 2));
  socket.close();
};
