"""Summarise an English Google Search Console performance ZIP, entirely offline.
Usage: python scripts/search-discovery-report.py export.zip report.md
No credentials, network requests or participant data are used.
"""
import csv, io, re, sys, zipfile
from pathlib import Path
from urllib.parse import urlparse
GUIDES={'crisis-command-vs-mun','prepare-for-crisis-command','five-person-cabinet'}
def rows(z, filename):
    matches=[n for n in z.namelist() if Path(n).name.lower()==filename.lower()]
    if len(matches)!=1: raise ValueError('Expected one '+filename+' in the English Search Console export')
    return list(csv.DictReader(io.StringIO(z.read(matches[0]).decode('utf-8-sig'))))
def count(r,k): return int(r[k].replace(',',''))
def safe(s): return s.replace('|','\\|').replace('\n',' ')
def summarise(source):
    with zipfile.ZipFile(source) as z:
        queries=rows(z,'Queries.csv'); pages=rows(z,'Pages.csv'); chart=rows(z,'Chart.csv')
    groups={'Brand queries':[0,0],'Other visible queries':[0,0]}
    for r in queries:
        key='Top queries' if 'Top queries' in r else 'Query'
        brand=bool(re.search(r'(?i)\b[ée]lan\b',r[key]))
        g=groups['Brand queries' if brand else 'Other visible queries']
        g[0]+=count(r,'Clicks');g[1]+=count(r,'Impressions')
    clicks=sum(count(r,'Clicks') for r in chart);impressions=sum(count(r,'Impressions') for r in chart)
    dates=sorted(r['Date'] for r in chart)
    out=['# Élan search discovery baseline',f'Export period: {dates[0]} to {dates[-1]}.',f'Total search clicks: {clicks}. Total impressions: {impressions}.',
    'These are Search Console search metrics, not total website visits or registrations. Query rows omit some searches; their totals do not describe every click. “Other visible queries” can include personal names and irrelevant searches, not only new prospective participants.',
    '| Visible query group | Clicks | Impressions |','|---|---:|---:|']
    out += [f'| {k} | {v[0]} | {v[1]} |' for k,v in groups.items()]
    out += ['','## Priority pages','| Page | Clicks | Impressions |','|---|---:|---:|']
    selected={'flagship','next-edition','crisis-preview','schools','join-oc-2027'}|GUIDES
    seen=set()
    for r in pages:
        key='Top pages' if 'Top pages' in r else 'Page'
        path=urlparse(r[key]).path.strip('/').removesuffix('.html')
        if path in selected:
            seen.add(path);out.append(f'| {safe(r[key])} | {count(r,"Clicks")} | {count(r,"Impressions")} |')
    out += [f'| /{p} | Not present in export | Not present in export |' for p in sorted(selected-seen)]
    out += ['','Absence from this export does not prove a URL is unindexed. The three new guides were not published during this baseline.',
    '','## Visible discovery-query candidates','| Query | Clicks | Impressions |','|---|---:|---:|']
    candidates=[]
    for r in queries:
        q=r.get('Top queries',r.get('Query',''))
        if not re.search(r'(?i)\b[ée]lan\b',q) and re.search(r'(?i)\b(mun|summit|diplomacy|simulation|student|leadership|conference)\b',q):candidates.append((q,r))
    out += [f'| {safe(q)} | {count(r,"Clicks")} | {count(r,"Impressions")} |' for q,r in candidates]
    if not candidates:out += ['| No matching visible queries in this export | — | — |']
    out += ['','Compare equivalent date ranges after publication. Record the deployment date separately. Do not infer source-level registrations by dividing all enquiries by Google clicks: the datasets are not linked.']
    return '\n\n'.join(out[:4])+'\n\n'+'\n'.join(out[4:])+'\n'
if __name__=='__main__':
    if len(sys.argv)!=3:raise SystemExit(__doc__)
    Path(sys.argv[2]).write_text(summarise(sys.argv[1]))
