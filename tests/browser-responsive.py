from pathlib import Path
from os import environ
from playwright.sync_api import sync_playwright, expect
import os
out=Path("responsive-screenshots")
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=environ.get("CHROMIUM_EXECUTABLE"))
    for w,h in [(390,844),(768,1024),(1024,768),(1440,900)]:
        page=browser.new_page(viewport={"width":w,"height":h})
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(os.environ.get("TEST_URL","http://127.0.0.1:4173/"))
        page.locator(".hero .primary").click()
        for i in range(3): page.locator("form input").nth(i).fill("Responsive test")
        page.screenshot(path=str(out/f"{w}-setup.png"),full_page=True)
        page.locator("form .primary").click()
        expect(page.locator(".style-grid")).to_be_visible()
        controls=page.locator(".builder-controls").bounding_box()
        preview=page.locator(".style-overview").bounding_box()
        if w>=900 and w>h: assert preview["x"]>controls["x"]
        else: assert preview["y"]<controls["y"]
        page.screenshot(path=str(out/f"{w}-style.png"),full_page=True)
        page.get_by_role("button",name="Next: Boxes").click()
        expect(page.locator(".canvas-actions svg").first).to_be_visible()
        canvas=page.locator(".builder-preview").bounding_box()
        tools=page.locator(".builder-controls").bounding_box()
        overview=page.locator(".calendar-overview").bounding_box()
        if w>=900 and w>h: assert canvas["x"]>tools["x"]
        else: assert canvas["y"]<tools["y"]<overview["y"]
        expect(page.locator(".box-navigation")).to_be_visible()
        assert page.locator(".canvas-actions button").count()==6
        assert not page.locator(".calendar-overview details").evaluate("(e)=>e.open")
        page.get_by_role("button",name="Stickers",exact=True).click()
        expect(page.get_by_role("button",name="acrylic-01")).to_be_visible()
        if w >= 900 and w > h:
            right = page.locator(".builder-preview")
            expect(right).to_have_css("position","sticky")
            bar = right.locator(".preview-toolbar")
            expect(bar).to_have_css("position","sticky")
            a, b = page.evaluate("""() => {
                const panel = document.querySelector('.builder-preview');
                const measure = () => panel.getBoundingClientRect().top;
                const top = panel.getBoundingClientRect().top + window.scrollY;
                window.scrollTo(0,top + 30);
                const first = measure();
                window.scrollTo(0,top + 130);
                return [first,measure()];
            }""")
            assert abs(a - b) < 2 and abs(a - 12) < 2, (a,b)

        add=page.get_by_role("button",name="Add sticker",exact=True)
        expect(add).to_have_css("background-color","rgb(52, 92, 72)")
        assert add.bounding_box()["height"] >= 48
        page.locator(".active-library").first.evaluate("el=>el.scrollIntoView()")
        expect(add).to_be_in_viewport(ratio=0.95)
        page.screenshot(path=str(out/f"{w}-add.png"))
        page.get_by_role("button",name="Add sticker").click()
        expect(page.locator(".active-library")).to_have_count(0)
        page.locator(".object-opacity summary").click()
        opacity=page.locator(".object-opacity input[type=range]")
        expect(opacity).to_have_value("100")
        opacity.fill("50")
        expect(opacity).to_have_value("50")
        expect(page.locator('.builder-preview [data-object-kind="sticker"] [data-object-content]')).to_have_css("opacity","0.5")
        page.get_by_role("button",name="Preview box").click()
        expect(page.locator('dialog [data-object-kind="sticker"] [data-object-content]')).to_have_css("opacity","0.5")
        page.get_by_role("button",name="Close preview").click()
        opacity.fill("100")
        expect(page.locator('.builder-preview [data-object-kind="sticker"] [data-object-content]')).to_have_css("opacity","1")
        assert page.locator(".canvas-actions button").count()==6
        page.get_by_role("button",name="Preview box").click()
        expect(page.locator("dialog")).to_be_visible()
        page.screenshot(path=str(out/f"{w}-preview.png"))
        page.get_by_role("button",name="Close preview").click()
        page.screenshot(path=str(out/f"{w}-editor.png"),full_page=True)
        for kind,tool in [("text","Text"),("photo","Photo"),("drawing","Drawing"),("link","Link"),("music","Music"),("video","Video"),("motif","Motifs"),("lettering","Lettering")]:
            page.get_by_role("button",name=tool,exact=True).click()
            if kind in ("motif","lettering"):
                page.get_by_role("button",name="Add "+kind,exact=True).click()
            else:
                page.get_by_role("button",name="Add to box",exact=True).click()
            obj=page.locator('.builder-preview [data-object-kind="'+kind+'"]').last
            expect(obj).to_be_visible()
            page.locator(".object-opacity summary").click()
            opacity=page.locator(".object-opacity input[type=range]")
            opacity.fill("50")
            expect(obj.locator("[data-object-content]")).to_have_css("opacity","0.5")
            page.get_by_role("button",name="Preview box").click()
            expect(page.locator('dialog [data-object-kind="'+kind+'"] [data-object-content]').last).to_have_css("opacity","0.5")
            page.get_by_role("button",name="Close preview").click()
            opacity.fill("100")
            if kind=="photo":
                before=obj.evaluate("(e)=>e.style.transform")
                page.get_by_text("Photo inside frame",exact=True).click()
                page.get_by_role("button",name="Rotate photo",exact=True).click()
                assert obj.evaluate("(e)=>e.style.transform")==before
            page.locator(".canvas-actions button").last.click()
        assert not errors,errors
        page.close()
    browser.close()
