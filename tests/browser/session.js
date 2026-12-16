// Start the Vite preview on port 4177. Run this file with Playwright MCP browser_run_code_unsafe in an isolated tab.
async (page) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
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
  const sceneTransform = () =>
    page.evaluate(() => document.querySelector(".polycss-scene").style.transform);
  const zoomSlider = page.getByRole("slider", { name: "Zoom" });
  const themeButton = page.locator(".chip--theme");
  const soundButton = page.locator(".chip--sound");
  const themeState = async () => [
    await themeButton.locator(".chip-button-label").textContent(),
    await themeButton.getAttribute("aria-pressed"),
    await page.locator('meta[name="theme-color"]').getAttribute("content"),
    await page.evaluate(() => window.localStorage.getItem("voxjong-theme")),
  ];
  const soundState = async () => [
    await soundButton.locator(".chip-button-label").textContent(),
    await soundButton.getAttribute("aria-pressed"),
    await page.evaluate(() => window.localStorage.getItem("voxjong-muted")),
  ];
  const topFaceColors = (id, expected) =>
    page.waitForFunction(([tileId, want]) => {
      const face = document.querySelector(`.polycss-mesh[data-tile-id="${tileId}"] [data-facename="top"]`);
      const cover = window.getComputedStyle(face, "::after");
      const got = [window.getComputedStyle(face).backgroundColor, cover.backgroundColor, cover.opacity];
      return JSON.stringify(got) === JSON.stringify(want);
    }, [id, expected]);
  const open = async () => {
    await page.locator(".polycss-mesh").first().waitFor({ state: "attached" });
    await page.getByText("Top Down", { exact: true }).click();
    await zoomSlider.press("Home");
  };

  try {
    await setStored([null, null]);
    await page.reload();
    await page.locator(".polycss-mesh").first().waitFor({ state: "attached" });
    equal(/^v0\.\d+$/.test(await page.locator(".logo-version").textContent()), true, "version label");
    await page.getByText("Top Down", { exact: true }).click();
    equal(await sceneTransform(), "scale(1.5) translate(-10px, -37px) rotateX(0deg) rotate(90deg) translate3d(25px, 25px, -62.5px)", "Top Down transform");
    await zoomSlider.press("End");
    equal(await zoomSlider.inputValue(), "2.8", "zoom at End");
    await zoomSlider.press("Home");
    equal(await zoomSlider.inputValue(), "0.65", "zoom at Home");
    equal(await sceneTransform(), "scale(0.65) translate(-10px, -37px) rotateX(0deg) rotate(90deg) translate3d(25px, 25px, -62.5px)", "Home transform");
    equal(await page.locator('[data-face-visible="false"]').first().evaluate((face) => window.getComputedStyle(face).visibility), "hidden", "hidden face visibility");
    equal(await page.locator(".is-full-span").count(), 576, "full-span faces at rest");
    await topFaceColors(0, ["rgb(246, 234, 208)", "rgba(0, 0, 0, 0)", "1"]);
    await topFaceColors(1, ["rgb(246, 234, 208)", "rgb(246, 234, 208)", "0.5"]);

    equal(await themeState(), ["Dark Mode", "false", "#165930", null], "theme at start");
    await themeButton.click();
    equal(await themeState(), ["Light Mode", "true", "#07110e", "dark"], "theme after toggle");
    await topFaceColors(0, ["rgb(30, 30, 30)", "rgba(0, 0, 0, 0)", "1"]);
    await topFaceColors(1, ["rgb(30, 30, 30)", "rgb(30, 30, 30)", "0.46"]);
    await page.reload();
    await open();
    equal(await themeState(), ["Light Mode", "true", "#07110e", "dark"], "theme after reload");
    await themeButton.click();
    equal(await themeState(), ["Dark Mode", "false", "#165930", "light"], "theme toggled back");

    equal(await soundState(), ["Sound Off", "false", null], "sound at start");
    await soundButton.click();
    equal(await soundState(), ["Sound On", "true", "false"], "sound after toggle");
    await page.reload();
    await open();
    equal(await soundState(), ["Sound On", "true", "false"], "sound after reload");
    await soundButton.click();
    equal(await soundState(), ["Sound Off", "false", "true"], "sound toggled back");


    const tile = (id) => page.locator(`.polycss-mesh[data-tile-id="${id}"]`);
    const clickTile = async (id) => {
      const face = tile(id).locator('[data-facename="top"]');
      const { x, y, width, height } = await face.boundingBox();
      await page.mouse.click(x + width / 2, y + height / 2);
    };
    const selectedFace = (id) =>
      tile(id).and(page.locator(".is-active")).locator('[data-facename="top"]');
    const hintedFace = (id) =>
      tile(id).and(page.locator(".is-hint")).locator('[data-facename="top"]');
    const count = (value) => page.locator(".chip--tiles").getByText(value, { exact: true }).waitFor();
    const hint = page.getByRole("button", { name: "Hints" });
    const undo = page.getByRole("button", { name: "Undo" });
    const redo = page.getByRole("button", { name: "Redo" });

    await count("144/144");
    await undo.and(page.locator(":disabled")).waitFor();
    await redo.and(page.locator(":disabled")).waitFor();
    await clickTile(0);
    await selectedFace(0).waitFor();
    await clickTile(11);
    await selectedFace(11).waitFor();
    await selectedFace(0).waitFor({ state: "hidden" });
    await count("144/144");
    await clickTile(11);
    await selectedFace(11).waitFor({ state: "hidden" });

    await hint.click();
    await hintedFace(11).waitFor();
    await hintedFace(110).waitFor();
    await clickTile(11);
    await selectedFace(11).waitFor();
    await hintedFace(110).waitFor({ state: "hidden" });
    await clickTile(110);
    await count("142/144");
    await page.waitForURL("http://127.0.0.1:4177/#BdKWQHMLbg");
    await tile(11).waitFor({ state: "detached" });
    await tile(110).waitFor({ state: "detached" });
    await undo.and(page.locator(":enabled")).click();
    await count("144/144");
    await page.waitForURL("http://127.0.0.1:4177/#BNKWQHM");
    await tile(11).locator('[data-facename="top"]').waitFor();
    await tile(110).locator('[data-facename="top"]').waitFor();
    await selectedFace(11).waitFor({ state: "hidden" });
    await redo.and(page.locator(":enabled")).click();
    await count("142/144");
    await page.waitForURL("http://127.0.0.1:4177/#BdKWQHMLbg");
    await tile(11).waitFor({ state: "detached" });
    await tile(110).waitFor({ state: "detached" });

    await undo.click();
    await count("144/144");
    await redo.and(page.locator(":enabled")).waitFor();
    await clickTile(11);
    await clickTile(111);
    await count("142/144");
    await page.waitForURL("http://127.0.0.1:4177/#BdKWQHMLbw");
    await undo.and(page.locator(":enabled")).waitFor();
    await redo.and(page.locator(":disabled")).waitFor();
    await page.reload();
    await count("142/144");
    await page.waitForURL("http://127.0.0.1:4177/#BdKWQHMLbw");
    await tile(110).locator('[data-facename="top"]').waitFor();
    await tile(11).waitFor({ state: "detached" });
    await tile(111).waitFor({ state: "detached" });

    await page.getByRole("button", { name: "New Game" }).click();
    await count("144/144");
    await page.goBack();
    await count("142/144");
    await page.waitForURL("http://127.0.0.1:4177/#BdKWQHMLbw");
    await tile(110).locator('[data-facename="top"]').waitFor();
    await tile(11).waitFor({ state: "detached" });
    await tile(111).waitFor({ state: "detached" });
    return "Gameplay and browser history passed";
  } finally {
    await setStored(stored);
  }
}
