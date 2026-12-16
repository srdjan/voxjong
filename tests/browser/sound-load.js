// Start the Vite preview on port 4177. Run this file with Playwright MCP browser_run_code_unsafe in an isolated tab.
async (page) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const hintSoundRequests = [];
  await page.route("**/hint-*.wav", (route) => route.abort());
  const countHintSound = (request) => {
    if (/\/hint-[^/]*\.wav$/.test(new URL(request.url()).pathname)) {
      hintSoundRequests.push(request.url());
    }
  };
  page.on("request", countHintSound);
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
  const soundButton = page.locator(".chip--sound");
  const hint = page.getByRole("button", { name: "Hints" });
  const hintedFaces = page.locator(".polycss-mesh.is-hint");

  try {
    await setStored([null, null]);
    hintSoundRequests.length = 0;
    await page.reload();
    await page.locator(".polycss-mesh").first().waitFor({ state: "attached" });
    await page.getByText("144/144", { exact: true }).waitFor();
    await soundButton.click();
    equal(await soundButton.locator(".chip-button-label").textContent(), "Sound On", "sound after toggle");

    await hint.click();
    await hintedFaces.first().waitFor();
    await hint.click();
    await hintedFaces.first().waitFor();
    await hint.click();
    await hintedFaces.first().waitFor();
    await page.waitForLoadState("networkidle");

    equal(hintSoundRequests.length, 2, "hint sound requests");
    return "Failed hint sound retried once";
  } finally {
    page.off("request", countHintSound);
    await page.unroute("**/hint-*.wav");
    await setStored(stored);
  }
}
