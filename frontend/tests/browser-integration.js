// Executed as a function expression by the Playwright MCP code runner.
// eslint-disable-next-line no-unused-expressions
async (page) => {
  const base = 'http://127.0.0.1:5174';
  const checks = [];
  const assert = (value, message) => { if (!value) throw new Error(message); };
  await page.goto(base + '/app/troubleshoot');
  await page.getByRole('button', {name: /WiFi not connecting/}).click();
  await page.getByText('Question 1', {exact: true}).waitFor();
  let lost = false;
  await page.route('**/api/sessions/*/answers', async route => {
    if (!lost) { lost = true; await route.fetch(); await route.abort(); }
    else await route.continue();
  });
  await page.getByRole('button', {name: 'Not sure', exact: true}).click();
  await page.getByRole('button', {name: 'Retry', exact: true}).click();
  await page.getByText('Question 2', {exact: true}).waitFor();
  await page.unroute('**/api/sessions/*/answers');
  checks.push('Answer retry after lost response does not duplicate an answer');
  await page.getByRole('button', {name: 'Back', exact: true}).click();
  await page.getByText('Question 1', {exact: true}).waitFor();
  const response = page.waitForResponse(r => r.url().endsWith('/answers') && r.request().method() === 'POST');
  await page.getByRole('button', {name: 'No', exact: true}).click();
  const data = await (await response).json();
  await page.getByRole('heading', {name: 'Suggested Solutions'}).waitFor();
  assert(await page.getByRole('heading', {name: data.result.name, exact: true}).count() === 1, 'Diagnosis differs from API');
  assert(JSON.stringify(await page.locator('main ol li').allTextContents()) === JSON.stringify(data.result.steps), 'Solutions differ from API');
  assert(data.answers.length === 1 && data.answers[0].option_id === 'no', 'Back did not clear previous branch');
  await page.reload();
  await page.getByRole('heading', {name: data.result.name, exact: true}).waitFor();
  checks.push('Changed branch and refreshed diagnosis match actual API response');
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({width, height: 900});
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), 'Overflow at ' + width);
  }
  checks.push('Results reflow at 320, 390, 768 and 1440 pixels');
  await page.goto(base + '/app/troubleshoot');
  await page.getByRole('button', {name: /DNS resolution problems/}).click();
  await page.getByText('Question 1', {exact: true}).waitFor();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({width, height: 900});
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), 'Question overflow at ' + width);
  }
  checks.push('Question reflow at all four widths');
  return checks;
}
