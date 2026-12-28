"""Discover only static dependencies of protected workspace entry points."""
import re
from pathlib import Path

ENTRIES = {'/assets/app.js', '/assets/app-home.js', '/assets/team-panel.js'}
STATIC_IMPORT = re.compile(r'''(?:^|[;\n])\s*(?:import\s+(?:[^;\n]*?\s+from\s+)?|export\s+[^;\n]*?\s+from\s+)["']([^"']+)["']''')

def dependencies(out, entries):
    out = Path(out).resolve()
    found = set()
    def visit(url):
        file = (out / url.lstrip('/')).resolve()
        if not file.is_relative_to(out) or not file.is_file() or url in found:
            return
        found.add(url)
        for match in STATIC_IMPORT.finditer(file.read_text()):
            relative = match.group(1)
            if not relative.startswith('./') and not relative.startswith('../'):
                continue
            child = (file.parent / relative).resolve()
            if child.is_relative_to(out):
                visit('/' + child.relative_to(out).as_posix())
    for entry in sorted(entries):
        visit(entry)
    return sorted(found)

def add_startup_hints(out):
    out = Path(out)
    count = 0
    for page in out.rglob('*.html'):
        body = page.read_text()
        entries = {src for src in re.findall(r'<script\b[^>]*\bsrc=["\']([^"\']+)', body) if src in ENTRIES}
        # site.js starts the account module after its deferred execution.
        if re.search(r'<[^>]+\bdata-app\s*=', body) or 'data-mode="stored-enquiry"' in body:
            entries.add('/assets/app.js')
        if not entries or 'id="elan-startup-hints"' in body:
            continue
        hints = '<meta id="elan-startup-hints" name="elan-startup" content="parallel">'
        hints += ''.join('<link rel="modulepreload" href="'+url+'">' for url in dependencies(out, entries))
        hints += '<link rel="preload" href="/assets/public-config.json" as="fetch" crossorigin>'
        page.write_text(body.replace('</head>', hints+'</head>', 1))
        count += 1
    return count
