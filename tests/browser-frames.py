from playwright.sync_api import sync_playwright
import shutil
from os import environ
from pathlib import Path
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=environ.get('CHROMIUM_EXECUTABLE') or shutil.which('google-chrome') or shutil.which('chromium'))
    page=browser.new_page(viewport={"width":1440,"height":1100})
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto("http://127.0.0.1:5173/")
    page.locator(".hero button.primary").click()
    for field in page.locator("form input").all(): field.fill("Integration test")
    page.locator("form button.primary").click()
    page.get_by_role("button",name="Next: Boxes").click()
    page.get_by_role("button",name="Photo",exact=True).click()
    frames=page.locator(".photo-frame-options button")
    assert frames.count()>=22, frames.count()
    Path("browser-screenshots").mkdir(exist_ok=True)
    page.screenshot(path="browser-screenshots/frame-library.png",full_page=True)
    for i in range(22):
        choose=page.get_by_text("Choose frame",exact=True)
        if not frames.nth(i).is_visible(): choose.click()
        frames.nth(i).click()
        assert page.get_by_text("Colors and pattern",exact=True).is_visible()
    page.get_by_text("Paper",exact=True).click()
    color=page.get_by_role("textbox",name="Paper color HEX",exact=True)
    color.fill("#123456")
    color.press("Enter")
    page.get_by_role("button",name="Preview box",exact=True).click()
    assert page.locator("dialog").is_visible()
    page.screenshot(path="browser-screenshots/paper-preview.png",full_page=True)
    assert not errors,errors
    browser.close()
