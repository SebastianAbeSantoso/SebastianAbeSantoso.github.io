"""Run from the site root after npm run build."""
import subprocess
import base64
import json
import mimetypes
from pathlib import Path
import re

def uri(name):
    content = base64.b64encode(Path(name).read_bytes()).decode()
    return "data:" + mimetypes.guess_type(name)[0] + ";base64," + content

files = {p.as_posix(): uri(p.as_posix()) for root in ['assets','art']
         for p in sorted(Path(root).rglob('*')) if p.suffix in ['.png','.jpg','.jpeg','.webp','.bin'] and p.stem not in ['wide','tall']}
css = re.sub(r'url\([\x22\x27]?([^\x22\x27)]+)[\x22\x27]?\)',lambda m:'url('+uri(m[1])+')', Path('styles.css').read_text())
html = Path('index.html').read_text().replace('</head>','<style>'+Path('folio.css').read_text()+'</style></head>')
html = re.sub(r'<link rel="stylesheet" href="styles.css"\s*/?>', lambda _:'<style>'+css+'</style><script>window.FILES='+json.dumps(files)+'</script>', html)
html = re.sub(r'<link rel="preload"[^>]*>', '', html)
for script in ['vendor/three/three.r170.min.js','app.js']:
    js = subprocess.check_output(['node','generate.mjs','--portable']).decode() if script=='app.js' else Path(script).read_text()
    js = js.replace('</script','<\\/script')
    html = html.replace('<script src="'+script+'"></script>','<script>'+js+'</script>')
Path('Drifting-Index.html').write_text(html)
