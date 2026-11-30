import { expect, test, type Locator, type Page } from "@playwright/test";

async function captureRegion(page: Page, region: Locator) {
  const clip = await region.boundingBox();
  expect(clip).not.toBeNull();
  return page.screenshot({ clip: clip ?? undefined });
}

test("renders a moving interactive WebGL scene with reset and labels", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      !message.text().includes("frame-ancestors")
    ) {
      pageErrors.push(message.text());
    }
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");

  const scene = page.getByTestId("orbit-scene");
  await expect(scene).toBeVisible();
  const sceneRegion = page.getByRole("region", { name: "Space map" });
  await expect(sceneRegion).toHaveAttribute(
    "data-scene-environment",
    "starfield milky-way",
  );
  await expect(sceneRegion).toHaveAttribute(
    "data-scene-orbits",
    "eight-major-planets",
  );
  await expect(page.getByRole("button", { name: "Reset view" })).toBeEnabled();
  const earthLabel = page.getByRole("button", { name: "Earth", exact: true });
  await expect(earthLabel).toBeVisible();
  await earthLabel.evaluate((button: HTMLButtonElement) => button.click());
  await expect(earthLabel).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("region", { name: "Space map" })).toHaveAttribute(
    "aria-busy",
    "false",
  );

  const canvasBox = await scene.boundingBox();
  expect(canvasBox).not.toBeNull();
  if (canvasBox) {
    await page.mouse.move(
      canvasBox.x + canvasBox.width / 2,
      canvasBox.y + canvasBox.height / 2,
    );
    await page.mouse.wheel(0, -300);
    await page.mouse.down();
    await page.mouse.move(
      canvasBox.x + canvasBox.width * 0.65,
      canvasBox.y + 40,
    );
    await page.mouse.up();
  }
  await page.getByRole("button", { name: "Reset view" }).click();

  await page.setViewportSize({ width: 1024, height: 720 });
  await expect(scene).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("keeps the default, Earth, and ISS visual states deterministic", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const sceneRegion = page.getByRole("region", { name: "Space map" });
  await expect(sceneRegion).toHaveAttribute("aria-busy", "false");
  await page.getByRole("button", { name: "Pause" }).click();
  expect(await captureRegion(page, sceneRegion)).toMatchSnapshot(
    "orbit-atlas-default.png",
    { maxDiffPixelRatio: 0.08 },
  );

  await page
    .getByRole("complementary", { name: "Object catalog" })
    .getByRole("button", { name: "Earth, Planet", exact: true })
    .click();
  await expect(sceneRegion).toHaveAttribute("aria-busy", "false");
  expect(await captureRegion(page, sceneRegion)).toMatchSnapshot(
    "orbit-atlas-earth.png",
    { maxDiffPixelRatio: 0.08 },
  );

  await page
    .getByRole("button", {
      name: "International Space Station, Satellite",
      exact: true,
    })
    .click();
  await expect(sceneRegion).toHaveAttribute("aria-busy", "false");
  expect(await captureRegion(page, sceneRegion)).toMatchSnapshot(
    "orbit-atlas-iss.png",
    { maxDiffPixelRatio: 0.08 },
  );
});
