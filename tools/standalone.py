"""Run from the site root after npm run build."""
import subprocess
import base64
import json
import mimetypes
from pathlib import Path
import re

# Windows does not always register these extensions in its MIME database.
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("font/woff2", ".woff2")

def uri(name):
    content = base64.b64encode(Path(name).read_bytes()).decode()
    return "data:" + mimetypes.guess_type(name)[0] + ";base64," + content

files = {p.as_posix(): uri(p.as_posix()) for root in ['assets','art']
         for p in sorted(Path(root).rglob('*')) if p.suffix in ['.png','.jpg','.jpeg','.webp','.bin'] and p.stem not in ['wide','tall']}
css = re.sub(r'url\([\x22\x27]?([^\x22\x27)]+)[\x22\x27]?\)',lambda m:'url('+uri(m[1])+')', Path('styles.css').read_text(encoding='utf-8'))
html = Path('boat/index.html').read_text(encoding='utf-8').replace('../', '').replace('work.html?from=boat', 'work.html').replace('<button type="button" role="link" data-to="" class="toDesk">Desk</button>', '').replace('</head>','<style>'+Path('folio.css').read_text(encoding='utf-8')+'</style></head>')
# The portable boat has no separate technical site.
html = html.replace('<button type="button" role="link" data-to="tech/">Tech</button>', '')
html = html.replace('app.js?v=editions', 'app.js')
html = re.sub(r'<link rel="stylesheet" href="styles.css"\s*/?>', lambda _:'<style>'+css+'</style><script>window.FILES='+json.dumps(files)+'</script>', html)
html = html.replace('<link rel="stylesheet" href="src/console/controls.css" />', '<style>'+Path('src/console/controls.css').read_text(encoding='utf-8')+'</style>')
html = re.sub(r'<link rel="preload"[^>]*>', '', html)
html = html.replace('<link rel="stylesheet" href="src/laptop/browser.css" />', '<style>'+Path('src/laptop/browser.css').read_text(encoding='utf-8')+'</style>')
for script in ['vendor/three/three.r170.min.js','app.js']:
    js = subprocess.check_output(['node','generate.mjs','--portable']).decode() if script=='app.js' else Path(script).read_text(encoding='utf-8')
    js = js.replace('</script','<\\/script')
    html = html.replace('<script src="'+script+'"></script>','<script>'+js+'</script>')
Path('Drifting-Index.html').write_text(html, encoding='utf-8')
