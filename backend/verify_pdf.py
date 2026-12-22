from pathlib import Path
from types import SimpleNamespace
from app.reports import render_report
from app.engine import DIAGNOSES,TREES
import pymupdf
folder=Path('qa');folder.mkdir(exist_ok=True)
row=SimpleNamespace(problem_name='DNS resolution problems',created_at='2026-11-14T12:00:00+00:00',resolution='unresolved',answers=[{'order':1,'question_text':TREES['dns']['nodes']['q0']['text'],'option_text':'Yes'}],result=DIAGNOSES['dns_0'])
(folder/'report-test.pdf').write_bytes(render_report(row))
doc=pymupdf.open(folder/'report-test.pdf')
for i,page in enumerate(doc): page.get_pixmap(matrix=pymupdf.Matrix(1.3,1.3)).save(str(folder/f'report-test-{i}.png'))
print('Rendered',len(doc),'page(s)')
