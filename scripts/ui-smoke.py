"""在本地站点检查重要的跨页交互。依赖 Python Playwright 和 Chromium。"""
import os
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


class LocalFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def site():
    if os.getenv("UI_BASE_URL"):
        yield os.environ["UI_BASE_URL"].rstrip("/")
        return
    dist = Path(__file__).resolve().parents[1] / "dist"
    if not (dist / "index.html").is_file():
        raise FileNotFoundError("请先运行 npm run build")
    handler = partial(LocalFiles, directory=str(dist))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f"http://127.0.0.1:{server.server_port}"
        finally:
            server.shutdown()


def check(page, base):
    origin = urlsplit(base).netloc
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("**/*", lambda route: route.continue_()
               if urlsplit(route.request.url).netloc == origin else route.abort())
    page.set_default_timeout(8000)
    find = page.locator

    def visit(path):
        page.goto(f"{base}/#/{path}", wait_until="domcontentloaded")
        expect(find("main")).to_be_visible()

    def open_at_center(link):
        # 最后一帧平滑滚动或 Playwright 的自动定位仍可能移动视口，以实际离开的瞬间为准。
        link.evaluate("""el => {
            el.scrollIntoView({block:'center',behavior:'instant'})
            el.addEventListener('click', () => window.departureY = window.scrollY, {once:true})
        }""")
        link.click()
        return page.evaluate("window.departureY")

    def expect_restored(link, y):
        expect(link).to_be_visible()
        page.wait_for_function("y => Math.abs(window.scrollY - y) <= 2", arg=y)
        expect(link).to_be_in_viewport()

    visit("")
    expect(find(".portal-link")).to_be_visible()
    initial = page.evaluate("performance.getEntriesByType('resource').map(r => r.name)")
    for chunk in ("markdown-", "motion-", "AiAssistant-", "TravelPage-", "BlogDetailPage-"):
        assert not any("/assets/" + chunk in url for url in initial), chunk
    launcher = find(".assistant-launcher")
    launcher.click()
    expect(find("#site-assistant-panel input").first).to_be_focused()
    page.keyboard.press("Escape")
    expect(launcher).to_be_focused()
    expect(find("#site-assistant-panel")).to_have_count(0)
    menu = find('button[aria-controls="site-navigation"]')
    menu.click()
    expect(menu).to_have_attribute("aria-expanded", "true")
    expect(find("#site-navigation a:visible")).to_have_count(8)
    expect(find('#site-topics a[href="#/year/2026"]')).to_have_text("年度报告")
    page.keyboard.press("Escape")
    expect(menu).to_be_focused()

    find(".portal-link").click()
    find('.atlas-info a[href*="award="]').click()
    award = find("#award-icpc-nanjing-2026")
    expect(award).to_be_focused()
    award.locator('a[href*="trip="]').click()
    find(".map-toolbar .site-text-link").click()
    find(".year-picker summary").click()
    find(".year-picker").get_by_text("2026", exact=True).click()
    page.keyboard.press("Escape")
    svg = find(".atlas-layout svg[role=img]").first
    find('.map-controls [aria-label="放大地图"]').click()
    expect(find(".map-controls button").first).to_be_enabled()
    zoomed = svg.get_attribute("viewBox")
    find(".featured-trip button").click()
    expect(find(".trip-detail")).to_be_visible()
    find(".map-toolbar .site-text-link").click()
    expect(svg).to_have_attribute("viewBox", zoomed)
    find("#trip-row-trip-nanjing-2026").click()
    expect(svg.locator("text")).to_have_count(3)
    find('.atlas-info a[href*="award="]').click()
    expect(award).to_be_focused()
    award.locator('a[href*="trip="]').click()
    find(".map-toolbar .site-text-link").click()
    page.wait_for_function("location.hash.includes('years=2026') && !location.hash.includes('trip=')")
    page.reload()
    expect(find(".year-picker summary")).to_contain_text("2026")
    journey = find(".trip-record").filter(has_text="南京").first
    summary = journey.locator("summary")
    summary.focus()
    page.keyboard.press("Enter")
    segments = journey.locator("details ol")
    expect(segments).to_be_visible()
    expect(segments.locator("li")).to_have_count(2)
    page.keyboard.press("Enter")
    expect(segments).to_be_hidden()
    expect(summary).to_be_focused()
    page.evaluate("window.scrollTo(0,0)")

    page.keyboard.press("Control+k")
    find(".search-dialog input").fill("南京")
    find(".search-result-title").filter(has_text="ICPC").first.click()
    expect(award).to_be_focused()
    page.keyboard.press("Control+k")
    find(".search-list-label button").click()
    expect(find(".search-dialog input")).to_be_focused()
    find(".search-dialog input").fill("任务中心")
    expect(find(".search-result-title").first).to_have_text("项目")
    page.keyboard.press("Enter")
    page.wait_for_function("location.hash.includes('section=projects')")
    find(".mission-option").filter(has_text="iGEM").click()
    project_link = find('.mission-actions a[href*="igem-wiki"]')
    project_y = open_at_center(project_link)
    find(".case-study .reader-back").click()
    expect_restored(project_link, project_y)
    expect(find('.mission-option[aria-pressed=true]')).to_contain_text("iGEM")

    visit("profile?tab=awards&award=icpc-nanjing-2026")
    expect(award).to_be_focused()
    page.get_by_role("button", name="取消高亮").click()
    expect(award).to_have_attribute("data-highlight", "false")
    award_search = page.get_by_label("搜索获奖记录")
    award_search.fill("no-such-award-000")
    page.get_by_role("button", name="清除搜索").click()
    expect(award_search).to_have_value("")
    expect(award).to_be_visible()

    visit("profile?tab=internship")
    expect(find(".intern-timeline .timeline-entry").first).to_be_visible()
    expect(find(".intern-timeline details")).to_have_count(0)
    expect(find(".intern-timeline .timeline-entry").first.locator("p").last).to_contain_text("埋点数据分析")

    visit("")
    expect(find("#awards .story-line").nth(1)).to_contain_text("优秀学生干部")
    find(".year-invitation").click()
    expect(find(".yr-cover h1")).to_contain_text("2026")
    find(".yr-cover button").click()
    expect(find("#year-overview")).to_be_focused()
    expect(find(".yr-index button")).to_have_count(6)
    find(".yr-quarters button").last.click()
    expect(find("#quarter-story")).to_contain_text("十月")
    expect(find(".yr-index button").nth(3)).to_contain_text("3项成果")
    expect(find(".yr-track").filter(has_text="项目").locator("i").last).to_have_attribute("data-lit", "true")
    expect(find(".yr-track").filter(has_text="追星").locator("i").first).to_have_attribute("data-lit", "false")
    expect(find(".yr-gigs > div")).to_have_count(3)
    expect(find(".yr-gigs")).not_to_contain_text("跨年夜")
    expect(find(".yr-paper")).to_contain_text("第二作者")
    expect(find(".yr-notes")).to_have_count(0)
    paper_y = open_at_center(find(".yr-paper"))
    expect(find(".uav-cover h1")).to_contain_text("多无人机")
    expect(find(".uav-results")).to_contain_text("400.06")
    find(".uav-controls button").last.click()
    expect(find(".uav-results")).to_contain_text("397.72")
    expect(find(".uav-results")).to_contain_text("89.98%")
    expect(find(".uav-page footer")).to_have_count(0)
    expect(find(".uav-link")).to_have_text("返回年度报告")
    find(".uav-link").click()
    expect_restored(find(".yr-paper"), paper_y)
    expect(find("#quarter-story")).to_contain_text("十月")
    find(".yr-lab a").last.click()
    expect(find(".research-entry").filter(has_text="初投稿")).to_have_count(1)
    find("details.registration summary").first.click()
    paper_link = find(".research-entry a").filter(has_text="查看论文详情")
    expect(find(".research-entry h3 a")).to_have_count(0)
    expect(paper_link).to_have_attribute("href", "#/research/multi-uav-isac")
    profile_y = open_at_center(paper_link)
    expect(find(".uav-link")).to_have_text("返回科研档案")
    find(".uav-link").click()
    expect_restored(paper_link, profile_y)
    expect(find("details.registration[open]")).to_have_count(1)
    page.go_back()
    expect(find(".yr-honors a").filter(has_text="优秀学生社团").locator("small")).to_have_text("北京师范大学珠海校区团委")
    honors = find(".yr-honors a")
    categories = honors.locator("span").all_text_contents()
    programming = categories.count("程序设计")
    assert 0 < programming < len(categories)
    find(".yr-filters button").filter(has_text="程序设计").click()
    expect(honors.locator("span")).to_have_text(["程序设计"] * programming)
    honor = find(".yr-honors a").first
    award_y = open_at_center(honor)
    expect(find(".profile-page")).to_be_visible()
    page.go_back()
    expect_restored(honor, award_y)
    expect(honors.locator("span")).to_have_text(["程序设计"] * programming)
    find(".yr-filters button").filter(has_text="全部").click()
    expect(honors.locator("span")).to_have_text(categories)
    expect(find(".yr-lab")).to_contain_text("骑迹智联")
    expect(find(".yr-lab")).to_contain_text("软件著作权")
    expect(find(".yr-visits > div")).to_have_count(4)
    expect(find(".yr-posts > a")).to_have_count(3)
    find(".yr-posts summary").click()
    expect(find(".yr-posts details a")).to_have_count(2)
    notice = find(".yr-posts details a").first
    notice_y = open_at_center(notice)
    find(".reader-back").click()
    expect_restored(notice, notice_y)
    find(".yr-index button").first.click()
    expect(find("#year-trips")).to_be_focused()
    find(".yr-options button").filter(has_text="南京").click()
    expect(find(".yr-route")).to_contain_text("南京")
    trip_y = open_at_center(find(".yr-route a"))
    expect(find(".trip-detail")).to_be_visible()
    page.go_back()
    expect_restored(find(".yr-route a"), trip_y)
    expect(find(".yr-route")).to_contain_text("南京")
    find(".yr-options button").filter(has_text="南昌").click()
    expect(find(".yr-route")).to_contain_text("九江")
    find(".yr-route a").click()
    expect(find(".trip-detail li")).to_have_count(4)
    expect(find(".trip-detail")).to_contain_text("潮汕站")
    expect(find(".trip-detail li").nth(1)).to_contain_text("大巴")
    expect(svg.locator("text")).to_have_count(5)
    page.go_back()
    find(".yr-honors a").filter(has_text="优秀学生社团").click()
    club = find("#award-outstanding-student-club-2026")
    expect(club).to_be_focused()
    expect(club.locator("h3")).to_have_text("北京师范大学珠海校区 优秀学生社团")
    club.locator('a[href*="role=programming-club-president"]').click()
    president = find("#role-programming-club-president")
    expect(president).to_be_focused()
    expect(president.locator("h3")).to_have_text("社长")
    president.locator('a[href*="award=outstanding-student-club-2026"]').click()
    expect(club).to_be_focused()

    visit("blog")
    expect(find(".journal-result-count")).to_contain_text("共")
    find(".journal-search input").fill("no-such-post-000")
    expect(find(".journal-empty")).to_be_visible()
    find(".journal-empty button").click()
    expect(find(".journal-search input")).to_have_value("")
    page.get_by_role("button", name="展开标签").click()
    expect(find(".journal-filter-toggle")).to_contain_text("收起标签")
    find(".journal-tag-options").get_by_text("关于", exact=True).click()
    expect(find(".journal-result-count")).to_contain_text("找到 1 篇文章")
    expect(find(".journal-row")).to_have_count(1)
    find(".journal-row a").first.click()
    find(".reader-back").click()
    expect(find(".journal-row")).to_have_count(1)
    expect(find(".selected-filters")).to_contain_text("关于")

    visit("blog/welcome")
    code = find(".reader-content pre").first
    expect(code).to_have_attribute("tabindex", "0")
    code.focus()
    for _ in range(10):
        page.keyboard.press("ArrowRight")
    page.wait_for_function("(el) => el.scrollLeft + el.clientWidth >= el.scrollWidth - 1",
                           arg=code.element_handle())
    page.evaluate("Object.defineProperty(navigator, 'clipboard', {value: undefined})")
    find(".reader-content .copy-action").first.click()
    expect(find("dialog[open] textarea")).to_be_visible()
    page.keyboard.press("Escape")
    expect(find(".reader-content .copy-action").first).to_be_focused()

    diagram = find("[data-mermaid]").first
    diagram.scroll_into_view_if_needed()
    expect(diagram.locator("svg")).to_be_visible()
    find(".reader-content > section").last.scroll_into_view_if_needed()
    expect(find("giscus-widget")).to_have_count(1)

    visit("fandom")
    find(".section-pager button").last.click()
    expect(find("#fandom-tabs-concerts")).to_be_focused()
    countdown = find("article").filter(has_text="染色體家族跨年夜")
    expect(countdown).to_have_count(2)
    expect(countdown.first.locator("time")).to_have_attribute("aria-label", "2025.12.31")
    expect(countdown.last.locator("time")).to_have_attribute("aria-label", "2024.12.31")
    page.wait_for_function("document.querySelector('#fandom-tabs').getBoundingClientRect().top >= 61")
    page.keyboard.press("End")
    find(".collection-piece").first.wait_for()
    expect(find('#fandom-tabs-collection')).to_be_focused()
    assert not errors, errors


if __name__ == "__main__":
    with site() as address, sync_playwright() as driver:
        browser = driver.chromium.launch()
        for motion in ("reduce", "no-preference"):
            mobile = browser.new_page(viewport={"width": 390, "height": 844},
                                      reduced_motion=motion, is_mobile=True, has_touch=True)
            check(mobile, address)
            mobile.close()
            print("OK", motion)
        browser.close()
