import re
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
        expect(page.locator(".cozy-shell")).to_have_css("background-color","rgb(225, 235, 223)")
        page.get_by_label("Website theme").select_option("valentine")
        expect(page.locator(".cozy-shell")).to_have_css("background-color","rgb(255, 243, 246)")
        page.emulate_media(reduced_motion="no-preference")
        particles=page.locator(".cozy-ambient span:visible")
        expect(particles).to_have_count(20 if width==390 else 24)
        coords=particles.evaluate_all("(nodes)=>nodes.map(node=>parseFloat(node.style.left))")
        assert min(coords)<20 and max(coords)>80
        for theme in ["birthday","everyday","midnight","spring","christmas"]:
            page.get_by_label("Website theme").select_option(theme)
            expect(particles.first).to_have_css("animation-name",re.compile("cozy-fall"))
        assert {"●","❄"} == set(particles.all_text_contents())
        page.emulate_media(reduced_motion="reduce")
        expect(page.locator(".cozy-ambient")).to_have_count(0)
        page.get_by_text("Atmosphere",exact=True).click()
        page.get_by_text("Gift templates and inspiration",exact=True).click()
        page.get_by_role("button",name="Birthday",exact=True).click()
        expect(page.get_by_role("img",name="Template sample Birthday")).to_be_visible()
        page.screenshot(path=str(out/f"home-{width}.png"),full_page=True)
        page.get_by_role("button",name="Start with this template").click()
        for field,value in zip(page.locator("form input").all(),["Paper Wishes","Friend","Sender"]):
            field.fill(value)
        page.locator("form .primary").click()
        expect(page.get_by_text("Box sizes and shapes",exact=True)).to_have_count(0)
        expect(page.get_by_label("Box arrangement")).to_be_visible()
        page.get_by_label("Message below the boxes").fill("A little note")
        expect(page.locator(".builder-cell").first).to_have_css("--box-color","#BC8D83")
        page.get_by_role("button",name="Next: Boxes").click()
        expect(page.locator(".cozy-ambient")).to_have_count(0)
        page.get_by_role("button",name="Next: Publishing").click()
        page.get_by_text("Gift opening options",exact=True).click()
        expect(page.get_by_label("Opening animation")).to_have_count(0)
        page.get_by_role("button",name="Preview as recipient").click()
        expect(page.get_by_role("button",name="Open letter")).to_be_visible()
        page.screenshot(path=str(out/f"recipient-{width}.png"))
        page.get_by_role("button",name="Skip animation").click()
        expect(page.locator(".recipient-draft-preview .recipient-calendar")).to_be_visible()
        expect(page.locator(".recipient-gift-label")).to_have_css("border-top-style","none")
        expect(page.locator(".recipient-message")).to_have_css("border-top-style","none")
        expect(page.locator(".recipient-message")).to_have_text("A little note")
        page.screenshot(path=str(out/f"recipient-unframed-{width}.png"))
        assert not errors,errors
