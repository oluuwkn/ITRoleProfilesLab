"""Recompute cutoff, retention and rank-correlation summaries from saved aggregates."""
from pathlib import Path
from collections import defaultdict
from statistics import mean,correlation
import csv,gzip,json,argparse,math

METHODS=['frequency','ratio','log','sqrt','linear']
def read(path):
 opener=gzip.open if path.suffix=='.gz' else open
 with opener(path,'rt',encoding='utf-8',newline='') as f:return list(csv.DictReader(f))
def write(path,rows):
 with path.open('w',encoding='utf-8',newline='') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
def ranks(values):
 order=sorted(range(len(values)),key=values.__getitem__);out=[None]*len(values);i=0
 while i<len(order):
  j=i+1
  while j<len(order) and values[order[j]]==values[order[i]]:j+=1
  for k in order[i:j]:out[k]=(i+1+j)/2
  i=j
 return out
def rho(a,b):return correlation(ranks(a),ranks(b))
def main():
 root=Path(__file__).resolve().parent;ap=argparse.ArgumentParser(description=__doc__)
 ap.add_argument('--results',type=Path,default=root/'results');ap.add_argument('--out',type=Path,default=root/'derived_robustness')
 args=ap.parse_args();P=args.results;O=args.out;O.mkdir(parents=True,exist_ok=True)
 selected=[x for x in read(P/'scores_full_precision.csv') if x['cohort']=='full' and x['denominator']=='p' and x['background']=='inclusive' and float(x['frequency'])>=.04]
 profiles=defaultdict(list)
 for x in selected:
  profiles[x['role'],'all_categories'].append(x);profiles[x['role'],x['category']].append(x)
 boots=defaultdict(list)
 for row in read(P/'bootstrap_metrics.csv.gz'):
  boots[row['role'],row['scope'],row['method']].append(float(row['top10_jaccard']))
 boundary=[];leaders=[]
 for (role,scope),rows in sorted(profiles.items()):
  for method in METHODS:
   values=sorted([float(x[method]) for x in rows],reverse=True);cut=values[min(9,len(values)-1)]
   top=[x for x in rows if float(x[method])>=cut];minimum=min(float(x['frequency']) for x in top)
   b=boots[role,scope,method];assert len(b)==1000
   boundary.append({'role':role,'scope':scope,'method':method,'n':len(rows),'top_size':len(top),
    'relative_gap':(values[9]-values[10])/cut if len(values)>10 and cut>0 else math.nan,
    'exact_retention':sum(math.isclose(x,1,rel_tol=1e-5,abs_tol=1e-8) for x in b)/len(b),
    'mean_J':mean(b)})
   if scope!='all_categories':leaders.append({'role':role,'category':scope,'method':method,'min_p':minimum,'condition':minimum>=.10})
 within=[x for x in boundary if x['scope']!='all_categories'];pooled=[x for x in boundary if x['scope']=='all_categories']
 assert len(within)==140 and len(pooled)==35
 by_rule=[];rank_gap=[];rank_ret=[]
 for method in METHODS:
  g=[x for x in within if x['method']==method];a=[x['relative_gap'] for x in g];b=[x['exact_retention'] for x in g]
  by_rule.append({'method':method,'n':len(g),'spearman':rho(a,b)});rank_gap.extend(ranks(a));rank_ret.extend(ranks(b))
 summary={'gap_rho_pooled':rho([x['relative_gap'] for x in pooled],[x['exact_retention'] for x in pooled]),
 'gap_rho_within':rho([x['relative_gap'] for x in within],[x['exact_retention'] for x in within]),
 'gap_rho_ranked_within_rules':rho(rank_gap,rank_ret),
 'baseline_threshold_condition_counts':{m:sum(x['condition'] for x in leaders if x['method']==m) for m in METHODS}}
 assert summary['baseline_threshold_condition_counts']=={'frequency':23,'ratio':1,'log':20,'sqrt':21,'linear':18}
 assert abs(summary['gap_rho_ranked_within_rules']-.591871051003644)<1e-12
 write(O/'boundary_and_stability_recomputed.csv',boundary);write(O/'gap_within_methods_recomputed.csv',by_rule)
 write(O/'threshold_baseline_leaders_recomputed.csv',leaders)
 (O/'summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8');print(json.dumps(summary,indent=2))
if __name__=='__main__':main()
