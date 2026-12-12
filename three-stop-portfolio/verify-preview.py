import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
url = (root / 'index.html').as_uri()
chrome = os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=chrome, args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1280,'height':800})
    page.set_default_timeout(9000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/world.js?*', lambda route: route.fulfill(
        body=(root/'world.js').read_text(encoding='utf-8-sig').replace(
            'return { draw, resize, camera };',
            'return { draw, resize, camera, shelfLayers, dashboardMain, dashboardDetail, archiveMain, records, loungeMain, loungeDetails };'
        ) + chr(10) + "const originalCreate=createStudio;createStudio=(canvas)=>window.studioTest=originalCreate(canvas);",
        content_type='application/javascript',
    ))
    page.goto(url)
    page.wait_for_function("document.querySelector('#page-count').value === '01 / 03'")
    assert not page.locator('#stage').evaluate("(el)=>el.classList.contains('is-fallback')")
    anchors = page.locator('.stop').evaluate_all("(nodes)=>nodes.map(node=>node.offsetTop)")
    def go(y):
        page.evaluate("(y)=>scrollTo({top:y,behavior:'instant'})", y)
    def landed(index):
        page.wait_for_function("(y)=>Math.abs(scrollY-y)<2", arg=anchors[index])
        page.wait_for_timeout(250)
        assert page.locator('#portfolio').get_attribute('data-page') == str(index)
    page.mouse.move(950,390)
    page.mouse.wheel(0,210)
    page.wait_for_function('scrollY >= 200')
    page.wait_for_timeout(430)
    assert page.evaluate('scrollY') < 250
    for index, gap in [(1, 400), (2, 350), (1, 180)]:
        target = anchors[index] - gap
        go(target)
        page.wait_for_function("(y)=>Math.abs(scrollY-y)<2", arg=target)
        page.wait_for_timeout(800)
        assert abs(page.evaluate("scrollY")-target)<2
        page.mouse.wheel(0, 9)
        page.wait_for_function("(y)=>scrollY>y+4", arg=target)
    def camera_at(y):
        go(y)
        page.wait_for_timeout(420)
        assert abs(page.evaluate('scrollY')-y)<2
        return page.evaluate("""()=>[
          ...studioTest.camera.position.toArray(),
          ...studioTest.camera.quaternion.toArray(),
          studioTest.camera.fov
        ]""")

    before_y = int(anchors[1] * .48)
    halfway_y = int(anchors[1] * .64)
    after_y = int(anchors[1] * .83)
    camera_at(before_y)
    halfway = camera_at(halfway_y)
    page.wait_for_timeout(350)
    assert page.evaluate('studioTest.camera.position.toArray()') == halfway[:3]
    after = camera_at(after_y)
    assert after[1] < halfway[1]
    returning = camera_at(halfway_y)
    assert max(abs(a-b) for a,b in zip(halfway,returning)) < .005, (halfway, returning)
    poses = []
    for i, fraction in enumerate([0, .20, .64, 1]):
        poses.append(camera_at(round(anchors[1]*fraction)))
    assert poses[1][2] < poses[0][2] - 3.5
    assert poses[1][-1] < poses[0][-1] - 4
    assert poses[2][-1] > poses[1][-1] + 8

    def depth_offsets(index, offset):
        camera_at(anchors[index] + offset)
        return page.evaluate("""i=>{
          const w=studioTest;
          return [
            [w.shelfLayers[0].position.x, w.dashboardMain.position.x, w.dashboardDetail.position.x],
            [w.shelfLayers[1].position.x, w.archiveMain.position.x, w.archiveMain.position.x+w.records[0].position.x],
            [w.shelfLayers[2].position.x, w.loungeMain.position.x, w.loungeDetails.position.x]
          ][i];
        }""", index)

    for index in range(3):
        first = depth_offsets(index, 0)
        moved = depth_offsets(index, 215)
        far, mid, near = (abs(b-a) for a,b in zip(first, moved))
        assert far > .03 and mid > far * 2.5 and near > mid * 2, (far, mid, near)
        assert not page.locator('.transition-layers').is_visible()
        depth_offsets(index, 285)
        again = depth_offsets(index, 215)
        assert max(abs(x-y) for x,y in zip(moved,again)) < .005

    camera_at(anchors[1])
    page.get_by_role('button',name='Certificate A Credential').click()
    page.wait_for_function("studioTest.records[2].position.z>0.45")
    page.get_by_role('button',name='Prototype A Project').click()
    page.wait_for_function("studioTest.records[0].position.z>0.45")
    print('The shelf, exhibit, and foreground objects travel at different rates in every section. Reversal and project selection passed.')

    def layer_offsets(y):
        camera_at(y)
        return page.locator('.transition-layers > div').evaluate_all(
            "(layers)=>layers.map(layer=>new DOMMatrix(getComputedStyle(layer).transform).m42)"
        )

    a = layer_offsets(halfway_y)
    b = layer_offsets(after_y)
    assert abs(b[1]-a[1]) > abs(b[0]-a[0])*2
    assert max(abs(x-y) for x,y in zip(a,layer_offsets(halfway_y))) < .2
    assert page.locator('.transition-layers').get_attribute('aria-hidden') == 'true'
    assert page.locator('.transition-layers').evaluate("el=>getComputedStyle(el).pointerEvents") == 'none'
    for i, end in enumerate(anchors[1:]):
        camera_at(round(end-360))
        expected = ['blue', 'amber'][i]
        assert page.locator('.transition-layers').get_attribute('data-palette') == expected

    camera_at(anchors[1])
    assert not page.locator('.transition-layers').is_visible()
    print('2D layers use different speeds, retrace their positions, and clear before each section.')
    print('Camera holds mid-descent and retraces position, aim, and lens on reverse scroll.')
    page.get_by_role('link',name='Hobbies',exact=True).first.click()
    landed(2)
    page.get_by_role('link',name='Dashboard',exact=True).click()
    landed(0)
    assert not errors, errors
    print('Chrome: free wheel scroll, pauses in both gaps, 9-pixel nudges, and direct navigation passed.')

    mobile = browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
    mobile.goto(url)
    target = mobile.locator('#work').evaluate("(el)=>el.offsetTop")
    mobile.evaluate("(y)=>scrollTo({top:y-320,behavior:'instant'})", target)
    mobile.wait_for_timeout(700)
    assert abs(mobile.evaluate('scrollY')-(target-320))<2
    assert not mobile.locator('.transition-layers').is_visible()
    print('Mobile viewport with reduced motion: free scrolling passed and 2D motion disabled.')
    browser.close()
