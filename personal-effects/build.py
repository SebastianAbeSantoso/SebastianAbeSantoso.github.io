"""Build a standalone, local preview from the current portfolio JSON."""
import argparse
import html
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlsplit

SOURCE = Path(__file__).resolve().parent
REPO = SOURCE.parent
SECTIONS = dict(games='Games', ai='AI & research', software='Software',
                art='Art & design', records='Records', personal='Just Abe', contact='Contact')
PROJECTS = {
    '01': ('a-match-made-in-dungeon','games','A Match Made in Dungeon'),
    '02': ('r-bert','games','R*BERT'), '03': ('personal-space','games','Personal Space'),
    '04': ('daily-grind','games','Daily Grind'), '05': ('nyatet','ai','Nyatet'),
    '06': ('lola','software','LOLA'), '07': ('read-em','software','Read-Em'),
    '08': ('asteria','software','Asteria'), '10': ('bytesfest-web-design','software','BytesFest Web Design'),
    '11': ('lidm-digital-literacy-poster','art','LIDM Digital Literacy Poster'),
    '12': ('pkm-2024','records','PKM 2024'), '13': ('pkm-gft-2025','records','PKM GFT 2025'),
    '14': ('canting-cloth','games','Canting Cloth'), '16': ('pkm-vgk-2026','records','PKM VGK 2026'),
}
GALLERY = {'01':'lavender-portrait','02':'low-poly-character','03':'treasure-chest','04':'reze'}
CONTACT = '<a href="https://github.com/SebastianAbeSantoso">GitHub</a> <a href="https://www.linkedin.com/in/sebastian-abe-santoso/">LinkedIn</a>'
BIO = 'I’m Abe. I make games, software and art in Banjarmasin.'
FEATURES = ('/projects/r-bert/', '/projects/nyatet/', '/gallery/lavender-portrait/')
PRIVATE = re.compile(r'\s*\([^)]*(?:password|passcode|access code)[^)]*\)|\b(?:password|passcode|access code)\s*:\s*[^\n]+', re.I)


def e(value):
    return html.escape(str(value), quote=True)


def emit(route, content):
    target = OUT / route.lstrip('/') / 'index.html'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding='utf-8')


def data(name):
    return json.loads((REPO / 'data' / f'{name}.json').read_text(encoding='utf-8-sig'))


def asset(value):
    if not value:
        return ''
    path = Path(value)
    if path.is_absolute() or '..' in path.parts or path.parts[0] != 'assets':
        raise ValueError(f'Invalid asset path {value}')
    destination = OUT / path
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(REPO / path, destination)
    return '/' + path.as_posix()


def href(value):
    if not value:
        return ''
    if value.startswith('assets/'):
        return asset(value)
    url = urlsplit(value)
    if url.scheme == 'https' and url.hostname and not url.username and not url.password:
        return value
    raise ValueError(f'Invalid link {value}')


def image(path, alt):
    return f'<img src="{e(asset(path))}" alt="{e(alt)}" loading="lazy" decoding="async">' if path else ''


def page(title, body, stylesheet='index', script=''):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} · Personal Effects</title>
<link rel="icon" href="data:,"><meta name="description" content="Games, software and art by Sebastian Abe Santoso.">
<link rel="stylesheet" href="/ui/{stylesheet}.css">{script}</head>{body}</html>'''


def header():
    return '''<header class="masthead"><a class="wordmark" href="/index/">Sebastian Abe Santoso</a>
<nav aria-label="Main"><a href="/">Experience</a> <a href="/index/#contact">Contact</a></nav></header>'''


def detail(item):
    title, section, route = item['name'], item['section'], item['url']
    label = {'r-bert':'Open game','nyatet':'Repository'}.get(item['slug'],'Open external work')
    tags = ', '.join(t['name'] for t in item.get('tags', []))
    meta = ' · '.join(v for v in (item.get('year'), item.get('typePill'), item.get('medium') or item.get('badge')) if v)
    description = PRIVATE.sub('', item.get('description', ''))
    if item['slug'] == 'r-bert':
        description += ' A Wasaka Games project.'
    photo = image(item.get('image'), title)
    outgoing = f'<p><a class="external" href="{e(item["link"])}">{label}</a></p>' if item['link'] else ''
    scene = '<p><a href="/#archive">Explore in scene</a></p>' if route in FEATURES else ''
    article = f'''<article class="detail" data-detail><p class="kicker">{e(SECTIONS[section])}</p>
