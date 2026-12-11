"""Package full source and portable game; exclude credentials and generated caches."""
from pathlib import Path
import hashlib,zipfile
root=Path(__file__).resolve().parent.parent
parent=root.parent
out=parent/'Elan-Crisis-Command-Admin-Control.zip'
excluded={'node_modules','dist','.git','.wrangler','__pycache__','.next'}
blocked={'.dev.vars','.env','.env.local','.local-build-hash','.local-install-hash'}
files={}
for p in sorted(root.rglob('*')):
 if not p.is_file() or any(part in excluded for part in p.relative_to(root).parts):continue
 if p.name in blocked or p.suffix in {'.log','.pyc'}:continue
 if p.name.startswith('.env.') and not p.name.endswith('.example'):continue
 files['elan-crisis-command/'+p.relative_to(root).as_posix()]=p.read_bytes()
for name in ['Elan-Crisis-Command-Open-and-Play.html','START-HERE.txt']:
 files[name]=(parent/name).read_bytes()
required=['app/AdminConsole.tsx','lib/game/admin.ts','tests/admin.test.ts','app/ResponsePreview.tsx','tests/response-preview.test.ts','lib/game/briefing.ts','app/CabinetBriefing.tsx','tests/briefing.test.ts','lib/game/mutualAid.ts','app/MutualAid.tsx','tests/mutual-aid.test.ts','package.json','package-lock.json','wrangler.jsonc','.github/workflows/deploy.yml','lib/game/regional.ts','lib/game/scenarios.ts','app/ScenarioEditor.tsx','tests/scenarios.test.ts','lib/game/checkpoints.ts','app/RegionalCommand.tsx','docs/backlog/IMPLEMENTATION-STATUS.csv']
assert all('elan-crisis-command/'+p in files for p in required)
assert sum(n.startswith('elan-crisis-command/drizzle/') and n.endswith('.sql') for n in files)>=4
assert any(n.endswith('elan-logo-full.png')for n in files)
manifest=''.join(hashlib.sha256(data).hexdigest()+'  '+name+'\n'for name,data in sorted(files.items()))
files['SHA256SUMS.txt']=manifest.encode()
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=9)as z:
 for name,data in files.items():z.writestr(name,data)
with zipfile.ZipFile(out)as z:
 assert z.testzip() is None
 for name,data in files.items():assert z.read(name)==data
 assert not any('/node_modules/' in n or '/.wrangler/' in n or n.endswith('/.dev.vars')for n in z.namelist())
print(f'{out}\n{len(files)} files; {out.stat().st_size:,} bytes; CRC and byte checks passed')
