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

async function clickButton(label) {
  return evaluate(`(() => {
    const button = [...document.querySelectorAll('button')].find((item) => item.textContent.trim() === ${JSON.stringify(label)});
    if (!button) return false;
    button.click();
    return true;
  })()`);
}

async function setup(width, height, path = "/") {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 769 });
  await send("Page.navigate", { url: `http://127.0.0.1:3001${path}` });
  await delay(1100);
}

async function openCompanyLists() {
  await clickButton("Monitoring");
  await delay(150);
  await clickButton("Company lists");
  await delay(200);
}

async function capture(name) {
  await evaluate("document.querySelector('#demo-workspace')?.scrollIntoView({ block: 'center' })");
  await delay(200);
  const result = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(`.tmp-${name}.png`, Buffer.from(result.data, "base64"));
}

socket.addEventListener("open", async () => {
  try {
    await send("Page.enable");
    await send("Runtime.enable");

    await setup(1280, 900);
    await openCompanyLists();
    const stack = await evaluate(`(() => {
      const rows = [...document.querySelectorAll('[aria-label="Company list results"] > button')];
      return rows.map((row) => {
        const preview = [...row.querySelectorAll('span')].find((item) => /^\\+\\d+$/.test(item.textContent.trim()))?.parentElement;
        const tiles = preview ? [...preview.children] : [];
        const countSlots = [...row.querySelectorAll('span')].filter((item) => getComputedStyle(item).flexBasis === '88px');
        return {
          tileCount: tiles.length,
          lefts: tiles.map((tile) => Math.round(tile.getBoundingClientRect().left)),
          outlines: tiles.map((tile) => getComputedStyle(tile).boxShadow),
          countSlotWidth: countSlots[0] ? Math.round(countSlots[0].getBoundingClientRect().width) : null,
        };
      });
    })()`);

    await clickButton("New list");
    await delay(200);
    const modalBefore = await evaluate(`(() => {
      const dialog = document.querySelector('form[class*=companyListDialog]');
      const rows = [...dialog.querySelectorAll('label[class*=companySelectionRow]')];
      const name = dialog.querySelector('label[class*=listNameField] input');
      const create = [...dialog.querySelectorAll('button')].find((item) => item.textContent.trim() === 'Create list');
      const list = dialog.querySelector('div[class*=companySelectionList]');
      return {
        rowCount: rows.length,
        checkbox: rows[0] ? [rows[0].querySelector('input').offsetWidth, rows[0].querySelector('input').offsetHeight] : null,
        rowHeight: rows[0] ? Math.round(rows[0].getBoundingClientRect().height) : null,
        createDisabledEmpty: create.disabled,
        dialogOverflow: getComputedStyle(dialog).overflowY,
        listOverflow: getComputedStyle(list).overflowY,
        listScrollable: list.scrollHeight > list.clientHeight,
        selectedCount: dialog.querySelector('[class*=selectorHeading] span')?.textContent,
        nameValue: name.value,
      };
    })()`);
    const interactions = await evaluate(`(() => {
      const dialog = document.querySelector('form[class*=companyListDialog]');
      const firstCheckbox = dialog.querySelector('label[class*=companySelectionRow] input');
      firstCheckbox.click();
      const search = dialog.querySelector('input[aria-label="Search companies"]');
      search.value = 'no-company-can-match-this';
      search.dispatchEvent(new Event('input', { bubbles: true }));
      search.value = '';
      search.dispatchEvent(new Event('input', { bubbles: true }));
      const name = dialog.querySelector('label[class*=listNameField] input');
      name.value = '   ';
      name.dispatchEvent(new Event('input', { bubbles: true }));
      const create = [...dialog.querySelectorAll('button')].find((item) => item.textContent.trim() === 'Create list');
      const whitespaceDisabled = create.disabled;
      name.value = 'My list';
      name.dispatchEvent(new Event('input', { bubbles: true }));
      return new Promise((resolve) => setTimeout(() => resolve({
        selectedPersists: dialog.querySelector('label[class*=companySelectionRow] input').checked,
        whitespaceDisabled,
        validNameEnabled: !create.disabled,
        selectedCount: dialog.querySelector('[class*=selectorHeading] span')?.textContent,
      }), 50));
    })()`);
    await capture("monitoring-list-modal-desktop");
    await clickButton("Cancel");
    await evaluate("document.querySelector('[aria-label=\"Company list results\"] > button')?.click()");
    await delay(150);
    await clickButton("Add companies");
    await delay(150);
    const addExisting = await evaluate(`(() => {
      const rows = [...document.querySelectorAll('label[class*=companySelectionRow]')];
      const locked = rows.filter((row) => row.querySelector('input:disabled'));
      return { locked: locked.length, labelled: locked.every((row) => row.textContent.includes('Already in this list')) };
    })()`);

    await setup(320, 760);
    await openCompanyLists();
    await clickButton("New list");
    await delay(200);
    const mobile = await evaluate(`(() => ({
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      dialogWidth: Math.round(document.querySelector('form[class*=companyListDialog]').getBoundingClientRect().width),
      checkboxWidth: document.querySelector('label[class*=companySelectionRow] input').offsetWidth,
    }))()`);
    await capture("monitoring-list-modal-mobile");

    await setup(1280, 900);
    await clickButton("Monitoring");
    await clickButton("Monitored searches");
    const monitorAction = await evaluate(`(() => {
      const button = [...document.querySelectorAll('button')].find((item) => item.textContent.trim() === 'Monitor a search');
      button?.click();
      return Boolean(button);
    })()`);
    await delay(100);
    const aiSearchOpened = await evaluate("document.querySelector('[aria-controls=\"demo-workspace\"][aria-pressed=\"true\"]')?.textContent.trim() === 'AI Search'");

    process.stdout.write(JSON.stringify({ stack, modalBefore, interactions, addExisting, mobile, monitorAction, aiSearchOpened }, null, 2));
    socket.close();
  } catch (error) {
    console.error(error);
    socket.close();
    process.exitCode = 1;
  }
});
