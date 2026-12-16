// Start the Vite preview on port 4177. Run this file with Playwright MCP browser_run_code_unsafe in an isolated tab.
async (page) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("about:blank");

  const equal = (actual, expected, label) => {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  };
  const scene = page.locator(".scene");
  const timer = page.locator(".chip--timer .chip-value");
  const meshTransforms = () =>
    page.locator(".polycss-mesh").evaluateAll((meshes) => [...new Set(meshes.map((mesh) => mesh.style.transform))]);
  const introFinished = async () => {
    await scene.and(page.locator(".is-assembling")).waitFor({ timeout: 60000 });
    await scene.and(page.locator(":not(.is-preparing):not(.is-assembling)")).waitFor({ timeout: 60000 });
  };
  const clockAdvances = async () => {
    const before = await timer.textContent();
    await page.waitForFunction(
      (text) => document.querySelector(".chip--timer .chip-value").textContent !== text,
      before,
    );
  };
  const checkBoardAtRest = async (label) => {
    await page.locator(".chip--tiles").getByText("144/144", { exact: true }).waitFor();
    equal(await page.locator(".is-assembling").count(), 0, `${label}: assembling elements`);
    equal(await meshTransforms(), ["translate(0px, 0px)"], `${label}: mesh transforms`);
    await clockAdvances();
  };

  await page.goto("http://127.0.0.1:4177/#BNKWQHM");
  await introFinished();
  await checkBoardAtRest("first intro");

  const hashBefore = await page.evaluate(() => window.location.hash);
  const historyBefore = await page.evaluate(() => window.history.length);
  await page.getByRole("button", { name: "New Game" }).click();
  await page.waitForFunction((hash) => window.location.hash !== hash, hashBefore);
  await introFinished();
  await checkBoardAtRest("new game");
  equal(await page.evaluate(() => window.location.hash) !== hashBefore, true, "changed hash");
  equal(await page.evaluate(() => window.history.length), historyBefore + 1, "history length");
  return "Normal-motion intro and sweep passed";
}
