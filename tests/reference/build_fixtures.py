from pathlib import Path
import csv,json
T=Path(__file__).resolve().parent
groups={}
with (T/'scores_full_precision.csv').open(encoding='utf-8',newline='') as f:
 for row in csv.DictReader(f):
  if row['cohort']=='full' and row['denominator']=='p' and row['background']=='inclusive' and float(row['frequency'])>=.04:
   groups.setdefault((row['role'],row['category']),[]).append(row)
methods={'freq':'frequency','ratio':'ratio','log':'log','sqrt':'sqrt','lin':'linear'}
out=[]
for (role,category),rows in sorted(groups.items()):
 for key,column in methods.items():
  sorted_values=sorted((float(row[column]) for row in rows),reverse=True)
  expected={row['skill']:{'rank':1+sorted_values.index(float(row[column])),'values':[float(row[c]) for c in ['frequency','ratio','log','sqrt','linear']]} for row in rows}
  out.append({'role':role,'cat':category,'sort':key,'rows':expected})
assert len(out)==140
(T.parent/'fixtures.json').write_text(json.dumps(out),encoding='utf-8')
print('Generated 140 reference scenarios from the saved Python CSV.')
