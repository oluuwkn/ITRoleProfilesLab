"""Rebuild control-B manuscript summaries from saved aggregates; Python standard library only."""
from pathlib import Path
from collections import defaultdict
from statistics import median
import argparse,csv,json

def read(path):
 with path.open(encoding='utf-8',newline='') as f:return list(csv.DictReader(f))
def write(path,rows):
 with path.open('w',encoding='utf-8',newline='') as f:
  writer=csv.DictWriter(f,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
def main():
 root=Path(__file__).resolve().parent
 ap=argparse.ArgumentParser(description=__doc__)
 ap.add_argument('--comparison',type=Path,default=root/'results/control_comparison.csv')
 ap.add_argument('--out',type=Path,default=root/'derived');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 b=[x for x in read(a.comparison) if x['design']=='control_B_answerers'];assert len(b)==84
 groups=defaultdict(list);details=[]
 for row in b:
  x=dict(row);observed=float(x['observed_spearman']);lower=float(x['spearman_lower']);mid=float(x['spearman_median'])
  x['below_lower_quantile']=observed<lower;x['observed_minus_control_median']=observed-mid;x['observed_minus_lower_quantile']=observed-lower
  details.append(x);groups[x['role'],x['method']].append(x)
 effects=[]
 for (role,method),rows in sorted(groups.items()):
  assert len(rows)==4
  minimum=min(rows,key=lambda x:float(x['observed_spearman']))
  effects.append({'role':role,'method':method,'below_count':sum(x['below_lower_quantile'] for x in rows),
   'median_delta':median(x['observed_minus_control_median'] for x in rows),
   'minimum_observed_scope':minimum['scope'],'minimum_observed_rho':float(minimum['observed_spearman']),
   'corresponding_lower_quantile':float(minimum['spearman_lower'])})
 by={(x['role'],x['method']):x for x in effects};table=[]
 for role in ['fullstack','backend','frontend','desktop','mobile','ml_engineer','embedded']:
  row={'role':role}
  for method,label in [('frequency','p'),('ratio','L'),('log','Slog')]:
   x=by[role,method];row['B_lower_tail_count_'+label]=x['below_count'];row['median_delta_'+label]=x['median_delta']
  table.append(row)
 totals={m:sum(x['below_count'] for x in effects if x['method']==m) for m in ['frequency','ratio','log']}
 summary={'comparisons_B':len(b),'role_method_groups':len(effects),'below_lower_quantile_counts':totals,
  'absolute_median_delta_below_003':sum(abs(x['median_delta'])<.03 for x in effects),
  'delta_definition':'observed_spearman - spearman_median',
  'flag_definition':'observed_spearman < spearman_lower; lower is the 2.5% control quantile',
  'interpretation':'Descriptive dependent comparisons; no global significance claim.'}
 assert totals=={'frequency':9,'ratio':2,'log':6}
 assert summary['absolute_median_delta_below_003']==19
 write(a.out/'Table_IV_control_B.csv',table);write(a.out/'final_control_B_effects.csv',details)
 write(a.out/'final_control_B_role_effects.csv',effects)
 (a.out/'control_summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
 print(json.dumps(summary,indent=2))
if __name__=='__main__':main()