<h1 id="detail-title">{e(title)}</h1>
{f'<p class="meta">{e(meta)}</p>' if meta else ''}
{f'<p class="description">{e(description)}</p>' if description else ''}
{outgoing}{f'<figure>{photo}</figure>' if photo else ''}
{f'<p class="meta">{e(tags)}</p>' if tags else ''}</article>'''
    emit(route, page(title, f'<body>{header()}<main class="reading">{article}{scene}<p><a href="/index/#{section}">Back to Index</a></p></main></body>'))


def row(item):
    meta = item.get('typePill') or item.get('medium') or item.get('badge') or ''
    return f'<li class="entry"><a href="{item["url"]}">{e(item["name"])}</a><span>{e(meta)}</span><time>{e(item.get("year",""))}</time></li>'


def records(items):
    groups = {name: [] for name in ('Certifications','Competitions and game jams','External training','University activities')}
    for item in items:
        group = item['type']
        if group in ('NATIONAL COMPETITION','CERTIFICATE OF PARTICIPATION','GAME JAM PARTICIPATION','COMPETITION PARTICIPATION','TEAM PARTICIPATION','HACKATHON SUBMISSION','HACKATHON PARTICIPATION'):
            group = 'Competitions and game jams'
        if group in ('DIGITAL TALENT SCHOLARSHIP','DICODING','CISCO NETWORKING ACADEMY'):
            group = 'External training'
        if group == 'UNIVERSITY ACTIVITY':
            group = 'University activities'
        url = href(item.get('link'))
        label = 'View criteria' if 'credly.com/org/' in url else 'Open evidence'
        if 'learn.microsoft.com/api/credentials/' in url or 'starfieldlabs.ai/certificates/' in url:
            label = 'Verify credential'
        action = f'<a class="external" href="{e(url)}">{label}</a>' if url else ''
        description = e(PRIVATE.sub('', item.get('description', '')))
        groups.get(group, groups['Certifications']).append(f'''<li><strong>{e(item['title'])}</strong>
<span class="meta">{e(item.get('year',''))}</span><p>{description}</p>{action}</li>''')
    return ''.join(f'<section><h3>{key}</h3><ul class="record-list">{"".join(rows)}</ul></section>' for key, rows in groups.items())


def index_page(profile, projects, gallery):
    nav = ''.join(f'<a href="#{k}">{e(v)}</a>' for k,v in SECTIONS.items())
    categories = ('games','ai','software','art','records')
    options = ''.join(f'<option value="{k}">{e(SECTIONS[k])}</option>' for k in categories)
    sections = []
    for key in categories:
        rows = ''.join(row(p) for p in projects + gallery if p['section'] == key or
                       (key == 'art' and p['slug'] == 'a-match-made-in-dungeon'))
        credentials = records(profile['credentials']) if key == 'records' else ''
        sections.append(f'<section class="index-section" id="{key}" data-section><h2>{SECTIONS[key]}</h2><ul class="entries">{rows}</ul>{credentials}</section>')
    picks = {p['slug']:p for p in projects}
    featured = ''.join(row(picks[k]) for k in ('nyatet','a-match-made-in-dungeon','lola'))
    skills = ''.join(f'<p><strong>{k.title()}</strong> · {e(", ".join(profile["skills"][k]))}</p>' for k in ('technical','creative'))
    body = f'''<body>{header()}<main class="reading">
<header class="index-intro"><div><p class="kicker">Portfolio index</p><h1>{e(profile['name'])}</h1>
<p>{BIO}</p><p class="links">{CONTACT}</p></div>{image(profile.get('avatar'), profile['name'])}</header>
<nav class="contents" aria-label="Index sections">{nav}</nav>
<section class="index-section"><h2>Selected work</h2><ul class="entries">{featured}</ul></section>
<section><div class="browse-heading"><h2>Browse all work</h2>
<form id="filters" hidden><label for="category">Category</label> <select id="category"><option value="">Show all</option>{options}</select></form></div>
{"".join(sections)}</section>
<section class="index-section" id="personal"><h2>Just Abe</h2><p>Outside of projects, I read comics and make tiramisu.</p>{skills}</section>
<section class="index-section" id="contact"><h2>Contact</h2><p class="links">{CONTACT}</p></section></main></body>'''
    emit('/index/', page('Portfolio Index', body, script='<script defer src="/ui/index.js"></script>'))


def main():
    global OUT
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    OUT = parser.parse_args().output.resolve()
    marker = OUT / '.personal-effects-preview'
    if OUT in (SOURCE, REPO) or (OUT.exists() and any(OUT.iterdir()) and not marker.is_file()):
        parser.error('Choose an empty folder or an existing Personal Effects output folder.')
    OUT.mkdir(parents=True, exist_ok=True)
    marker.touch()
    profile = data('profile')
    projects, gallery = [], []
    for item in data('projects'):
        slug, section, name = PROJECTS[item['id']]
        projects.append(dict(item, slug=slug, section=section, name=name, url=f'/projects/{slug}/', link=href(item.get('link'))))
    for item in data('gallery'):
        slug = GALLERY[item['id']]
        gallery.append(dict(item, slug=slug, section='art', name=item['title'], url=f'/gallery/{slug}/', link=href(item.get('link'))))
    for item in projects + gallery:
        detail(item)
    index_page(profile, projects, gallery)
    shell = SOURCE / 'experience.html'
    if shell.exists():
        emit('/', page('The Archive', shell.read_text(encoding='utf-8'), 'reel',
                       '<script type="module" src="/ui/reel.js"></script>'))
    shutil.copytree(SOURCE / 'ui', OUT / 'ui', dirs_exist_ok=True)
    print(f'Built {len(projects)} project and {len(gallery)} gallery pages with {len(profile["credentials"])} records.')


if __name__ == '__main__':
    main()
