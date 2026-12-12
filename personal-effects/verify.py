"""Run the local Personal Effects browser checks and capture review evidence."""
import argparse
import gzip
import json
import os
import statistics
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('url')
parser.add_argument('output', type=Path)
parser.add_argument('evidence', type=Path)
args = parser.parse_args()
args.url = args.url.rstrip('/')
args.evidence.mkdir(parents=True, exist_ok=True)
timing = {}


def capture(page, name):
    page.screenshot(path=args.evidence / f'{name}.png', animations='disabled',style='#development{display:none!important}')


def contact_sheet(prefix, moments):
    thumbnails = []
    for moment in moments:
        image = Image.open(args.evidence / f'{prefix}-{moment}.png').convert('RGB')
        image.thumbnail((360,220))
        thumbnails.append((moment, image))
    sheet = Image.new('RGB',(4*380,((len(moments)+3)//4)*250),'#f5ebd7')
    draw = ImageDraw.Draw(sheet)
    for i,(moment,image) in enumerate(thumbnails):
        x,y = i%4*380,i//4*250
        sheet.paste(image,(x+(380-image.width)//2,y+17))
        draw.text((x+12,y+235),moment,fill='#38271e')
    sheet.save(args.evidence/f'{prefix}-contact-sheet.jpg',quality=90)


def state(page):
    return page.evaluate('rehearsal.read()')


def frame_after(page, script, arg=None):
    count = state(page)['frames']
    page.evaluate(script,arg)
    page.wait_for_function('(n)=>rehearsal.read().frames>n',arg=count)
    return state(page)


def explore(page,p):
    return frame_after(page,'(p)=>rehearsal.explore(p)',p)


def sample(page,ms):
    capture_state = frame_after(page,'(ms)=>rehearsal.sample(ms)',ms)
    assert capture_state['time'] == ms
    return capture_state


def close_enough(first, second, epsilon=2):
    return max(abs(a-b) for a,b in zip(first,second)) <= epsilon


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE'),
                                 args=['--enable-unsafe-swiftshader'])
    bare = browser.new_context(java_script_enabled=False,viewport={'width':1440,'height':900})
    page = bare.new_page()
    assert page.goto(args.url+'/index/').ok
    capture(page,'index-no-js')
    assert page.locator('.record-list li').count() == 51
    routes = {p.relative_to(args.output).parent.as_posix() for p in args.output.glob('*/*/index.html')}
    assert len(routes) == 18
    page.get_by_role('link',name='Nyatet',exact=True).first.click()
    assert page.get_by_role('link',name='Repository').get_attribute('href') == 'https://github.com/SebastianAbeSantoso/Nyatet'
    for route in sorted(routes):
        assert page.goto(args.url+'/'+route+'/').ok
        assert page.locator('article h1').is_visible() and page.get_by_role('link',name='Back to Index').is_visible()
    bare.close()
    for path in args.output.rglob('*.html'):
        public = path.read_text(encoding='utf-8')
        assert '2410817210002' not in public and 'password:' not in public.lower() and 'daily bread' not in public.lower()
    print('Q01–Q02, Q05–Q06: record counts, all direct details, Nyatet destination and privacy checks passed.',flush=True)

    desktop = browser.new_context(viewport={'width':1440,'height':900},device_scale_factor=1)
    page = desktop.new_page()
    errors = []
    requests = []
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.on('request',lambda req: requests.append(req.url))
    page.goto(args.url+'/index/')
    page.select_option('#category','ai')
    assert not page.locator('#games').is_visible()
    page.emulate_media(media='print')
    assert page.locator('#games').is_visible()
    assert '/projects/nyatet/' in page.locator('.entry a').first.evaluate("(el)=>getComputedStyle(el,'::after').content")
    assert not any('three' in url for url in requests)
    page.emulate_media(media='screen')
    print('Q03–Q04: JS-on Index fetches no Three.js, print restores filtered rows and includes URL text.',flush=True)

    page.goto(args.url+'/?rehearsal')
    page.wait_for_function('window.rehearsal && rehearsal.read().frames>0')
    timed = [0,450,1450,2550,3650,5100,5250,5400,6500,7600]
    poses = {}
    for ms in timed:
        poses[ms] = sample(page,ms)
        capture(page,f'desktop-{ms}')
    assert [poses[ms]['shot'] for ms in (450,1450,2550,3650,5250,7600)] == list(range(6))
    assert poses[5100]['pose'] == poses[5250]['pose'] == poses[5400]['pose']
    settled = explore(page,0)
    assert poses[7600]['pose'] == settled['pose']
    assert close_enough(poses[7600]['anchors'][0],settled['anchors'][0])
    depth = page.evaluate('rehearsal.parallax()')
    assert depth[0] > depth[1] * 1.3
    for ms in [450,1450,2550,3650,5250,6500]:
        sample(page,ms)
        page.get_by_role('button',name='Skip intro').click()
        assert page.locator('#explore').evaluate('(el)=>el===document.activeElement')
        assert page.locator('#stage').get_attribute('data-state') == 'explore'
    sample(page,6500)
    page.mouse.wheel(0,9)
    page.wait_for_function('rehearsal.read().state==="explore" && scrollY>=8')
    page.goto(args.url+'/?rehearsal')
    page.wait_for_function('window.rehearsal && rehearsal.read().state==="explore"')
    page.get_by_role('button',name='Replay intro').click()
    page.get_by_role('button',name='Pause',exact=True).click()
    paused = state(page)['time']
    page.wait_for_timeout(200)
    assert state(page)['time'] == paused
    page.get_by_role('button',name='Skip intro').click()
    print('Q07–Q13: shot timing, 300 ms hold, exact seam, Skip focus, nine-pixel wheel interruption, session replay and depth passed.',flush=True)

    positions = {}
    for p in [0,.25,.5,.75,1]:
        positions[p] = explore(page,p)['anchors'][0]
        capture(page,f'desktop-scroll-{p}')
    for p in [1,.75,.5,.25,0]:
        returned = explore(page,p)['anchors'][0]
        assert close_enough(returned,positions[p]), (returned,positions[p])
        capture(page,f'desktop-reverse-{p}')
    for title in ('R*BERT','Nyatet','Lavender Portrait'):
        opener = page.locator('.work-link').filter(has_text=title)
        opener.focus()
        opener.press('Enter')
        page.get_by_role('dialog').wait_for()
        assert page.get_by_role('dialog').get_by_role('heading',name=title,exact=True).is_visible()
        page.keyboard.press('Escape')
        page.get_by_role('dialog').wait_for(state='hidden')
        assert opener.evaluate('(el)=>el===document.activeElement')
    explore(page,1)
    opener = page.locator('[data-work="0"]')
    opener.focus()
    capture(page,'focus-games')
    before = page.evaluate('scrollY')
    opener.press('Enter')
    page.wait_for_url('**/projects/r-bert/')
    page.get_by_role('dialog').wait_for()
    capture(page,'r-bert-open')
    page.keyboard.press('Shift+Tab')
    assert page.evaluate('document.querySelector("dialog").contains(document.activeElement)')
    page.go_back()
    page.get_by_role('dialog').wait_for(state='hidden')
    page.wait_for_function('(y)=>scrollY===y && document.activeElement.dataset.work==="0"',arg=before)
    capture(page,'r-bert-back')
    page.go_forward()
    page.get_by_role('dialog').wait_for()
    page.reload()
    assert page.get_by_role('heading',name='R*BERT',exact=True).is_visible()
    assert page.get_by_role('dialog').count() == 0
    print('Q14–Q17: all forward/reverse anchor samples, keyboard, inspection, history and static refresh passed.',flush=True)

    page.goto(args.url+'/?rehearsal#games')
    page.wait_for_function('window.rehearsal && document.querySelector("#stage").dataset.chapter==="games"')
    assert state(page)['state'] == 'explore' and not errors, errors
    page.goto(args.url+'/#ai')
    page.wait_for_url('**/index/#ai')
    assert page.locator('#ai').is_visible()
    page.goto(args.url+'/index/#art')
    assert page.locator('#art').is_visible()
    page.goto(args.url+'/?rehearsal#games')
    page.wait_for_function('window.rehearsal && document.querySelector("#stage").dataset.chapter==="games"')
    explore(page,.75)
    midpoint = page.evaluate('scrollY')
    page.locator('[data-work="0"]').click()
    page.wait_for_url('**/projects/r-bert/')
    page.go_back()
    page.wait_for_function('(y)=>scrollY===y && document.activeElement.dataset.work==="0"',arg=midpoint)
    page.go_forward()
    page.get_by_role('button',name='Close',exact=True).click()
    page.wait_for_function('(y)=>scrollY===y && document.activeElement.dataset.work==="0"',arg=midpoint)

    page.goto(args.url+'/?rehearsal#archive')
    page.wait_for_function('window.rehearsal && rehearsal.read().frames>0')
    settled_count = state(page)['frames']
    page.wait_for_timeout(300)
    assert state(page)['frames'] == settled_count
    sample(page,1450)
    page.get_by_role('button',name='Resume').click()
    page.wait_for_timeout(500)
    page.get_by_role('button',name='Pause',exact=True).click()
    timing['desktop'] = state(page)['stats']
    timing['parallaxCssPx'] = depth
    timing['browser'] = browser.version
    timing['desktopFrameIntervalsMs'] = page.evaluate("""() => new Promise(resolve => {
      const deltas = []; let start = performance.now(), before = start;
      const tick = (now) => {
        deltas.push(now-before); before = now;
        rehearsal.explore(Math.min(1,(now-start)/1400));
        if (now-start<1400) requestAnimationFrame(tick);
        else resolve(deltas.slice(2));
      };
      requestAnimationFrame(tick);
    })""")
    page.goto(args.url+'/?rehearsal#archive')
    page.wait_for_function('window.rehearsal && rehearsal.read().frames>0')
    page.get_by_role('button',name='Replay intro').click()
    page.wait_for_function('rehearsal.read().time>400')
    page.evaluate("""() => {
      window.testHidden = true;
      Object.defineProperty(document, 'hidden', {configurable:true,get:()=>window.testHidden});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    paused_time = state(page)['time']
    page.wait_for_timeout(700)
    assert state(page)['time'] == paused_time
    page.evaluate('window.testHidden=false; document.dispatchEvent(new Event("visibilitychange"))')
    page.wait_for_function('(t)=>rehearsal.read().time>t',arg=paused_time)
    assert state(page)['time'] < paused_time + 350
    page.locator('#index-link').click()
    page.wait_for_url('**/index/')
    page.goto(args.url+'/?rehearsal#archive')
    page.wait_for_function('window.rehearsal && rehearsal.read().frames>0')
    lost = page.evaluate("""() => {
      const canvas = document.querySelector('#world');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      const ext = gl?.getExtension('WEBGL_lose_context');
      ext?.loseContext();
      return !!ext;
    }""")
    assert lost
    page.wait_for_function('!document.body.hasAttribute("data-live")')
    assert not page.locator('body').evaluate('(el)=>el.hasAttribute("data-live")')
    assert page.get_by_role('link',name='Nyatet').is_visible()
    capture(page,'context-loss')
    desktop.close()

    reduced = browser.new_context(reduced_motion='reduce',viewport={'width':390,'height':844})
    page = reduced.new_page()
    page.goto(args.url+'/')
    assert not page.locator('#world').is_visible()
    assert page.get_by_role('link',name='Nyatet').is_visible()
    capture(page,'reduced-motion')
    reduced.close()
    fresh = browser.new_context(viewport={'width':1440,'height':900})
    page = fresh.new_page()
    page.goto(args.url+'/?rehearsal')
    page.wait_for_function('window.rehearsal && rehearsal.read().state==="intro"')
    page.wait_for_function('rehearsal.read().state==="explore"',timeout=14000)
    assert page.locator('[data-work="2"]').is_visible()
    capture(page,'autoplay-settled')
    page.set_viewport_size({'width':720,'height':450})
    page.goto(args.url+'/index/')
    assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
    capture(page,'index-zoom-layout-equivalent')
    fresh.close()
    for width,height in [(390,844),(320,700)]:
        ctx = browser.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True)
        page = ctx.new_page()
        page.goto(args.url+'/?rehearsal#archive')
        page.wait_for_function('window.rehearsal && rehearsal.read().frames>0')
        if width == 390:
            for ms in timed:
                sample(page,ms)
                capture(page,f'portrait-{ms}')
            explore(page,0)
            capture(page,'portrait-archive')
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        for item in page.locator('[data-work]').all():
            rect = item.bounding_box()
            assert rect['height'] >= 44 and rect['x'] >= 0 and rect['x']+rect['width']<=width
        page.locator('[data-work="1"]').tap()
        page.get_by_role('dialog').wait_for()
        assert page.get_by_role('dialog').get_by_role('heading',name='Nyatet').is_visible()
        page.get_by_role('button',name='Close',exact=True).tap()
        page.get_by_role('dialog').wait_for(state='hidden')
        explore(page,1)
        if width == 390:
            capture(page,'portrait-games')
            explore(page,0)
            capture(page,'portrait-return')
            page.set_viewport_size({'width':844,'height':390})
            page.wait_for_timeout(150)
            assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
            capture(page,'landscape-rotation')
        ctx.close()
    fail = browser.new_page(viewport={'width':1000,'height':760})
    fail.route('**/three.min.js',lambda route:route.abort())
    fail.goto(args.url+'/')
    fail.get_by_role('link',name='Nyatet').wait_for()
    assert not fail.locator('#world').is_visible()
    capture(fail,'library-fallback')
    fail.route('**/pixel-portrait.png',lambda route:route.abort())
    fail.goto(args.url+'/gallery/lavender-portrait/')
    assert fail.get_by_role('heading',name='Lavender Portrait').is_visible()
    assert fail.get_by_role('link',name='Back to Index').is_visible()
    browser.close()

for group,files in {
    'indexCore':['index/index.html','ui/index.css','ui/index.js'],
    'openingCore':['index.html','ui/reel.css','ui/index.css','ui/reel.js','ui/world.js','ui/three.min.js','ui/instrument-serif.ttf'],
}.items():
    timing[group] = {p: {'bytes':(args.output/p).stat().st_size,
                         'gzip':len(gzip.compress((args.output/p).read_bytes()))} for p in files}
assert sum(p['gzip'] for p in timing['indexCore'].values()) < 200_000
assert sum(p['bytes'] for p in timing['openingCore'].values()) < 2_000_000
deltas = timing['desktopFrameIntervalsMs']
print(f'Q18–Q24: touch, fallback, direct links, payload and idle checks passed. Desktop frame interval median {statistics.median(deltas):.1f} ms.',flush=True)
(args.evidence/'measurements.json').write_text(json.dumps(timing,indent=2),encoding='utf-8')
contact_sheet('desktop',[str(ms) for ms in timed]+['scroll-0.25','scroll-0.5','scroll-0.75','scroll-1','reverse-0.5','reverse-0'])
contact_sheet('portrait',[str(ms) for ms in timed]+['archive','games','return'])
