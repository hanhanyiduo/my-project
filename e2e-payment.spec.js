// E2E: Payment flow to PAID status using Playwright
// Prereqs:
// - Frontend running at http://localhost:3000
// - Backend running at http://localhost:8080
// - curl available in PATH

const { test, expect } = require('@playwright/test');
test.setTimeout(120_000);
const { execFile } = require('child_process');
const util = require('util');
const execFileAsync = util.promisify(execFile);

function randomEmail() {
  const stamp = Date.now().toString(36);
  return `e2e_${stamp}_${Math.floor(Math.random() * 1e6)}@example.com`;
}

async function clickFirst(page, texts) {
  for (const t of texts) {
    const loc = page.getByRole('button', { name: new RegExp(`^${t}$`, 'i') });
    if (await loc.count()) {
      await loc.first().click();
      return true;
    }
    const link = page.getByRole('link', { name: new RegExp(t, 'i') });
    if (await link.count()) {
      await link.first().click();
      return true;
    }
    const text = page.getByText(new RegExp(`^${t}$`, 'i'), { exact: true });
    if (await text.count()) {
      await text.first().click();
      return true;
    }
  }
  return false;
}

async function fillByLabelOrPlaceholder(page, candidates, value) {
  for (const c of candidates) {
    const byLabel = page.getByLabel(new RegExp(c, 'i'));
    if (await byLabel.count()) {
      await byLabel.first().fill(String(value));
      return true;
    }
    const byPlaceholder = page.getByPlaceholder(new RegExp(c, 'i'));
    if (await byPlaceholder.count()) {
      await byPlaceholder.first().fill(String(value));
      return true;
    }
    const inputNearText = page.locator('input').filter({ hasText: new RegExp(c, 'i') });
    if (await inputNearText.count()) {
      await inputNearText.first().fill(String(value));
      return true;
    }
  }
  return false;
}

test('payment link -> webhook -> PAID', async ({ page, request }) => {
  const FRONTEND = 'http://localhost:3000';
  const BACKEND = 'http://localhost:8080';

  const email = randomEmail();
  const password = 'Password123!';
  const name = 'E2E Tester';

  // 1) 打开前端
  await page.goto(FRONTEND, { waitUntil: 'domcontentloaded' });

  // 2) 注册新用户（随机邮箱）
  // Try direct register page, then fallback to clicking a link
  await page.goto(`${FRONTEND}/register`).catch(() => {});
  await fillByLabelOrPlaceholder(page, ['Name', '姓名', '昵称'], name);
  await fillByLabelOrPlaceholder(page, ['Email', '邮箱'], email);
  await fillByLabelOrPlaceholder(page, ['Password', '密码'], password);
  const didClickRegister = await clickFirst(page, ['Register', 'Sign Up', '注册']);
  if (!didClickRegister) {
    // Fallback: try base page and click any register link/button
    await page.goto(FRONTEND).catch(() => {});
    await clickFirst(page, ['Register', 'Sign Up', '注册']);
    await fillByLabelOrPlaceholder(page, ['Name', '姓名', '昵称'], name);
    await fillByLabelOrPlaceholder(page, ['Email', '邮箱'], email);
    await fillByLabelOrPlaceholder(page, ['Password', '密码'], password);
    await clickFirst(page, ['Register', 'Sign Up', '注册']);
  }

  // Best-effort wait for any navigation/notification
  await page.waitForTimeout(1000);

  // 3) 登录
  await page.goto(`${FRONTEND}/login`).catch(async () => {
    await clickFirst(page, ['Login', 'Sign In', '登录']);
  });
  await fillByLabelOrPlaceholder(page, ['Email', '邮箱'], email);
  await fillByLabelOrPlaceholder(page, ['Password', '密码'], password);
  await clickFirst(page, ['Login', 'Sign In', '登录']);
  await page.waitForLoadState('domcontentloaded');

  // 同时使用后端 API 登录以获取 token
  const loginResp = await request.post(`${BACKEND}/api/auth/login`, {
    data: { email, password },
  });
  expect(loginResp.ok()).toBeTruthy();
  const loginJson = await loginResp.json();
  const token = loginJson.token || loginJson?.data?.token;
  expect(token).toBeTruthy();

  // 4) 创建支付链接（金额 1 USDT，回调指向 http://localhost:8080/webhook/test）
  const headers = { Authorization: `Bearer ${token}` };
  const linkResp = await request.post(`${BACKEND}/api/payment-links`, {
    headers,
    data: {
      title: 'E2E Link',
      amount: 1,
      callback_url: `${BACKEND}/webhook/test`,
    },
  });
  expect(linkResp.ok()).toBeTruthy();
  const linkJson = await linkResp.json();
  const paymentLinkId = linkJson?.payment_link?.id || linkJson?.data?.id || linkJson?.id;
  expect(paymentLinkId).toBeTruthy();

  // Create order for that link via API so it appears in the UI
  const createResp = await request.post(`${BACKEND}/api/payment/create`, {
    data: {
      payment_link_id: Number(paymentLinkId),
      amount: 1,
      client_ip: '127.0.0.1',
    },
  });
  expect(createResp.ok()).toBeTruthy();
  const createJson = await createResp.json();
  const orderId = createJson?.data?.order_id || createJson?.order_id || createJson?.data?.id;
  expect(orderId).toBeTruthy();

  // 5) 使用 curl 模拟回调到回调 URL（生成模拟 payload）
  const payload = {
    order_id: orderId,
    amount: 1,
    tx_id: `0xE2E${Date.now().toString(16)}`,
    from_address: 'TFromE2EAddress',
  };

  const curlArgs = [
    '-sS',
    '-X', 'POST',
    `${BACKEND}/webhook/test`,
    '-H', 'Content-Type: application/json',
    '-d', JSON.stringify(payload),
  ];
  const { stdout } = await execFileAsync('curl', curlArgs).catch((err) => {
    throw new Error(`curl 调用失败: ${err.message}`);
  });
  // Optional: log webhook response
  // console.log('Webhook response:', stdout?.toString());

  // 6) 等待前端订单列表更新并断言订单状态为 “PAID”
  await page.goto(`${FRONTEND}/orders`).catch(() => {});

  let sawPaid = false;
  for (let i = 0; i < 30; i += 1) { // up to ~30s
    await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
    const bodyText = await page.locator('body').innerText();
    if (String(bodyText).includes(String(orderId)) && /PAID|已支付/i.test(String(bodyText))) {
      sawPaid = true;
      break;
    }
    await page.waitForTimeout(1000);
  }

  expect(sawPaid).toBeTruthy();
});


