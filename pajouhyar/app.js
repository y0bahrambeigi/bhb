import {initial,filename,archive,states,stages,types,priorities,albums,track} from './data.js'
import {icon as ic,logo} from './icons.js'
const $=q=>document.querySelector(q), main=$('#main'),modal=$('#modal'),rail=$('#rail'),bar=$('#bar')
const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]))
const fa=v=>String(v).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])
const en=v=>String(v).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/\u200c/g,' ').toLowerCase().trim()
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tehran'})
const date=(v,long=false)=>v?(long?new Date(v+'T12:00:00Z').toLocaleDateString('fa-IR',{weekday:'long'})+'، ':'')+new Date(v+'T12:00:00Z').toLocaleDateString('fa-IR',{day:'numeric',month:'long',year:'numeric'}):'تعیین نشده'
const uid=()=>crypto.randomUUID()
let projects,rev,A,view='home',pid='',f={},term='',busy=false,timer,layout=localStorage.pajouhyarLayout||'cards'
const pages={home:'نمای کلی',task:'کارهای من',date:'مهلت‌ها',result:'نتایج و مقایسه',file:'فایل‌ها و لینک‌ها',note:'یادداشت‌ها و پرسش‌ها',release:'نسخه‌ها و انتشارها'}
const titles={...pages,home:'داشبورد پژوهش · الگوی محلی',task:'مدیریت کارها',result:'مقایسه الگوریتم‌ها و نتایج',search:'نتایج جست‌وجو'}
const colors=['#316bfa','#0cab91','#9057ee']
const current=()=>projects.find(p=>p.id===pid)
const btn=(a,t,i='',cls='',id='',tip='')=>`<button type="button" class="${cls}" data-act="${a}" data-id="${esc(id)}" ${tip?'title="'+esc(tip)+'" aria-label="'+esc(tip)+'"':''}>${i?ic(i,19):''}${t}</button>`
const tiny=(a,i,tip,id='',cls='')=>btn(a,'',i,'tiny '+cls,id,tip)
const options=(a,v)=>Object.entries(a).map(([k,t])=>`<option value="${esc(k)}" ${String(v)===k?'selected':''}>${esc(t)}</option>`).join('')
const pnames=()=>Object.fromEntries(projects.map(p=>[p.id,p.title]))
const select=(key,a,label)=>`<select aria-label="${label}" data-filter="${key}"><option value="">${label}</option>${options(a,f[key])}</select>`
const empty=(msg='موردی برای نمایش وجود ندارد.')=>`<div class="empty">${msg}</div>`
const tag=p=>`<span class="tag a${p.art}">${esc(p.short||p.title)}</span>`
const priority=n=>`<span class="prio p${n}">${ic('flag',16)}${priorities[n]}</span>`
const badge=p=>`<span class="badge s${p.status}">${stages[p.status]}</span>`
const pct=p=>{const t=p.items.filter(i=>i.kind==='task');return t.length?Math.round(t.filter(i=>i.status===2).length/t.length*100):0}
const progress=p=>`<div class="spread small"><span>پیشرفت کارها</span><strong>${fa(pct(p))}٪</strong></div><div class="track"><div style="width:${pct(p)}%"></div></div>`
const due=i=>i.due?`<span class="small ${i.due<today()&&i.status!==2?'late':''}">${ic('date',15)} ${date(i.due)}</span>`:''
function notify(msg){$('#toast').textContent=msg;$('#toast').className='show';clearTimeout(timer);timer=setTimeout(()=>$('#toast').className='',4000)}
function show(title,html){modal.innerHTML=`<div class="modalhead spread"><h2>${esc(title)}</h2>${tiny('close','x','بستن')}</div><div class="inner">${html}</div>`;if(!modal.open)modal.showModal();modal.scrollTop=0}
function fail(msg){if(modal.open){let box=modal.querySelector('.error');if(!box){box=document.createElement('p');box.className='error';modal.querySelector('.inner').append(box)}box.textContent=msg;box.scrollIntoView({block:'nearest'})}else notify(msg)}
import {api} from './local.js'
async function change(mutator){
 if(busy)return;busy=true;document.body.classList.add('saving')
 try{
 const copy=structuredClone(projects)
 await mutator(copy)
 const res=await api('data','PUT',JSON.stringify({rev,projects:copy}))
 if(res.status===409)throw Error('اطلاعات در برگه دیگری تغییر کرده است. صفحه را تازه کنید.')
 if(!res.ok)throw Error(res.status===413?'حجم متن داده‌ها بیش از حد مجاز است.':'ذخیره انجام نشد. اتصال را بررسی کنید.')
 rev=(await res.json()).rev;projects=copy;modal.close();render();notify('تغییرات ذخیره شد')
 return true
 }catch(e){fail(e.message)}finally{busy=false;document.body.classList.remove('saving')}
}
function nav(next='home',id=''){
 view=next;pid=id;term='';$('#search').value='';f={};document.body.classList.remove('menu');modal.close();render();window.scrollTo(0,0)
}
function header(){
 bar.innerHTML=`${tiny('menu','menu','فهرست','','mobile')}<label class="search">${ic('search',21)}<input type="search" id="search" placeholder="جست‌وجو در پروژه‌ها، کارها و نتایج…" aria-label="جست‌وجو"><kbd dir="ltr">Ctrl K</kbd></label><div class="topdate">${ic('date',19)}${date(today(),true)}</div>${tiny('theme',document.body.classList.contains('night')?'sun':'moon','تغییر روشنایی')}`
 $('#search').value=term
 $('#search').oninput=e=>{term=e.target.value;render()}
}
function sidebar(){
 rail.innerHTML=`<div class="brand">${logo}<b>پژوهیار</b>${tiny('menu','x','بستن','','mobile')}</div>
 <nav>${Object.entries(pages).map(([k,t])=>btn('page',t,k,!term&&!pid&&view===k?'active':'',k)).join('')}</nav>
 <div class="subnav"><div class="spread"><b>پروژه‌های من</b>${tiny('newproject','plus','افزودن پروژه')}</div>
 ${projects.map(p=>btn('project',`<i style="background:${colors[p.art]}"></i><span>${esc(p.title.replace(/ \((SG-DLS|TMD)\)$/,''))}</span>`,'',!term&&pid===p.id?'active':'',p.id)).join('')}</div>
 <footer>${btn('help','راهنمای استفاده','question')}<div>${ic('lock',17)}ذخیره در این مرورگر</div></footer>`
}
const all=()=>projects.flatMap(p=>p.items.map(i=>({...i,p})))
function card(p){return `<article class="card a${p.art}">
 <div class="cover" style="background-image:url(./${albums[p.art]}.svg)">${badge(p)}${tiny('manage','more','گزینه‌های پروژه',p.id)}</div>
 <div class="cardbody"><h3>${btn('project',esc(p.title),'','cardtitle',p.id)}</h3><p>${esc(p.desc)}</p>${progress(p)}
 <div class="meta spread">${priority(p.priority)}<span title="آخرین به‌روزرسانی">${ic('clock',16)}${date(p.updated)}</span></div></div></article>`}
