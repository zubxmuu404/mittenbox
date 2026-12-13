from math import isclose
from os import environ
from pathlib import Path
import re
from playwright.sync_api import expect, sync_playwright

def size(object):
    return object.evaluate("(node) => [parseFloat(node.style.width),parseFloat(node.style.height)]")

def drag(page, element, dx, dy):
    box = element.bounding_box()
    x, y = box["x"] + box["width"]/2, box["y"] + box["height"]/2
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+dx,y+dy,steps=8)
    page.mouse.up()

def enter_editor(page):
    page.goto("http://127.0.0.1:4173/")
    page.locator(".hero .primary").click()
    for field, value in zip(page.locator("form input").all(), ["The scrapbook", "Receiver", "Writer"]):
        field.fill(value)
    page.locator("form .primary").click()
    page.get_by_role("button",name="Next: Boxes").click()
    expect(page.get_by_role("heading",name="The scrapbook")).to_have_count(0)
    expect(page.get_by_text("Calendar details",exact=True)).to_be_visible()
    page.get_by_role("button",name="Text",exact=True).click()
    page.get_by_role("textbox",name="Message").fill("A note for you")
    page.get_by_role("button",name="Add to box").click()
    return page.locator('.builder-preview [data-object-kind="text"]')

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=environ.get("CHROMIUM_EXECUTABLE"))
    page = browser.new_page(viewport={"width":1180,"height":820})
    object = enter_editor(page)
    expect(object.locator(".object-handle")).to_have_count(9)
    original=size(object)
    right=object.get_by_role("button",name="Resize right",exact=True)
    drag(page,right,32,0)
    widened=size(object)
    assert widened[0]>original[0] and isclose(widened[1],original[1])
    bottom=object.get_by_role("button",name="Resize bottom",exact=True)
    drag(page,bottom,0,48)
    assert size(object)[1]>widened[1]
    rotate=object.get_by_role("button",name="Rotate element")
    drag(page,rotate,45,20)
    expect(object).not_to_have_attribute("style",re.compile(r"rotate\(0deg\)"))
    transform=object.evaluate("(node) => node.style.transform")
    rotate.press("ArrowRight")
    assert object.evaluate("(node) => node.style.transform") != transform
    page.locator(".canvas-actions").get_by_role("button",name="Undo").click()
    assert object.evaluate("(node) => node.style.transform") == transform
    page.get_by_role("button",name="Preview box").click()
    expect(page.get_by_role("dialog").locator(".object-handle")).to_have_count(0)
    page.get_by_role("button",name="Close preview").click()

    Path("responsive-screenshots").mkdir(exist_ok=True)
    page.screenshot(path="responsive-screenshots/ipad-editor-handles.png")
    page.get_by_role("button",name="Photo",exact=True).click()
    gallery=page.locator(".photo-frame-options")
    expect(gallery.locator("button")).to_have_count(22)
    gallery.locator("button").first.click()
    expect(page.get_by_text("Colors and pattern",exact=True)).to_be_visible()
    expect(page.get_by_text("Pattern adjustments",exact=True)).not_to_be_visible()
    page.get_by_text("Colors and pattern",exact=True).click()
    expect(page.get_by_text("Pattern adjustments",exact=True)).to_be_visible()
    expect(page.get_by_role("combobox",name="Placement",exact=True)).not_to_be_visible()
    page.get_by_text("Pattern adjustments",exact=True).click()
    expect(page.get_by_role("combobox",name="Placement",exact=True)).to_be_visible()

    touch = browser.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True)
    page=touch.new_page()
    object=enter_editor(page)
    right=object.get_by_role("button",name="Resize right",exact=True)
    right.scroll_into_view_if_needed()
    box=right.bounding_box()
    x,y=box["x"]+box["width"]/2,box["y"]+box["height"]/2
    cdp=touch.new_cdp_session(page)
    width=size(object)[0]
    for event,points in [("touchStart",[{"x":x,"y":y}]),("touchMove",[{"x":x+35,"y":y}]),("touchEnd",[])]:
        cdp.send("Input.dispatchTouchEvent",{"type":event,"touchPoints":points})
    assert size(object)[0]>width
    page.screenshot(path="responsive-screenshots/phone-editor-handles.png")
