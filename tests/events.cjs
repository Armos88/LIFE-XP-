const { chromium } = require("playwright-core"),
  assert = require("assert"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({ channel: "msedge" });
  try {
    const p = await b.newPage({
      locale: "en-US",
      viewport: { width: 360, height: 800 },
    });
    p.setDefaultTimeout(3000);
    p.on("dialog", (d) => d.accept());
    p.on("pageerror", (e) => console.log(e.message));
    await p.route("**/*", (r) => {
      let u = new URL(r.request().url()),
        path = require("path").join(__dirname, "..", u.pathname.slice(1));
      return u.host === "localhost" && fs.existsSync(path)
        ? r.fulfill({ path })
        : r.abort();
    });
    await p.goto("http://localhost/index.html");
    const click = (s) =>
        p
          .locator(s)
          .first()
          .evaluate((x) => x.click()),
      tab = (t) => click('[data-tab="' + t + '"]');
    await tab("missions");
    assert(await p.isVisible("#eventMissionList"));
    await tab("dashboard");
    await p.locator("#campaignTemplate").evaluate((x) => {
      x.value = "travel";
      x.dispatchEvent(new Event("change"));
    });
    assert.equal(await p.locator("#campaignStepList input").count(), 22);
    await p.click("#dashNew");
    await p.fill("#eventTitle", "Trip to Mexico");
    await p.press("#eventTitle", "Tab");
    await p.fill("#eventDate", "2030-04-10");
    await p.fill("#backDate", "2030-04-18");
    const root = "#eventObjectiveEditor ";
    assert.equal(await p.locator(root + ".objective-edit-row").count(), 22);
    await click(root + 'button:has-text("Remove")');
    await click(root + 'button:has-text("Add another")');
    await p
      .locator(root + "input[type=text]")
      .last()
      .fill("Extras");
    await p
      .locator(root + '[aria-label="Move objective up"]')
      .last()
      .click();
    const width = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await width();
    await p.click("#dashEventForm button[type=submit]");
    const card = '#dashEvents article:has-text("Mexico") ';
    await width();
    assert.match(
      await p
        .locator(card + '.event-step:has-text("Review travel")')
        .innerText(),
      /Apr 19.*Apr 25/,
    );
    const pack = p
      .locator(card + "details")
      .filter({ hasText: "Packing list" })
      .first();
    await pack.locator("summary").click();
    await pack.locator("input").first().fill("Socks");
    await pack.getByText("Add item").click();
    await pack.getByText("Socks").waitFor();
    await click(card + ".event-step button");
    await p.click(card + ".objective-edit-details summary");
    await p
      .locator(card + ".objective-edit-row input[type=text]:enabled")
      .first()
      .fill("Edited");
    await click(card + 'button:has-text("Save objectives")');
    await p.reload();
    const read = () =>
      p.evaluate(() => [
        LXP.state.xp,
        LXP.state.tasks.find((t) => t.name.includes("Mexico"))?.eventPlan,
      ]);
    let [xp, plan] = await read();
    assert.equal(plan.lists["Packing list"][0].name, "Socks");
    assert(
      xp > 0 &&
        plan.steps[0].done &&
        plan.steps[1].name === "Edited" &&
        plan.steps[20].name === "Extras",
    );
    const download = p.waitForEvent("download");
    await click("#export");
    let path = await (await download).path();
    await click(card + 'button:has-text("Remove event")');
    assert(!(await read())[1]);
    await Promise.all([
      p.waitForEvent("load"),
      p.setInputFiles("#import", path),
    ]);
    assert.deepStrictEqual(await read(), [xp, plan]);
    console.log("PASS");
  } finally {
    await b.close();
  }
})();
