import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(channel="chrome")
    page = b.new_page()
    page.set_default_timeout(30000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda e:print(e.text[:160]) if e.type=="error" else None)
    page.goto(os.getenv("LAB_URL","http://127.0.0.1:8765"))
    page.wait_for_timeout(1500)
    print(page.locator('body').inner_text()[:300],errors,flush=True)
    for w in [1440,1120,768,390]:
        page.set_viewport_size({"width":w,"height":960})
        for i in range(9):
            if w<=820:
                page.locator("header button").first.click()
            page.locator("nav button").nth(i).click()
            if w<=820:
                page.locator("header button").first.click()
            if i in (3,6):
                page.locator('#ols table').wait_for()
            if i==5:
                page.locator('.padded .primary').click()
                page.locator('#prediction table').wait_for()
            page.wait_for_timeout(140)
            if w==1440 and i in (0,4,6):
                page.screenshot(path=f'docs/view{i}.png')
            if page.evaluate('document.documentElement.scrollWidth')>w:
                errors.append((w,i,'overflow'))
        print(w,errors,flush=True)
    assert not errors
    b.close()
