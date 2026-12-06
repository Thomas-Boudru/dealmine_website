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
  if (response.result.exceptionDetails) throw new Error(response.result.exceptionDetails.exception?.description || response.result.exceptionDetails.text);
  return response.result.result.value;
}
async function navigate(path, width, height) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send("Page.navigate", { url: `http://localhost:3001${path}` });
  await wait(2200);
}
async function navigationMetrics() {
  return JSON.parse(await evaluate(`JSON.stringify((() => {
    const navigation = document.querySelector("[role=group]");
    const buttons = Array.from(navigation.querySelectorAll("button"));
    const navRect = navigation.getBoundingClientRect();
    const buttonRects = buttons.map(button => button.getBoundingClientRect());
    const contentLeft = Math.min(...buttonRects.map(rect => rect.left));
    const contentRight = Math.max(...buttonRects.map(rect => rect.right));
    return {
      labels: buttons.map(button => button.textContent.trim()),
      widths: buttonRects.map(rect => Math.round(rect.width)),
      navigationWidth: Math.round(contentRight - contentLeft),
      centerDelta: Math.round(((contentLeft + contentRight) / 2) - ((navRect.left + navRect.right) / 2)),
      pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
    };
  })())`));
}
async function openCompanyTab(tabId) {
  await evaluate('document.querySelector("[role=group]").querySelectorAll("button")[1].click()');
  await wait(200);
  await evaluate(`document.querySelector("#company-tab-${tabId}").click()`);
  await wait(200);
}
async function workspaceMetrics() {
  return JSON.parse(await evaluate(`JSON.stringify((() => {
    const workspace = document.querySelector("#demo-workspace");
    const style = getComputedStyle(workspace);
    return {
      height: workspace.getBoundingClientRect().height,
      scrollHeight: workspace.scrollHeight,
      overflowY: style.overflowY,
      overflowX: style.overflowX,
      radius: style.borderRadius,
      pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      internalTabs: document.querySelectorAll("[role=tablist] [role=tab]").length
    };
  })())`));
}
socket.onopen = async () => {
  const results = { desktop: {}, mobile: {} };
  for (const width of [1280, 1440, 1920]) {
    await navigate("/", width, 1000);
    const navigation = await navigationMetrics();
    const heights = [];
    for (const index of [0, 1, 2]) {
      await evaluate(`document.querySelector("[role=group]").querySelectorAll("button")[${index}].click()`);
      await wait(100);
      heights.push(await evaluate('document.querySelector("#demo-workspace").getBoundingClientRect().height'));
    }
    results.desktop[width] = { navigation, heights };
  }

  for (const width of [320, 360, 375, 390, 430]) {
    await navigate("/", width, 760);
    await openCompanyTab("people");
    const before = await workspaceMetrics();
    const scrollTest = JSON.parse(await evaluate(`JSON.stringify((() => {
      const workspace = document.querySelector("#demo-workspace");
      workspace.scrollTop = workspace.scrollHeight;
      return { top: workspace.scrollTop, max: workspace.scrollHeight - workspace.clientHeight, canReachBottom: Math.abs(workspace.scrollTop - (workspace.scrollHeight - workspace.clientHeight)) < 2 };
    })())`));
    const savedListTop = await evaluate('document.querySelector("#demo-workspace").scrollTop');
    await evaluate('Array.from(document.querySelectorAll("#company-panel-people button")).find(button => button.textContent.includes("Stefan Goethaert")).click()');
    await wait(150);
    const detail = await workspaceMetrics();
    const detailPresent = await evaluate('Boolean(document.querySelector("[aria-label=\\"Person details\\"], [aria-label=\\"Détails de la personne\\"], [aria-label=\\"Persoonsdetails\\"]"))');
    await evaluate('document.querySelector("#demo-workspace").scrollTop = document.querySelector("#demo-workspace").scrollHeight');
    await evaluate('document.querySelector("#company-panel-people aside button").click()');
    await wait(150);
    const restoredTop = await evaluate('document.querySelector("#demo-workspace").scrollTop');
    results.mobile[width] = {
      navigation: await navigationMetrics(),
      before,
      detail,
      detailPresent,
      scrollTest,
      savedListTop,
      restoredTop
    };
  }

  await navigate("/", 1440, 1000);
  await openCompanyTab("signals");
  results.hiring = JSON.parse(await evaluate(`JSON.stringify((() => {
    const filter = Array.from(document.querySelectorAll("#company-panel-signals button")).find(button => button.textContent.trim() === "Hiring");
    filter?.click();
    return { filterPresent: Boolean(filter) };
  })())`));
  await wait(150);
  results.hiring.filteredCount = await evaluate('document.querySelectorAll("[aria-label=\\"Signal results\\"] > button").length');
  await evaluate('document.querySelector("[aria-label=\\"Signal results\\"] > button").click()');
  await wait(150);
  results.hiring.details = JSON.parse(await evaluate(`JSON.stringify({
    jobTitle: document.body.innerText.includes("Job title"),
    department: document.body.innerText.includes("Department"),
    location: document.body.innerText.includes("Location"),
    detectedDate: document.body.innerText.includes("Detected date"),
    sourceLink: Boolean(document.querySelector("#company-panel-signals aside a[target=_blank]")),
    buyingIntentUnconfirmed: document.body.innerText.includes("Not confirmed")
  })`));
  console.log(JSON.stringify(results, null, 2));
  socket.close();
};
