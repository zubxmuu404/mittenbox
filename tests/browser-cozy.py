from os import environ
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base=environ.get("TEST_URL","http://127.0.0.1:4173/")
out=Path("responsive-screenshots/cozy")
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as runner:
    browser=runner.chromium.launch(executable_path=environ.get("CHROMIUM_EXECUTABLE"))
    for width,height in [(390,844),(1440,900)]:
        page=browser.new_page(viewport={"width":width,"height":height},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda error: errors.append(str(error)))
        page.goto(base)
        expect(page.locator('meta[name="robots"]')).to_have_attribute("content","noindex, nofollow")
        assert page.locator("audio").get_attribute("src") is None
        expect(page.locator(".cozy-ambient")).to_have_count(0)
        page.get_by_text("Atmosphere",exact=True).click()
        page.get_by_label("Website theme").select_option("christmas")
        expect(page.locator(".cozy-shell")).to_have_attribute("data-theme","christmas")
        page.get_by_text("Atmosphere",exact=True).click()
        page.get_by_text("Gift templates and inspiration",exact=True).click()
        page.get_by_role("button",name="Birthday",exact=True).click()
        expect(page.get_by_role("img",name="Template sample Birthday")).to_be_visible()
        page.screenshot(path=str(out/f"home-{width}.png"),full_page=True)
        page.get_by_role("button",name="Start with this template").click()
        for field,value in zip(page.locator("form input").all(),["Paper Wishes","Friend","Sender"]):
            field.fill(value)
        page.locator("form .primary").click()
        expect(page.locator(".builder-cell").first).to_have_css("--box-color","#BC8D83")
        page.get_by_role("button",name="Next: Boxes").click()
        expect(page.locator(".cozy-ambient")).to_have_count(0)
        page.get_by_role("button",name="Next: Publishing").click()
        page.get_by_text("Gift opening options",exact=True).click()
        page.get_by_label("Opening animation").select_option("ribbon")
        page.get_by_role("button",name="Preview as recipient").click()
        expect(page.get_by_role("button",name="Open gift")).to_be_visible()
        page.screenshot(path=str(out/f"recipient-{width}.png"))
        page.get_by_role("button",name="Skip animation").click()
        expect(page.locator(".recipient-draft-preview .recipient-calendar")).to_be_visible()
        assert not errors,errors
