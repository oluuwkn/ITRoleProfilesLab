(function(){
const D=window.SURVEY_DATA;
const I=window.I18N;
const tr=(key,values)=>I.t(key,values);
I.init();
const ROLE={fullstack:'Fullstack',backend:'Backend',frontend:'Frontend',desktop:'Desktop',mobile:'Mobile',ml_engineer:'AI/ML',embedded:'Embedded'};
let CAT,scopeItems,thItems,names;
const METH={frequency:'p',ratio:'L',log:'Slog',sqrt:'Sroot',linear:'Slin'};
const MKEYS=['frequency','ratio','log','sqrt','linear'];
const methodHTML=m=>({log:'S<sub>log</sub>',sqrt:'S<sub>root</sub>',linear:'S<sub>lin</sub>'}[m]||METH[m]);
const TH=[0.01,0.025,0.04,0.05,0.10];
const $=id=>document.getElementById(id);
const fmt=(x,d=3)=>x==null||isNaN(x)?'-':(I.language==='ru'?x.toFixed(d).replace('.',','):x.toFixed(d));
const pct=(x,d=1)=>x==null||isNaN(x)?'-':fmt(x*100,d)+'%';
const nf=n=>n.toLocaleString(I.locale);
function opts(sel,items,val){sel.innerHTML=items.map(([v,t])=>`<option value="${v}"${v==val?' selected':''}>${t}</option>`).join('')}
const roleItems=D.roles.map(r=>[r,ROLE[r]]);

//facts
const A=D.audit;const resp=Object.fromEntries(D.resp.map(r=>[r.role,r]));
const roleN=D.roles.reduce((s,r)=>s+resp[r].n_total,0);
function renderFacts(){
  $('facts').innerHTML=[[nf(A.shape[0]),tr('facts.records')],[nf(roleN),tr('facts.respondents')],['228 → 619',tr('facts.pairs')],[nf(A.complete_cases),tr('facts.complete')]].map(([n,label])=>`<div class="fact"><div class="n">${n}</div><div class="t">${label}</div></div>`).join('');
}

//routing
const views=['overview','profiles','thresholds','methods','stability','data'];
function route(scroll=true){const h=(location.hash||'#overview').slice(1);const v=views.includes(h)?h:'overview';
  document.querySelectorAll('[data-view]').forEach(s=>s.hidden=s.id!=='v-'+v);
  document.querySelectorAll('#nav a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+v)&&a.setAttribute('aria-current','page'));
  $('crumb').textContent=names[v];if(scroll)window.scrollTo(0,0)}
window.addEventListener('hashchange',()=>route());

//PROFILES
function rankMin(vals){const s=[...vals].sort((a,b)=>b-a);return vals.map(v=>1+s.findIndex(x=>x===v))}
function renderProfiles(){
  const role=$('p-role').value,cat=$('p-cat').value,den=$('p-den').value,co=$('p-co').value,t=+$('p-t').value,sort=$('p-sort').value;
  let bg=$('p-bg').value;
  const compl=co==='complete';$('p-den').disabled=compl;$('p-bg').disabled=compl;
  const key=compl?'complete|p|inclusive':`full|${den}|${bg}`;const usedDen=compl?'p':den;
  const arr=D.cond[key][role];const rows=[];
  arr.forEach((v,i)=>{if(!v)return;const [ci,name]=D.techs[i];const c=D.cats[ci];if(cat!=='all_categories'&&c!==cat)return;
    const fr=v[0],L=v[1];if(fr<t||L==null)return;
    rows.push({i,name,c,freq:fr,ratio:L,log:fr*Math.log1p(L),sqrt:fr*Math.sqrt(L),lin:fr*L})});
  const r=rankMin(rows.map(x=>x[sort]));rows.forEach((x,j)=>x.rank=r[j]);rows.sort((a,b)=>a.rank-b.rank||a.name.localeCompare(b.name));
  const bootOK=key==='full|p|inclusive'&&cat==='all_categories';const mkey={freq:'frequency',ratio:'ratio',log:'log',sqrt:'sqrt',lin:'linear'}[sort];
  const maxL=Math.max(2,...rows.map(x=>x.ratio));const sym=usedDen==='p'?'p':'f';
  const head=`<tr><th class="l">#</th><th class="l">${tr('table.technology')}</th>${cat==='all_categories'?`<th class="l">${tr('table.category')}</th>`:''}<th class="${sort==='freq'?'sortcol':''}">${sym}</th><th class="${sort==='ratio'?'sortcol':''}">L</th><th class="${sort==='log'?'sortcol':''}">S<sub>log</sub></th><th class="${sort==='sqrt'?'sortcol':''}">S<sub>root</sub></th><th class="${sort==='lin'?'sortcol':''}">S<sub>lin</sub></th>${bootOK?`<th title="${tr('profile.bootstrapTitle')}">${tr('profile.bootstrapHeader')}</th>`:''}</tr>`;
  const body=rows.map(x=>`<tr><td class="l">${x.rank}</td><td class="name">${x.name}</td>${cat==='all_categories'?`<td class="l cat">${CAT[x.c]}</td>`:''}<td>${pct(x.freq)}<span class="ruler"><i style="width:${Math.min(100,x.freq*100)}%"></i></span></td><td>${fmt(x.ratio,2)}<span class="lmark"><span class="one" style="left:${100/maxL}%"></span><span class="pt" style="left:${Math.min(100,x.ratio/maxL*100)}%"></span></span></td><td>${fmt(x.log)}</td><td>${fmt(x.sqrt)}</td><td>${fmt(x.lin)}</td>${bootOK?`<td>${pct(D.boot_top10[role][mkey][x.i],1)}</td>`:''}</tr>`).join('');
  $('p-table').innerHTML=`<thead>${head}</thead><tbody>${body||`<tr><td class="l" colspan="9">${tr('profile.empty')}</td></tr>`}</tbody>`;
  const R=resp[role];const Ncat=cat==='all_categories'?null:(compl?null:D.eq[role][cat][0]);
  $('p-summary').innerHTML=`<span>${I.t('profile.selected',{count:nf(rows.length),symbol:sym,threshold:pct(t,t===0.025?1:0)})}</span><span>${I.t('profile.respondents',{count:nf(compl?R.n_complete:R.n_total)})}</span>${Ncat?`<span>${I.t('profile.answerers',{count:nf(Ncat)})}</span>`:''}`;
  $('p-note').textContent=(cat==='all_categories'?I.t('profile.notePooled'):'')+I.t('profile.noteL')+(bootOK?I.t('profile.noteBootstrap'):'');
}
['p-role','p-cat','p-den','p-bg','p-co','p-t','p-sort'].forEach(id=>$(id).addEventListener('change',renderProfiles));

//THRESHOLDS
function renderThresholds(){
  const t=Math.max(0.005,(+$('t-val').value||4)/100);
  let pf=0,pp=0;D.roles.forEach(r=>{D.cond['full|f|inclusive'][r].forEach(v=>{if(v&&v[0]>=t)pf++});D.cond['full|p|inclusive'][r].forEach(v=>{if(v&&v[0]>=t)pp++})});
  $('t-summary').innerHTML=`<span>${I.t('threshold.pairsF',{threshold:fmt(t*100,1)+'%',count:nf(pf)})}</span><span>${I.t('threshold.pairsP',{threshold:fmt(t*100,1)+'%',count:nf(pp)})}</span>`;
  const rows=D.roles.map(r=>`<tr><td class="l">${ROLE[r]}</td>${D.cats.map(c=>{const [N,M]=D.eq[r][c];const m=M/N;return `<td>${fmt(m,2)} / ${pct(t*m)}</td>`}).join('')}</tr>`).join('');
  const all=`<tr><td class="l"><b>${I.t('threshold.allRespondents')}</b></td>${D.cats.map(c=>{const [N,M]=D.eq_all[c];const m=M/N;return `<td>${fmt(m,2)} / ${pct(t*m)}</td>`}).join('')}</tr>`;
  $('t-table').innerHTML=`<thead><tr><th class="l">${I.t('table.role')}</th>${D.cats.map(c=>`<th>${CAT[c]}</th>`).join('')}</tr></thead><tbody>${rows}${all}</tbody>`;
}
$('t-val').addEventListener('input',renderThresholds);

//METHODS
function heat(v){if(v==null)return '';const a=Math.max(0,Math.min(1,(v+1)/2));return `background:color-mix(in srgb,var(--accent) ${Math.round(a*a*70)}%,var(--heat0));color:${a>0.8?'#fff':'inherit'}`}
function renderMethods(){
  const r=$('m-role').value,sc=$('m-scope').value,t=$('m-t').value,ci=+$('m-coef').value;let n=null;
  const rows=MKEYS.map(a=>`<tr><td class="l">${methodHTML(a)}</td>${MKEYS.map(b=>{if(a===b)return `<td class="v" style="${heat(1)}">1</td>`;
    const k1=`${r}|${sc}|${+t}|${a}|${b}`,k2=`${r}|${sc}|${+t}|${b}|${a}`;const v=D.corr[k1]||D.corr[k2];if(v)n=v[2];const x=v?v[ci]:null;return `<td class="v" style="${heat(x)}">${fmt(x,3)}</td>`}).join('')}</tr>`).join('');
  $('m-table').innerHTML=`<thead><tr><th class="l"></th>${MKEYS.map(m=>`<th>${methodHTML(m)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody>`;
  $('m-n').textContent=n!=null?tr('methods.size',{count:nf(n)}):'';
  const items=(sc==='all_categories'?['all_categories',...D.cats]:[sc]).map(s=>{const v=D.vardec[`${r}|${s}`];if(!v)return '';const tot=Math.abs(v[0])+Math.abs(v[1])+Math.abs(v[2]);
    return `<div style="margin:10px 0"><div style="display:flex;flex-wrap:wrap;gap:4px 10px;justify-content:space-between;font-size:13px"><span>${s==='all_categories'?tr('scope.allShort'):CAT[s]} (n=${v[3]})</span><span class="cat">p ${fmt(v[0],2)} · L ${fmt(v[1],2)} · cov ${fmt(v[2],2)}</span></div><div class="stack"><span style="width:${Math.abs(v[0])/tot*100}%;background:var(--accent)"></span><span style="width:${Math.abs(v[1])/tot*100}%;background:#14B8A6"></span><span style="width:${Math.abs(v[2])/tot*100}%;background:#F59E0B"></span></div></div>`}).join('');
  $('m-var').innerHTML=items;
}
['m-role','m-scope','m-t','m-coef'].forEach(id=>$(id).addEventListener('change',renderMethods));

//STABILITY
function heat01(v){if(v==null)return '';return `background:color-mix(in srgb,var(--accent) ${Math.round(v*v*72)}%,var(--heat0));color:${v>0.82?'#fff':'inherit'}`}
function renderStability(){
  const sc=$('s-scope').value,mi=+$('s-metric').value;
  const rows=D.roles.map(r=>`<tr><td class="l">${ROLE[r]}</td>${MKEYS.map(m=>{const v=D.retention[`${r}|${sc}|${m}`];const x=v?v[mi]:null;return `<td class="v" style="${heat01(x)}">${mi===0?pct(x,1):fmt(x,3)}</td>`}).join('')}</tr>`).join('');
  $('s-table').innerHTML=`<thead><tr><th class="l">${tr('table.role')}</th>${MKEYS.map(m=>`<th>${methodHTML(m)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody>`;
  const m=$('d-method').value,ds=$('d-scope').value;
  const g=(e,r)=>D.design[`${e}|${r}|${ds}|${m}`];
  const drows=D.roles.map(r=>{const b=g('background_excluded',r),c=g('complete_cases_own_sets',r);return `<tr><td class="l">${ROLE[r]}</td><td>${fmt(b&&b[0],4)}</td><td>${fmt(b&&b[1],3)}</td><td>${nf(resp[r].n_complete)}</td><td>${fmt(c&&c[0],4)}</td><td>${fmt(c&&c[1],3)}</td><td>${fmt(c&&c[2],3)}</td></tr>`}).join('');
  $('d-table').innerHTML=`<thead><tr><th class="l">${tr('table.role')}</th><th>${tr('stability.excludedRho')}</th><th>${tr('stability.excludedJ')}</th><th>${tr('stability.completeCount')}</th><th>${tr('stability.completeRho')}</th><th>${tr('stability.top10J')}</th><th>${tr('stability.setJ')}</th></tr></thead><tbody>${drows}</tbody>`;
}
['s-scope','s-metric','d-method','d-scope'].forEach(id=>$(id).addEventListener('change',renderStability));

//AUDIT
function renderAudit(){
$('audit').innerHTML=`<table><tbody>
<tr><td class="l">${tr('audit.file')}</td><td class="l">${tr('audit.fileValue',{rows:nf(A.shape[0]),columns:nf(A.shape[1])})}</td></tr>
<tr><td class="l">SHA-256</td><td class="l" style="white-space:normal;word-break:break-all"><code>${A.csv_sha256}</code></td></tr>
<tr><td class="l">${tr('audit.unique')}</td><td class="l">${tr('audit.uniqueValue',{count:nf(A.response_id_unique),duplicates:nf(A.duplicate_rows)})}</td></tr>
<tr><td class="l">${tr('audit.missing')}</td><td class="l">${tr('audit.missingValue',{count:nf(A.devtype_missing)})}</td></tr>
<tr><td class="l">${tr('audit.discrepancy')}</td><td class="l">${tr('audit.discrepancyValue',{count:nf(A.official_website_n),difference:nf(A.website_difference)})}</td></tr>
<tr><td class="l">${tr('audit.reproduction')}</td><td class="l">${tr('audit.reproductionValue',{count:nf(A.legacy.computed_pairs),error:A.legacy.max_weight_error.toExponential(2).replace('.',I.language==='ru'?',':'.')})}</td></tr>
<tr><td class="l">${tr('audit.versions')}</td><td class="l">Python ${A.versions.python}, NumPy ${A.versions.numpy}, pandas ${A.versions.pandas}, SciPy ${A.versions.scipy}</td></tr>
</tbody></table>`;
}

function refreshLanguage(){
  CAT=Object.fromEntries(D.cats.map(c=>[c,tr('category.'+c)]));
  names=Object.fromEntries(views.map(view=>[view,tr('nav.'+view)]));
  scopeItems=[['all_categories',tr('scope.all')],...D.cats.map(c=>[c,CAT[c]])];
  thItems=TH.map(value=>[value,pct(value,value===0.025?1:0)]);
  const fill=(id,items,fallback)=>opts($(id),items,$(id).value||fallback);
  fill('p-role',roleItems,'backend');
  fill('p-cat',scopeItems.map(([value,label])=>[value,value==='all_categories'?tr('scope.allShort'):label]),'databases');
  fill('p-t',thItems,0.04);
  fill('m-role',roleItems,'backend');fill('m-scope',scopeItems,'languages');fill('m-t',thItems,0.04);
  fill('p-sort',[['freq',tr('rule.frequency')],['ratio',tr('rule.ratio')],['log',tr('rule.log')],['sqrt',tr('rule.sqrt')],['lin',tr('rule.linear')]],'log');
  fill('s-scope',scopeItems,'all_categories');fill('d-method',MKEYS.map(m=>[m,tr('rule.'+m)]),'log');fill('d-scope',scopeItems,'all_categories');
  renderFacts();renderProfiles();renderThresholds();renderMethods();renderStability();renderAudit();route(false);
}
window.addEventListener('languagechange',refreshLanguage);
refreshLanguage();
})();
