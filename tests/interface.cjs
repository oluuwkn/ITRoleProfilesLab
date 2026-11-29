const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const repo=path.resolve(__dirname,'..');
const artifacts=path.join(__dirname,'artifacts');fs.mkdirSync(artifacts,{recursive:true});
const checks=[],errors=[];
function ok(name){checks.push(name);console.log('PASS',name);}
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(pathname.endsWith('favicon.ico')){res.writeHead(204);return res.end();}
 const old=pathname.startsWith('/baseline/');let relative=pathname.replace(/^\/baseline\//,'/').replace(/^\//,'')||'index.html';
 const base=old&&relative!=='data.js'?path.join(__dirname,'baseline'):repo;const file=path.resolve(base,relative);
 if(!file.startsWith(base+path.sep)){res.writeHead(403);return res.end();}
 fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);return res.end();}res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8');res.end(data);});
});
async function filters(page,settings){await page.evaluate(settings=>{for(const[id,value]of Object.entries(settings)){const el=document.getElementById(id);el.value=String(value);el.dispatchEvent(new Event(id==='t-val'?'input':'change',{bubbles:true}));}},settings);}
async function snapshot(page){return page.evaluate(()=>{
 const cat=document.getElementById('p-cat').value==='all_categories';
 const vals=id=>[...document.querySelectorAll('#'+id+' tbody tr')].map(tr=>[...tr.cells].map((td,i)=>id==='d-table'&&i===3?td.textContent.replace(/[\s,]/g,''):td.textContent.trim().replace(/,/g,'.')));
 return {profile:vals('p-table').map(row=>cat?[...row.slice(0,2),...row.slice(3)]:row),thresholds:vals('t-table').map(row=>row.slice(1)),methods:vals('m-table'),stability:vals('s-table'),reference:vals('d-table')};
});}
async function selected(page){return page.locator('select,input').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>[n.id,n.value])));}
async function main(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.ITROLE_BROWSER_PATH?{executablePath:process.env.ITROLE_BROWSER_PATH}:{channel:'msedge'})});
 try{
  const context=await browser.newContext({locale:'ru-RU',viewport:{width:1440,height:1000}});
  await context.route(/fonts\.(googleapis|gstatic)\.com/,route=>route.abort());
  context.on('page',page=>page.on('pageerror',error=>errors.push(error.message)));
  const page=await context.newPage(),base=await context.newPage();
  await page.goto(url+'/?lang=ru');await base.goto(url+'/baseline/');
  await page.waitForSelector('#p-table tbody tr',{state:'attached'});assert.equal(await page.locator('html').getAttribute('lang'),'ru');
  assert.equal(await page.locator('script[src^="loc_ru_en.js"]').count(),1);assert.equal(await page.locator('script[src^="i18n.js"]').count(),0);
  assert.deepEqual(await snapshot(page),await snapshot(base));ok('Russian table values match the original site');
  const configurations=[
   {'p-role':'embedded','p-cat':'all_categories','p-t':.025,'p-sort':'ratio'},
   {'p-role':'frontend','p-cat':'languages','p-den':'f','p-bg':'excluded','p-sort':'sqrt'},
   {'p-role':'mobile','p-cat':'web','p-co':'complete','p-t':.01,'p-sort':'lin'},
   {'p-role':'desktop','p-cat':'databases','p-co':'full','p-den':'p','p-bg':'inclusive','p-t':.04,'p-sort':'freq'},
   {'p-role':'ml_engineer','p-cat':'cloud_tools','p-t':.1,'m-role':'frontend','m-scope':'databases','m-t':.025,'m-coef':1},
   {'s-scope':'languages','s-metric':1,'d-method':'ratio','d-scope':'databases','t-val':5.5}
  ];
  for(const [i,config]of configurations.entries()){
   await filters(page,config);await filters(base,config);assert.deepEqual(await snapshot(page),await snapshot(base));
   const before=await selected(page);await page.locator('[data-language="en"]').click();
   assert.deepEqual(await selected(page),before);assert.deepEqual(await snapshot(page),await snapshot(base));
   await page.locator('[data-language="ru"]').click();assert.deepEqual(await selected(page),before);
   ok('Filters and numerical results survive language changes: scenario '+(i+1));
  }
  await page.evaluate(()=>location.hash='#profiles');await page.waitForFunction(()=>!document.getElementById('v-profiles').hidden);
  await page.locator('[data-language="en"]').click();assert.equal(new URL(page.url()).hash,'#profiles');
  assert.equal(await page.locator('#crumb').innerText(),'Role profiles');
  assert.equal(await page.locator('[data-language="en"]').getAttribute('aria-pressed'),'true');
  assert.match(await page.title(),/Robustness/);assert.match(await page.locator('meta[name="description"]').getAttribute('content'),/Research companion/);
  for(const view of ['overview','profiles','thresholds','methods','stability','data']){
   await page.locator('#nav a[href="#'+view+'"]').click();
   const text=await page.locator('body').innerText();assert(!/[А-Яа-яЁё]/.test(text),'Untranslated text in '+view+': '+text.match(/.{0,30}[А-Яа-яЁё].{0,60}/g));
   assert(!/\{(?:count|threshold|error|difference|symbol|rows|columns)\}/.test(text),'Unexpanded placeholders in '+view);
   ok('English text, including generated content: '+view);
  }
  await filters(page,{'p-co':'full','p-den':'p','p-bg':'inclusive','p-cat':'all_categories','p-t':.04});
  await page.locator('#nav a[href="#profiles"]').click();
  assert.match(await page.locator('#p-table th[title]').getAttribute('title'),/Proportion of bootstrap/);ok('Bootstrap tooltip translated');
  const empty=await page.evaluate(()=>{
   const d=SURVEY_DATA;for(const role of d.roles)for(const cat of d.cats){const rows=d.cond['full|f|inclusive'][role].filter((v,i)=>v&&d.cats[d.techs[i][0]]===cat&&v[0]>=.1&&v[1]!=null);if(!rows.length)return{role,cat};}
  });
  assert(empty);await filters(page,{'p-role':empty.role,'p-cat':empty.cat,'p-den':'f','p-t':.1});
  assert.match(await page.locator('#p-table tbody').innerText(),/No technologies pass/);ok('Empty-result message translated');
  await page.reload();assert.equal(await page.locator('html').getAttribute('lang'),'en');
  await page.goto(url+'/#stability');assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.equal(await page.locator('#crumb').innerText(),'Robustness');ok('Language persists after reload and on a new URL');
  await page.goto(url+'/?lang=ru#methods');assert.equal(await page.locator('html').getAttribute('lang'),'ru');ok('Explicit URL language overrides saved choice');
  await page.goto(url+'/?lang=en#overview');await page.screenshot({path:path.join(artifacts,'english-desktop.png'),fullPage:true});
  await context.close();
  for(const[locale,expected]of [['en-US','en'],['ru-RU','ru'],['fr-FR','ru']]){
   const c=await browser.newContext({locale});await c.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url+'/');assert.equal(await p.locator('html').getAttribute('lang'),expected);await c.close();
  }ok('First-visit browser preference and fallback');
  const blocked=await browser.newContext({locale:'ru-RU'});await blocked.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage denied','SecurityError');}}));
  const blockedPage=await blocked.newPage();blockedPage.on('pageerror',e=>errors.push(e.message));await blockedPage.goto(url+'/?lang=en');await blockedPage.locator('[data-language="ru"]').click();assert.equal(await blockedPage.locator('html').getAttribute('lang'),'ru');await blocked.close();ok('Language switching works when storage is blocked');
  const mobile=await browser.newContext({locale:'en-US',viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1});
  await mobile.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());const mp=await mobile.newPage();mp.on('pageerror',e=>errors.push(e.message));await mp.goto(url+'/?lang=en');
  await filters(mp,{'m-scope':'all_categories'});
  for(const view of ['overview','profiles','thresholds','methods','stability','data']){
   await mp.evaluate(v=>{location.hash='#'+v;},view);await mp.waitForFunction(v=>!document.getElementById('v-'+v).hidden,view);
   const size=await mp.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
   assert(size.scroll<=mp.viewportSize().width+1,'Mobile page overflows in '+view+': '+JSON.stringify(size));
  }ok('All six English views fit a mobile viewport');
  await mp.evaluate(()=>location.hash='#overview');await mp.screenshot({path:path.join(artifacts,'english-mobile.png'),fullPage:true});await mobile.close();
  assert.deepEqual(errors,[]);ok('No uncaught browser errors');
 }finally{await browser.close();server.close();}
 fs.writeFileSync(path.join(artifacts,'checks.json'),JSON.stringify({passed:checks.length,checks},null,2));
}
main().catch(error=>{console.error(error);server.close();process.exitCode=1;});
