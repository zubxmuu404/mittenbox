from math import isclose
from os import environ
from pathlib import Path
import re
import struct
import zlib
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
    details=page.locator(".style-grid .compact-identity")
    expect(details.locator("p")).not_to_be_visible()
    details.locator("summary").click()
    expect(details.locator("p")).to_contain_text("Receiver")
    details.locator("summary").click()
    if page.viewport_size["width"] >= 900:
        overview=page.locator(".style-overview")
        assert overview.bounding_box()["width"] < page.locator(".style-grid").bounding_box()["width"] * .68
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
    assert page.locator(".editable-paper").bounding_box()["height"] <= 615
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
    expect(rotate).not_to_have_class(re.compile("rotate-inside"))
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

    # Use a flat red photo to detect even a small leak outside the opening.
    def chunk(tag,data):
        return struct.pack(">I",len(data))+tag+data+struct.pack(">I",zlib.crc32(tag+data))
    png=(b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",1,1,8,2,0,0,0))
         +chunk(b"IDAT",zlib.compress(bytes([0,255,0,0])))+chunk(b"IEND",b""))
    for name,x,y,w,h in [("Circle Frame",138,168,445,445),("Oval Frame",192,108,337,565)]:
        if not gallery.is_visible():
            page.get_by_text("Choose frame",exact=True).click()
        gallery.get_by_role("button",name=name).click()
        page.get_by_label("Photo 1",exact=True).set_input_files(
            {"name":"fixture.png","mimeType":"image/png","buffer":png})
        if name=="Circle Frame":
            page.get_by_role("button",name="Add to box").click()
        args=[x,y,w,h]
        pixel_test="""([name,x,y,w,h,scope])=>{
            const ctx=document.querySelector(scope+' canvas[aria-label="'+name+'"]')?.getContext('2d');
            if(!ctx)return false;
            const center=ctx.getImageData(x+Math.floor(w/2),y+Math.floor(h/2),1,1).data;
            if(center[0]!==255||center[1]!==0||center[2]!==0||center[3]!==255)return false;
            return [[x+2,y+2],[x+w-3,y+2],[x+2,y+h-3],[x+w-3,y+h-3]]
                .every(([px,py])=>ctx.getImageData(px,py,1,1).data[3]===0);
        }"""
        page.wait_for_function(pixel_test,arg=[name,*args,".builder-preview"])
        page.get_by_role("button",name="Preview box").click()
        page.wait_for_function(pixel_test,arg=[name,*args,"dialog"])
        if name=="Oval Frame":
            page.get_by_role("dialog").screenshot(path="responsive-screenshots/oval-crop.png")
        page.get_by_role("button",name="Close preview").click()

    page.get_by_role("button",name="Music",exact=True).click()
    page.get_by_label("Song title").fill("A quieter player")
    page.get_by_label("URL").fill("https://music.apple.com/th/album/test/123?i=456")
    page.get_by_role("button",name="Add to box").click()
    page.route("https://embed.music.apple.com/**",lambda route: route.fulfill(body="Player fixture"))
    page.get_by_role("button",name="Preview box").click()
    page.get_by_role("button",name="Listen",exact=True).click()
    player=page.locator(".music-player-apple")
    expect(player.locator("iframe")).to_have_css("height","178px")
    expect(player.get_by_role("link",name="Open in Apple Music")).to_be_visible()
    player.get_by_role("button",name="Close player").click()

    page.get_by_role("button",name="Close preview").click()
    page.locator(".box-navigation").get_by_role("button",name="Next",exact=True).click()
    page.get_by_text("Card layouts",exact=True).click()
    page.get_by_role("button",name="Photo and note").click()
    expect(page.locator(".builder-preview [data-object-kind=photo]")).to_have_count(1)
    expect(page.locator(".builder-preview [data-object-kind=text]")).to_have_count(1)
    page.get_by_role("button",name="Stickers",exact=True).click()
    page.get_by_text("My photo stickers",exact=True).click()
    page.get_by_label("Crop to a circle").check()
    page.get_by_label("Upload sticker image").set_input_files({"name":"fixture.png","mimeType":"image/png","buffer":png})
    page.get_by_role("button",name="Add my sticker 1").click()
    expect(page.locator(".builder-preview [data-object-kind=photo] img")).to_be_visible()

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
