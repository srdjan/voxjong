// Start the Vite preview on port 4177. Run this file with Playwright MCP browser_run_code_unsafe in an isolated tab.
async (page) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("about:blank");
  await page.goto("http://127.0.0.1:4177/#BNKWQHM");
  await page.locator(".polycss-mesh").first().waitFor({ state: "attached" });
  await page.getByText("Top Down", { exact: true }).click();
  await page.getByRole("slider", { name: "Zoom" }).press("Home");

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
}
