import os
from playwright.sync_api import sync_playwright
import csv
import io

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome")
    page=browser.new_page(viewport={"width":1440,"height":950})
    page.set_default_timeout(30000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(os.getenv("LAB_URL","http://127.0.0.1:8765"))
    def click(name):
        page.get_by_role('button',name=name,exact=True).first.click()
    click('Filters')
    click('Add range')
    page.locator('dialog input[type=number]').first.fill('28')
    page.locator('dialog input[type=number]').last.fill('28')
    click('Apply')
    click('Export')
    with page.expect_download() as download:
        click('CSV · Data Explorer')
    data=download.value.path().read_bytes()
    rows=list(csv.reader(io.StringIO(data.decode('utf-8-sig'))))
    assert len(rows)>100 and all(float(r[7])==28 for r in rows[1:])
    page.keyboard.press('Escape')
    click('Expand and export')
    for fmt in ('SVG','PNG'):
        with page.expect_download() as dl:
            click(fmt)
        assert dl.value.path().stat().st_size>1000
        page.wait_for_timeout(400)
    page.keyboard.press('Escape')
    click('Data Explorer')
    click('Import')
    page.locator('input[type=file]').set_input_files({'name':'subset.csv','mimeType':'text/csv','buffer':data})
    page.locator('.source span').get_by_text('Local').wait_for()
    click('Save')
    page.locator('#title').fill('28d')
    page.locator('dialog button.primary').click()
    page.reload()
    click('Saved work')
    page.locator('dialog').get_by_text('28d',exact=True).click()
    assert page.locator('.source span').inner_text().lower()=='local'
    click('English / Português')
    click('Relatórios')
    assert len(page.pdf(landscape=True))>10000
    print('CSV, PNG, SVG, import, saved view, PT, PDF OK',len(rows)-1,errors)
    assert not errors
    browser.close()
