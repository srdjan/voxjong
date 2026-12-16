// Start the Vite preview on port 4177. Run this file with Playwright MCP browser_run_code_unsafe in an isolated tab.
async (page) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(`console: ${message.text()}`);
    }
  });
  await page.goto("about:blank");
  await page.goto("http://127.0.0.1:4177/#BNKWQHM");
  const stored = await page.evaluate(() => [
    window.localStorage.getItem("voxjong-theme"),
    window.localStorage.getItem("voxjong-muted"),
  ]);
  const setStored = (values) =>
    page.evaluate(([theme, muted]) => {
      const keys = [["voxjong-theme", theme], ["voxjong-muted", muted]];
      for (const [key, value] of keys) {
        value === null ? window.localStorage.removeItem(key) : window.localStorage.setItem(key, value);
      }
    }, values);
  const equal = (actual, expected, label) => {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  };
  const darkTopFaces = () =>
    page.locator('.polycss-mesh [data-facename="top"][data-texture-set="dark"]').count();

  try {
    await setStored([null, null]);
    await page.reload();
    await page.locator(".polycss-mesh").first().waitFor({ state: "attached" });
    await page.getByText("144/144", { exact: true }).waitFor();
    equal(await darkTopFaces(), 0, "dark top faces at start");

    await page.evaluate(() => {
      const face = document.createElement("div");
      face.setAttribute("data-poly-index", "999");
      document.querySelector(".polycss-mesh").appendChild(face);
    });
    await page.locator(".chip--theme").click();
    await page.waitForFunction(() => window.localStorage.getItem("voxjong-theme") === "dark");
    await page.waitForTimeout(500);

    equal(await darkTopFaces(), 144, "dark top faces after theme toggle");
    equal(errors, [], "page and console errors");
    return "Face metadata sync skips faces without a polygon";
  } finally {
    await setStored(stored);
  }
}
