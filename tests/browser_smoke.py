"""Optional browser smoke checks against a locally served production export.
Install playwright separately (python -m pip install playwright; python -m playwright install chromium).
Set FINCALC_URL if using a different port, FINCALC_BROWSER=chromium/firefox/webkit,
CHROMIUM_CHANNEL=msedge for installed Edge, or CHROMIUM_PATH for system Chromium.
"""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("FINCALC_URL", "http://localhost:3000").rstrip("/")
with sync_playwright() as p:
    engine = os.environ.get("FINCALC_BROWSER", "chromium")
    if engine not in ("chromium", "firefox", "webkit"):
        raise ValueError("FINCALC_BROWSER must be chromium, firefox, or webkit")
    options = {"headless": True}
    if engine == "chromium" and os.environ.get("CHROMIUM_CHANNEL"):
        options["channel"] = os.environ["CHROMIUM_CHANNEL"]
    if engine == "chromium" and os.environ.get("CHROMIUM_PATH"):
        options["executable_path"] = os.environ["CHROMIUM_PATH"]
        options["args"] = ["--no-sandbox"]
    browser = getattr(p, engine).launch(**options)
    page = browser.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True, color_scheme="light")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE + "/")
    page.keyboard.press("Tab")
    expect(page.get_by_role("link", name="Skip to content")).to_be_focused()
    page.keyboard.press("Enter")
    page.get_by_role("button", name="Switch to dark theme").click()
    expect(page.locator("html")).to_have_attribute("data-theme", "dark")
    page.get_by_role("button", name="Switch to light theme").click()
    expect(page.locator("html")).to_have_attribute("data-theme", "light")
    search = page.get_by_role("textbox", name="Search calculators")
    search.fill("Google AdSense")
    expect(page.locator(".result-count")).to_contain_text("1 matching")
    page.locator("#directory").get_by_role("link", name="Google AdSense Revenue Calculator").click()
    page.wait_for_url("**/calculators/google-adsense-revenue/**")
    page.get_by_role("button",name="Save calculator").click()
    expect(page.get_by_role("button",name="Saved",exact=True)).to_have_attribute("aria-pressed","true")
    page.locator("#views").fill("200000")
    page.locator("#rpm").fill("50")
    expect(page.locator(".main-result strong")).to_contain_text("10,000")
    page.locator("#views").fill("-1")
    expect(page.get_by_role("alert")).to_be_visible()
    page.get_by_role("button",name="Reset").click()
    expect(page.locator(".main-result strong")).to_contain_text("5,000")
    with page.expect_download() as event:
        page.get_by_role("button", name="CSV", exact=True).click()
    with TemporaryDirectory() as tmp:
        path = Path(tmp) / "results.csv"
        event.value.save_as(path)
        assert "Estimated monthly revenue" in path.read_text(encoding="utf-8-sig")
    page.goto(BASE + "/")
    expect(page.locator(".local-collection").get_by_role("link",name="Google AdSense Revenue Calculator").first).to_be_visible()
    page.get_by_role("button",name="Clear saved lists").click()
    expect(page.locator(".local-collection")).to_have_count(0)
    page.goto(BASE + "/calculators/financial-number-to-words-converter/")
    page.locator("#amount").fill("12345678.91")
    expect(page.locator(".main-result strong")).to_have_text("one crore twenty three lakh forty five thousand six hundred seventy eight rupees and ninety one paise only")
    with page.expect_download() as event:
        page.get_by_role("button", name="CSV", exact=True).click()
    with TemporaryDirectory() as tmp:
        path = Path(tmp) / "words.csv"
        event.value.save_as(path)
        assert "one crore twenty three lakh" in path.read_text(encoding="utf-8-sig")
    page.goto(BASE + "/calculators/ratio/")
    page.locator("#a").fill("18")
    page.locator("#b").fill("24")
    expect(page.locator(".main-result strong")).to_have_text("3:4")
    page.goto(BASE + "/calculators/currency-converter/")
    page.locator("#amount").fill("850")
    page.locator("#rate").fill("85")
    page.locator("#reverse").fill("1")
    expect(page.locator(".main-result strong")).to_have_text("10 foreign units")
    page.goto(BASE + "/calculators/insurance-deductible/")
    page.locator("#limit").fill("0")
    expect(page.locator(".main-result strong")).to_contain_text("1,00,000")
    page.get_by_role("button",name="View chart data").click()
    expect(page.locator(".chart-block table")).to_be_visible()
    page.set_viewport_size({"width": 390, "height": 844})
    for path in ["/", "/category/insurance/", "/calculators/child-education-planning/", "/calculators/gold-jewellery-cost/", "/calculators/financial-number-to-words-converter/", "/calculators/forex-pip-value/"]:
        page.goto(BASE + path)
        expect(page.locator("h1")).to_be_visible()
        viewport = page.evaluate("({width:document.documentElement.clientWidth, scroll:document.documentElement.scrollWidth})")
        assert viewport["scroll"] <= viewport["width"] + 2, (path, viewport)
    assert not errors, errors
    browser.close()
print(f"{engine} browser smoke checks passed: search/navigation, calculation, validation, reset, CSV, text results, chart data, six mobile layouts, no page errors.")