const isMatch=(k,v)=>!f[k]||f[k]===String(v)
const eligible=p=>isMatch('status',p.status)&&isMatch('priority',p.priority)&&isMatch('project',p.id)
function taskRow(i,compact=false){return `<div class="taskrow ${i.status===2?'checked':''}">
 ${tiny('toggle',i.status===2?'check':'','تغییر وضعیت کار '+i.title,i.id,'box')}
 ${btn('edit',esc(i.title),'','textbtn',i.id)}
 ${!pid?tag(i.p):''}${compact?'':`<span class="smt st${i.status}">${states[i.status]}</span>${due(i)}`}${priority(i.priority)}${compact?'':tiny('edit','edit','ویرایش',i.id)}</div>`}
function dashboard(ps){
 const tasks=ps.flatMap(p=>p.items.filter(i=>i.kind==='task').map(i=>({...i,p})))
 const upcoming=tasks.filter(i=>i.status!==2).sort((a,b)=>(a.due||'z').localeCompare(b.due||'z')||b.status-a.status||a.priority-b.priority)
 const counts=[2,1,0].map(n=>tasks.filter(i=>i.status===n).length),total=tasks.length
 let offset=0
 const arcs=counts.map((n,i)=>{const amount=n/(total||1)*100,arc=amount?`<circle cx="60" cy="60" r="51" pathLength="100" stroke="${['#11b799','#376cfa','#dfe6f3'][i]}" stroke-dasharray="${Math.max(.25,amount-0.8)} 100" stroke-dashoffset="-${offset}" />`:'';offset+=amount;return arc}).join('')
 return `<div class="dash"><section><div class="spread heading"><h2>${ic('task',22)}کارهای بعدی</h2>${btn('alltasks','مشاهده همه','','link')}</div>
 ${upcoming.slice(0,5).map(i=>taskRow(i,true)).join('')||empty('کار بازی ثبت نشده است.')}</section>
 <section><div class="heading"><h2>${ic('pie',22)}وضعیت کارها</h2></div>
 <div class="chart"><div class="donut"><svg viewBox="0 0 120 120" fill="none" stroke-width="14">${arcs||'<circle cx="60" cy="60" r="51" stroke="#e1e7f2"/>'}</svg><div><b>${fa(total)}</b><span>کل کارها</span></div></div>
 <div class="legend">${counts.map((n,i)=>`<div><i></i>${states[2-i]}<b>${fa(n)}</b></div>`).join('')}</div></div></section></div>`
}
const actionbar=(title,buttons)=>`<div class="spread actionbar"><h1>${esc(title)}</h1><div class="buttons">${buttons}</div></div>`
const exportBtn=btn('export','خروجی CSV','export','outline')
function home(){
 const ps=projects.filter(eligible)
 return actionbar(titles.home,btn('newproject','افزودن پروژه','plus','primary')+exportBtn)+
 `<div class="spread sectiontitle"><h2>پروژه‌های من <span class="count">${fa(ps.length)}</span></h2>
 <div class="buttons">${btn('filters','فیلترها'+(Object.values(f).some(Boolean)?' •':''),'filter','outline')}<div class="switch">${tiny('cards','home','نمای شبکه‌ای','',layout==='cards'?'active':'')}${tiny('rows','list','نمای فهرست','',layout==='rows'?'active':'')}</div></div></div>
 ${Object.values(f).some(Boolean)?`<div class="filters">${[stages[f.status],priorities[f.priority],pnames()[f.project]].filter(Boolean).map(esc).join(' · ')}${btn('clear','پاک کردن فیلترها','x','link')}</div>`:''}
 <div class="cards ${layout}">${ps.map(card).join('')||empty('پروژه‌ای با این فیلترها یافت نشد.')}</div>${ps.length?dashboard(ps):''}`
}
function projectHead(p){
 return actionbar(p.title,btn('editproject','ویرایش پروژه','edit','outline',p.id)+exportBtn)+`<section class="summary a${p.art}"><div>${badge(p)}${priority(p.priority)}<span class="small">به‌روزرسانی ${date(p.updated)}</span><span class="small">مهلت ${date(p.due)}</span></div><p>${esc(p.desc)}</p>${progress(p)}</section><div class="tabs">${Object.entries(pages).map(([k,t])=>btn('tab',k==='task'?'کارها':t,'',k===view?'on':'',k)).join('')}</div>`
}

