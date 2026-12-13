from os import environ
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

BASE = environ.get("TEST_URL", "http://127.0.0.1:4173")
OUT = Path("bead-screenshots")
OUT.mkdir(exist_ok=True)


def ready(canvas, material):
    expect(canvas).to_have_attribute("data-bead-material", material)
    expect(canvas).to_have_attribute("data-bead-status", "ready", timeout=20000)
    return canvas.evaluate("(canvas) => canvas.toDataURL()")


def open_editor(page):
    page.goto(BASE)
    page.locator(".hero .primary").click()
    for field in page.locator("form input").all()[:3]:
        field.fill("Photographic bead regression")
    page.locator("form .primary").click()
    page.get_by_role("button", name="Next: Boxes").click()


def check_motif(page, width):
    page.get_by_role("button", name="Motifs", exact=True).click()
    lib = page.locator(".active-library")
    canvas = lib.locator("canvas")
    crystal = ready(canvas, "acrylic")
    original_button = lib.get_by_role("button", name="Original Pixels")
    original_button.click()
    original = ready(canvas, "acrylic")
    canvas.screenshot(path=str(OUT / f"{width}-motif-crystal.png"))
    assert original != crystal
    assert canvas.evaluate("""async (canvas) => {
        const {positions} = await import('/src/motif-engine.mjs');
        const source = new Image();
        source.src = '/assets/stickers/acrylic-07.png';
        await source.decode();
        const reference = document.createElement('canvas');
        reference.width = reference.height = 720;
        const ctx = reference.getContext('2d');
        const diameter = .045 * 720;
        const height = diameter * source.height / source.width;
        for (const [x, y] of positions('Bow 1', .045, .004)) {
            ctx.drawImage(source, x * 720 - diameter / 2, y * 720 - height / 2, diameter, height);
        }
        return canvas.toDataURL() === reference.toDataURL();
    }""")
    selector = lib.get_by_role("combobox", name="Material")
    selector.select_option("pearls")
    pearl = ready(canvas, "pearls")
    assert pearl != crystal and pearl != original
    expect(original_button).to_have_attribute("aria-pressed", "false")
    lib.get_by_role("slider", name="Tint strength").fill("48")
    pearl_tinted = ready(canvas, "pearls")
    assert pearl != pearl_tinted
    selector.select_option("acrylic")
    assert ready(canvas, "acrylic") == original
    selector.select_option("pearls")
    assert ready(canvas, "pearls") == pearl_tinted
    motif_selector = lib.get_by_role("combobox", name="Motif")
    expect(motif_selector.locator("option")).to_have_count(21)
    motif_selector.select_option("Heart")
    expect(selector.locator("option")).to_have_count(1)
    motif_selector.select_option("Bow 1")
    selector.select_option("pearls")
    assert ready(canvas, "pearls") == pearl_tinted
    lib.screenshot(path=str(OUT / f"{width}-motif-library.png"))
    lib.get_by_role("button", name="Add motif").click()
    obj = page.locator('.builder-preview [data-object-kind="motif"]')
    assert ready(obj.locator("canvas"), "pearls") == pearl_tinted
    inspector = page.locator(".object-opacity")
    inspector.locator("summary").click()
    inspector.locator("input[type=range]").fill("50")
    expect(obj.locator("[data-object-content]")).to_have_css("opacity", "0.5")
    page.locator(".builder-preview").screenshot(path=str(OUT / f"{width}-motif-editor.png"))
    page.get_by_role("button", name="Preview box").click()
    dialog = page.locator("dialog")
    recipient = dialog.locator('[data-object-kind="motif"]')
    assert ready(recipient.locator("canvas"), "pearls") == pearl_tinted
    expect(recipient.locator("[data-object-content]")).to_have_css("opacity", "0.5")
    dialog.screenshot(path=str(OUT / f"{width}-motif-recipient.png"))
    page.get_by_role("button", name="Close preview").click()
    page.get_by_role("combobox", name="Material").select_option("acrylic")
    assert ready(obj.locator("canvas"), "acrylic") == original
    page.locator(".canvas-actions button").last.click()
    expect(obj).to_have_count(0)


def check_lettering(page, width):
    page.get_by_role("button", name="Lettering", exact=True).click()
    lib = page.locator(".active-library")
    canvas = lib.locator("canvas")
    ready(canvas, "acrylic")
    field = lib.get_by_role("textbox", name="Lettering text")
    field.fill("้")
    expect(lib.get_by_role("button", name="Add lettering")).to_be_disabled()
    field.fill("กุ้ง Hi")
    expect(canvas).to_have_attribute("aria-label", "กุ้ง Hi")
    crystal = ready(canvas, "acrylic")
    canvas.screenshot(path=str(OUT / f"{width}-lettering-crystal.png"))
    selector = lib.get_by_role("combobox", name="Material")
    selector.select_option("Pearl")
    pearl = ready(canvas, "pearls")
    assert pearl != crystal
    lib.get_by_role("button", name="Original Pixels").click()
    original = ready(canvas, "pearls")
    assert original != pearl
    selector.select_option("Crystal")
    assert ready(canvas, "acrylic") == crystal
    selector.select_option("Pearl")
    assert ready(canvas, "pearls") == original
    canvas.screenshot(path=str(OUT / f"{width}-lettering-library.png"))
    lib.get_by_role("button", name="Add lettering").click()
    obj = page.locator('.builder-preview [data-object-kind="lettering"]')
    assert ready(obj.locator("canvas"), "pearls") == original
    inspector = page.locator(".object-opacity")
    inspector.locator("summary").click()
    inspector.locator("input[type=range]").fill("70")
    expect(obj.locator("[data-object-content]")).to_have_css("opacity", "0.7")
    rotate = obj.get_by_role("button",name="Rotate element")
    rotate.press("Shift+ArrowRight")
    for _ in range(5):
        rotate.press("ArrowRight")
    assert "15deg" in obj.evaluate("(e) => e.style.transform")
    page.locator(".builder-preview").screenshot(path=str(OUT / f"{width}-lettering-editor.png"))
    page.get_by_role("button", name="Preview box").click()
    dialog = page.locator("dialog")
    recipient = dialog.locator('[data-object-kind="lettering"]')
    assert ready(recipient.locator("canvas"), "pearls") == original
    expect(recipient.locator("[data-object-content]")).to_have_css("opacity", "0.7")
    assert "15deg" in recipient.evaluate("(e) => e.style.transform")
    dialog.screenshot(path=str(OUT / f"{width}-lettering-recipient.png"))
    page.get_by_role("button", name="Close preview").click()
    page.get_by_role("textbox", name="Lettering text").fill("Happy")
    expect(obj.locator("canvas")).to_have_attribute("aria-label", "Happy")
    assert ready(obj.locator("canvas"), "pearls") != original


def check_worker(browser):
    page = browser.new_page()
    page.goto(BASE.rstrip("/") + "/tests/browser-lettering.html")
    expect(page.locator("#result")).to_have_text("PASS", timeout=30000)
    page.close()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=environ.get("CHROMIUM_EXECUTABLE"))
    check_worker(browser)
    for width, height in [(390, 844), (1440, 900)]:
        page = browser.new_page(viewport={"width": width, "height": height})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        open_editor(page)
        check_motif(page, width)
        check_lettering(page, width)
        assert not errors, errors
        page.close()
    browser.close()