let output=[]
const searchMatch=i=>Object.entries(i).some(([k,v])=>!['id','p','fileid'].includes(k)&&en(v).includes(en(term)))
const validUrl=url=>{try{return ['http:','https:'].includes(new URL(url).protocol)}catch{return false}}
const anchor=(url,label)=>validUrl(url)?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${ic('link',16)}${esc(label)}</a>`:''
function itemRow(i){return `<div class="item"><div class="spread"><div class="inline">${ic(i.kind)}<b>${esc(i.title)}</b></div>${tiny('edit','edit','ویرایش',i.id)}</div>
 ${i.body?`<p>${esc(i.body)}</p>`:''}<div class="inline">${!pid||term?tag(i.p):''}<small>${types[i.kind]}</small>
 ${i.kind==='question'?btn('toggle',i.status===2?'پاسخ داده شد':'پرسش باز','check','link',i.id):''}${esc(i.category)} ${i.published?date(i.published):''} ${i.kind==='result'?esc([i.model,i.metric,i.value||'ثبت نشده',i.unit].join(' · ')):''}
 ${anchor(i.url,'باز کردن لینک')}${i.fileid?`<button class="link" data-act="attachment" data-id="${esc(i.id)}">${ic('export',15)}${esc(i.name)}</button>`:''}
 ${due(i)}<small>${date(i.updated)}</small></div></div>`}
function searchPage(){
 const ps=projects.filter(p=>searchMatch({...p,items:''})),rows=all().filter(searchMatch)
 output=rows
 const hits=A?.checks.every(Boolean)?A.runs.filter(searchMatch):[]
 const found=hits.length?'<section><h3>اجراهای مرجع SG-DLS</h3>'+table(['خرپا','روش','بذر','وزن',''],hits.map(r=>[r.benchmark.split('-')[0],r.algorithm,r.seed,r.weight,btn('run','جزئیات','','link',A.runs.indexOf(r))]))+'</section>':''
 return actionbar('جست‌وجو در همه پروژه‌ها',btn('exitsearch','بستن جست‌وجو','x','outline'))+`<div class="cards">${ps.map(card).join('')}</div>${found}${rows.length?'<section>'+rows.map(itemRow).join('')+'</section>':!ps.length&&!hits.length?empty('نتیجه‌ای یافت نشد.'):''}`
}
const table=(heads,rows)=>`<div class="scroller"><table><thead><tr>${heads.map(h=>'<th>'+esc(h)+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const models=['72','120'],methods=['core','RandomDiscreteLS','SGDLS'],seeds=['2026','2027','2028','2029','2030']
const mapping=a=>Object.fromEntries(a.map(x=>[x,x]))
const chosen=()=>A.runs.filter(r=>isMatch('bench',r.benchmark.split('-')[0])&&isMatch('algo',r.algorithm.replace('BMPOA-FF-',''))&&isMatch('seed',r.seed)&&(!f.raw||Object.values(r).some(v=>en(v).includes(en(f.raw)))))
function archiveView(){
 if(!A?.checks.every(Boolean))return empty('تأیید داده مرجع ممکن نشد. صفحه را تازه کنید.')
 let rows=chosen(),means=[]
 for(const m of models)for(const a of methods){
 const g=rows.filter(r=>r.benchmark.startsWith(m+'-')&&r.algorithm==='BMPOA-FF-'+a)
 if(g.length)means.push([fa(m)+' عضوی','<bdi>BMPOA-FF-'+a+'</bdi>',fa(g.length),'<bdi>'+(g.reduce((n,r)=>n+Number(r.weight),0)/g.length).toFixed(6)+'</bdi>',fa(g.filter(r=>r.feasible==='1').length)])
 }
 return `<section class="archive"><div class="spread heading"><h2>آرشیو مرجع SG-DLS</h2>${btn('original','CSV اصلی · ۳۰ اجرا','export','primary')}</div>
 <div class="inline"><bdi>sgdls-v0.1.0</bdi> ${anchor('https://github.com/y0bahrambeigi/bhb/blob/sgdls-v0.1.0/Dissertation-Truss-Optimization/release-validation/evidence/SGDLS_FULL_30RUN_35070_P4.csv','منبع GitHub')} <small>فقط خواندنی</small></div>
 <div class="checks">${['۳۰ ردیف و ۲۴ ستون','پوشش یکتای <bdi>۲ × ۳ × ۵</bdi>','بودجه ثابت ۳۵٬۰۷۰','feasible آرشیوی ۳۰ از ۳۰','بازسازی دقیق CSV'].map(t=>`<span>${ic('check',17)}${t}</span>`).join('')}</div>
 <p>دو خرپا، سه روش و پنج بذر. تعداد فراخوانی ارزیاب و مقدار feasible از فایل اصلی خوانده شده‌اند. بازسازی CSV با همان ترتیب، دقت اعداد و پایان خطوط CRLF با فایل اصلی تطبیق داده شد.</p>
 <div class="filters">${select('bench',{'72':'۷۲ عضوی','120':'۱۲۰ عضوی'},'هر دو خرپا')}${select('algo',mapping(methods),'همه روش‌ها')}${select('seed',mapping(seeds),'همه بذرها')}<input id="raw" aria-label="جست‌وجو در اجراها" value="${esc(f.raw)}" placeholder="جست‌وجو در اجراها">${btn('clear','پاک کردن','','link')}</div>
 <h3>میانگین وزن ردیف‌های انتخابی</h3>${table(['خرپا','الگوریتم','تعداد','میانگین وزن','feasible'],means)}
 <div class="spread heading"><h3>اجراها (${fa(rows.length)})</h3>${btn('filtered','CSV انتخابی','export','outline')}</div>
 ${rows.length?table(['خرپا','الگوریتم','بذر','وزن','بودجه','feasible',''],rows.map(r=>[fa(r.benchmark.split('-')[0]),'<bdi>'+r.algorithm.replace('BMPOA-FF-','')+'</bdi>',r.seed,r.weight,r.evaluator_calls,r.feasible,btn('run','جزئیات','','link',A.runs.indexOf(r))])):empty()}</section>`
}
function tracking(ps){return ps.map(p=>`<section><div class="spread heading"><h3>${esc(p.title)}</h3>${btn('tracking','ثبت پیگیری','edit','outline',p.id)}</div>${['DOI','Google Scholar'].map((t,n)=>`<div class="inline follow"><bdi>${t}</bdi><span>${track[p['state'+n]||0]}</span>${anchor(p['link'+n],'مدرک پیگیری')}</div>`).join('')}<p>${esc(p.tracking)}</p></section>`).join('')}
function listing(){
 const p=current(),ps=p?[p]:projects.filter(x=>isMatch('project',x.id))
 const kind=view==='date'?'task':view
 let rows=all().filter(i=>ps.includes(i.p)&&(i.kind===kind||kind==='note'&&i.kind==='question'))
 let filters=p?'':select('project',pnames(),'همه پروژه‌ها')
 if(kind==='task'){
 filters+=select('state',states,'همه وضعیت‌ها')+select('priority',priorities,'همه اولویت‌ها')
 rows=rows.filter(i=>isMatch('state',i.status)&&isMatch('priority',i.priority)).sort((a,b)=>(a.due||'z').localeCompare(b.due||'z')||Number(a.status===2)-Number(b.status===2)||a.priority-b.priority)
 if(view==='date')rows=rows.filter(i=>i.due)
 }
 if(view==='note'){filters+=select('kind',{note:'یادداشت‌ها',question:'پرسش‌ها'},'همه موارد')+select('state',{0:'باز',2:'پاسخ داده شده'},'وضعیت پرسش');rows=rows.filter(i=>isMatch('kind',i.kind)&&isMatch('state',i.status))}
 const sg=ps.some(x=>x.id==='sg'),onlySG=sg&&ps.length===1
 if(view==='result'&&rows.length){
 filters+=['title','model','metric'].map((key,i)=>select(key,mapping([...new Set(rows.map(r=>r[key]))]),['همه الگوریتم‌ها','همه مدل‌ها','همه شاخص‌ها'][i])).join('')
 rows=rows.filter(i=>['title','model','metric'].every(k=>isMatch(k,i[k])))
 }
 output=rows
 let add=btn('new','افزودن '+types[kind],'plus','primary',kind)
 if(view==='note')add+=btn('new','افزودن پرسش','plus','outline','question')
 const controls=`<div class="filters">${filters}${Object.values(f).some(Boolean)?btn('clear','حذف فیلترها','','link'):''}</div>`
 const head=p?`<div class="buttons pageadd">${add}</div>`:actionbar(titles[view],add+exportBtn)
 let body=rows.map(itemRow).join('')
 if(kind==='task')body=rows.map(i=>taskRow(i)).join('')
 if(view==='date')body=ps.filter(x=>x.due&&isMatch('priority',x.priority)&&!f.state).sort((a,b)=>a.due.localeCompare(b.due)).map(x=>`<div class="item spread">${btn('editproject',esc(x.title),'edit','textbtn',x.id)}${due(x)}</div>`).join('')+body
 if(kind==='result'&&rows.length)body=table([...(p?[]:['پروژه']),'الگوریتم','مدل','شاخص','مقدار','واحد','تعداد اجرا','بودجه',''],rows.map(i=>[...(p?[]:[tag(i.p)]),...[i.title,i.model,i.metric,i.value||'ثبت نشده',i.unit,i.count||'—',i.budget||'—'].map(v=>'<bdi>'+esc(v)+'</bdi>'),tiny('edit','edit','ثبت یا ویرایش نتیجه',i.id)]))
 return head+controls+(view==='release'?tracking(ps):'')+(kind==='result'&&onlySG?archiveView():'')+
 `<section>${kind==='result'?'<h3>نتایج ثبت‌شده دستی</h3>':''}${body||empty(view==='date'?'مهلتی ثبت نشده است. هنگام افزودن کار، تاریخ مهلت را انتخاب کنید.':'موردی برای نمایش وجود ندارد.')}</section>`+(kind==='result'&&sg&&!onlySG?archiveView():'')
}
function render(){
 sidebar()
 const p=current()
 if(term){main.innerHTML=searchPage();return}
 main.innerHTML=(!p&&view==='home')?home():(p?projectHead(p):'')+(view==='home'?dashboard([p])+`<div class="buttons pageadd">${btn('new','افزودن کار','plus','primary','task')}${btn('tab','مشاهده نتایج','result','outline','result')}</div>`:listing())
}

function form(title,fields,save,del='',label='ذخیره'){
 show(title,`<form>${fields}<div class="actions">${del?tiny('delete','trash','حذف',del,'danger'):''}<button class="primary">${label}</button>${btn('close','انصراف','','outline')}</div></form>`)
 modal.querySelector('form').onsubmit=e=>{
 e.preventDefault();const d=Object.fromEntries(new FormData(e.target))
 for(const k in d){
 if(typeof d[k]==='string')d[k]=d[k].trim()
 if(['art','status','priority','state0','state1'].includes(k)&&d[k]!=='')d[k]=Number(d[k])
 if(['url','link0','link1'].includes(k)&&d[k]&&!validUrl(d[k]))return fail('فقط لینک http یا https مجاز است.')
 }
 if('title'in d&&!d.title)return fail('عنوان را وارد کنید.')
 save(d)
 }
}
function fields(i){
 const field=(k,t,type='text',req=false)=>`<label>${t}<input name="${k}" type="${type}" value="${esc(i[k])}" ${req?'required':''} maxlength="${type==='url'?2048:160}" ${type==='date'||type==='url'?'dir="ltr"':''}></label>`
 const sel=(k,t,a,def='')=>`<label>${t}<select name="${k}">${options(a,i[k]??def)}</select></label>`
 const area=(k,t)=>`<label>${t}<textarea rows="3" maxlength="8000" name="${k}">${esc(i[k])}</textarea></label>`
 return [field,sel,area]
}
function editProject(id,follow=false){
 const p=projects.find(p=>p.id===id)||{},[field,sel,area]=fields(p)
 const html=follow?['DOI','Google Scholar'].map((t,n)=>sel('state'+n,'وضعیت '+t,track)+field('link'+n,'لینک مدرک '+t,'url')).join('')+area('tracking','یادداشت پیگیری'):
 field('title','عنوان پروژه','text',true)+field('short','نام کوتاه')+area('desc','شرح پروژه')+sel('art','تصویر پروژه',['سازه','خرپا','مقاله'])+sel('status','وضعیت',stages)+sel('priority','اولویت',priorities,1)+field('due','مهلت (میلادی)','date')
 form(follow?'پیگیری DOI و Google Scholar':id?'ویرایش پروژه':'افزودن پروژه',html,async d=>{
 if(follow&&[0,1].some(n=>d['state'+n]===3&&!d['link'+n]))return fail('برای ثبت مدرک لینک آن را وارد کنید.')
 const newId=id||uid()
 if(await change(list=>{
 let obj=list.find(p=>p.id===id)
 if(!obj){obj={id:newId,items:[]};list.push(obj)}
 Object.assign(obj,d,{updated:today()})
 })&&!id)nav('home',newId)
 })
}
function editItem(kind,id){
 const i=all().find(i=>i.id===id)||{},[field,sel,area]=fields(i)
 kind=i.kind||kind
 let html=id?tag(i.p):sel('project','پروژه',pnames(),pid||f.project)
 html+=field('title',kind==='result'?'نام الگوریتم':'عنوان','text',true)
 if(kind==='task')html+=sel('status','وضعیت',states)+sel('priority','اولویت',priorities,1)+field('due','مهلت (میلادی)','date',view==='date')
 if(kind==='question')html+=sel('status','وضعیت',{0:'باز',2:'پاسخ داده شده'})
 if(kind==='release')html+=field('category','نوع نسخه یا انتشار')+field('published','تاریخ نسخه (میلادی)','date')
 if(kind==='result')html+=field('model','مدل','text',true)+field('metric','شاخص','text',true)+field('value','مقدار')+field('unit','واحد')+field('count','تعداد اجرا')+field('budget','بودجه هر اجرا')
 html+=area('body',kind==='question'?'توضیحات و پاسخ':'توضیحات')+field('url','لینک مدرک','url')+`<label>${i.name?'جایگزینی '+esc(i.name):'پیوست مدرک'} (تا ۲۰ مگابایت)<input type="file" name="upload"></label>`
 form((id?'ویرایش ':'افزودن ')+types[kind],html,async({project,upload,...d})=>{
 if(upload.size>20*1024*1024)return fail('حداکثر حجم مجاز ۲۰ مگابایت است.')
 if(kind==='file'&&!upload.size&&!i.fileid&&!d.url)return fail('یک فایل یا لینک وارد کنید.')
 const ok=await change(async list=>{
 const p=list.find(p=>p.id===(i.p?.id||project))
 if(upload.size){
 const r=await api('file','POST',upload)
 if(!r.ok)throw Error('بارگذاری فایل انجام نشد.')
 d.fileid=(await r.json()).id;d.name=upload.name
 }
 const row={...d,kind,id:id||uid(),updated:today()}
 if(id)Object.assign(p.items.find(x=>x.id===id),row);else p.items.unshift(row)
 p.updated=today()
 })
 if(ok&&upload.size&&i.fileid)api('file/'+i.fileid,'DELETE')
 if(ok&&!id){if(project!==pid&&pid)nav(kind==='question'?'note':kind,project);else{f=pid?{}:{project};render()}}
 },id)
}
function download(data,name){
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}))
 link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function exportData(){
 const ps=pid?[current()]:projects.filter(x=>view==='home'?eligible(x):isMatch('project',x.id))
 const rows=view==='home'?all().filter(i=>ps.includes(i.p)):output
 const values=[['پروژه','نوع','عنوان','وضعیت','اولویت','مهلت','آخرین تغییر','توضیحات','لینک','نام پیوست','مدل','شاخص','مقدار','واحد','تعداد اجرا','بودجه','نوع انتشار','تاریخ انتشار','پیگیری DOI','مدرک DOI','Google Scholar','مدرک Scholar','یادداشت پیگیری'],
 ...ps.map(p=>[p.title,'پروژه',p.short,stages[p.status],priorities[p.priority],p.due,p.updated,p.desc,...Array(10).fill(''),track[p.state0||0],p.link0,track[p.state1||0],p.link1,p.tracking]),
 ...rows.map(i=>[i.p.title,types[i.kind],i.title,i.kind==='question'?(i.status===2?'پاسخ داده شده':'باز'):states[i.status],priorities[i.priority],i.due,i.updated,i.body,i.url,i.name,i.model,i.metric,i.value,i.unit,i.count,i.budget,i.category,i.published])]
 const cell=v=>{let s=String(v??'');if(/^\s*[=+@-]/.test(s)&&!Number.isFinite(Number(s)))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
 download('\ufeff'+values.map(row=>Array.from({length:23},(_,n)=>cell(row[n])).join(',')).join('\r\n')+'\r\n','pajouhyar-'+view+'.csv')
}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!modal.open){e.preventDefault();$('#search').focus()}if(e.key==='Escape')document.body.classList.remove('menu')})
main.onchange=e=>{const k=e.target.dataset.filter;if(k){if(k==='project')f={};f[k]=e.target.value;render()}}
main.oninput=e=>{if(e.target.id==='raw'){f.raw=e.target.value;let pos=e.target.selectionStart;render();$('#raw').focus({preventScroll:true});$('#raw').setSelectionRange(pos,pos)}}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b||busy)return
 const {act:a,id}=b.dataset
 switch(a){
 case 'attachment':{
 const item=all().find(i=>i.id===id)
 const blob=await api('file/'+item.fileid)
 if(!blob){notify('پیوست یافت نشد.');break}
 const link=document.createElement('a'),url=URL.createObjectURL(blob)
 link.href=url;link.download=item.name;link.click();setTimeout(()=>URL.revokeObjectURL(url),4000);break
 }
 case 'menu':document.body.classList.toggle('menu');break
 case 'theme':localStorage.pajouhyarTheme=document.body.classList.toggle('night')?'night':'';header();break
 case 'project':nav('home',id);break
 case 'page':nav(id);break
 case 'tab':nav(id,pid);break
 case 'alltasks':{const subset=projects.filter(eligible);nav('task',pid|| (subset.length===1?subset[0].id:''));break}
 case 'cards':case 'rows':layout=localStorage.pajouhyarLayout=a;render();break
 case 'newproject':editProject();break
 case 'tracking':case 'editproject':editProject(id,a==='tracking');break
 case 'manage':show(pnames()[id],`<div class="choices">${btn('project','مشاهده پروژه','folder','',id)}${btn('editproject','ویرایش وضعیت و اولویت','edit','',id)}${btn('tracking','پیگیری DOI و Google Scholar','release','',id)}</div>`);break
 case 'filters':{let [,sel]=fields(f);form('فیلتر پروژه‌ها',sel('project','پروژه',{'':'همه پروژه‌ها',...pnames()})+sel('priority','اولویت',{'':'همه اولویت‌ها',...priorities})+sel('status','وضعیت',{'':'همه وضعیت‌ها',...stages}),d=>{f=Object.fromEntries(Object.entries(d).map(([k,v])=>[k,String(v)]));modal.close();render()},'','اعمال فیلتر');break}
 case 'clear':f={};render();break
 case 'exitsearch':term='';$('#search').value='';render();break
 case 'close':modal.close();break
 case 'new':editItem(id);break
 case 'edit':editItem('',id);break
 case 'delete':show('حذف مورد','<p>این مورد و پیوست آن حذف شوند؟</p><div class="actions">'+btn('confirm','حذف','trash','danger',id)+btn('close','انصراف','','outline')+'</div>');break
 case 'confirm':{const i=all().find(x=>x.id===id);if(await change(list=>{const p=list.find(p=>p.id===i.p.id);p.items=p.items.filter(t=>t.id!==id);p.updated=today()})&&i.fileid)api('file/'+i.fileid,'DELETE');break}
 case 'toggle':await change(list=>{for(let p of list){let i=p.items.find(x=>x.id===id);if(i){i.status=i.status===2?0:2;p.updated=i.updated=today();break}}});break
 case 'export':if((pid==='sg'||f.project==='sg')&&A?.checks.every(Boolean))show('خروجی CSV','<div class="choices">'+btn('original','آرشیو کامل ۳۰ اجرا','export')+(view==='result'?btn('filtered','اجراهای انتخابی','filter'):'')+btn('records','سوابق مدیریتی و داده‌های دستی','doc')+'</div>');else exportData();break
 case 'records':exportData();modal.close();break
 case 'original':download(A.encode(A.runs),filename);break
 case 'filtered':download(A.encode(chosen()),'sgdls-selected.csv');break
 case 'run':show('جزئیات اجرای آرشیوی','<div dir="ltr" class="details">'+A.head.map(k=>`<div><b>${esc(k)}</b> ${esc(A.runs[id][k])}</div>`).join('')+'</div>');break
 case 'help':show('راهنمای پژوهیار','<p>روی عنوان پروژه بزنید تا کارها، مهلت‌ها و مدارک همان پروژه را ببینید. از منوی سه‌نقطه، وضعیت و اولویت را تغییر دهید.</p><p>پیشرفت از نسبت کارهای انجام‌شده به کل کارهای پروژه محاسبه می‌شود. کارهای اولیه و اولویت‌ها پیشنهادی‌اند. تاریخ‌ها شمسی نمایش داده می‌شوند و در فرم با تقویم میلادی وارد می‌شوند.</p><p>در «نتایج و مقایسه» پروژه خرپا، فایل اصلی و انتخابی آرشیو جدا از خروجی سوابق دستی قرار دارند. پیگیری DOI و Google Scholar دستی است.</p><p>تغییرات و فایل‌ها در این مرورگر ذخیره می‌شوند و با سایت خصوصی همگام نیستند. پاک کردن داده‌های مرورگر، آن‌ها را حذف می‌کند. خروجی CSV شامل محتوای پیوست‌ها نیست. فقط مدارک پژوهشی فاقد اطلاعات حساس را اضافه کنید.</p>');break
 case 'reload':location.reload()
 }
})
async function init(){
 try{
 document.body.classList.toggle('night',localStorage.pajouhyarTheme==='night')
 const r=await api('data')
 if(!r.ok)throw Error()
 const data=await r.json()
 projects=data.projects||initial();rev=data.rev
 const csv=await fetch('./'+filename);if(csv.ok)A=archive(await csv.text())
 header();render()
 }catch(err){console.error(err);main.innerHTML=empty('دریافت پروژه‌ها انجام نشد.')+btn('reload','تلاش دوباره','','primary')}
}
init()


if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>notify('دسترسی آفلاین فعال نشد.'))
