export const filename='SGDLS_FULL_30RUN_35070_P4.csv', stamp=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tehran'})
export const stages=['در حال انجام','در انتظار بررسی','تکمیل‌شده','متوقف']
export const states=['انجام نشده','در حال انجام','انجام شده']
export const priorities=['بالا','متوسط','پایین']
export const types={task:'کار',file:'فایل یا لینک',note:'یادداشت',question:'پرسش',result:'نتیجه',release:'نسخه یا انتشار'}
export const track=['بررسی نشده','در پیگیری','نیازمند بازبینی','مدرک ثبت شد']
export const albums=['tower','bridge','paper']
const task=(title,status=0,priority=1)=>({kind:'task',title,status,priority})
const file=(title,url)=>({kind:'file',title,url})
const note=(title,body)=>({kind:'note',title,body})
const question=title=>({kind:'question',title,status:0})
const projects=[
{id:'tmd',title:'پایان‌نامه دکتری (TMD)',short:'پایان‌نامه',art:0,priority:0,status:0,desc:'بهینه‌سازی پاسخ لرزه‌ای سازه‌های فولادی با میراگر جرمی تنظیم‌شونده',items:[
task('تکمیل مدل‌سازی سازه ۶ طبقه',1,0),task('کنترل مدل‌های ۱۲ و ۱۸ طبقه',0,0),task('انتخاب و مقیاس‌سازی رکوردهای زلزله'),task('ثبت نتایج تحلیل تاریخچه زمانی غیرخطی'),task('مقایسه نتایج IDOA، PSO و DE'),task('تعیین مدل‌های ۶، ۱۲ و ۱۸ طبقه برای مطالعه',2),task('تعیین شاخص‌های دریفت و شتاب بام',2),task('انتخاب سه الگوریتم برای مقایسه',2),

note('برنامه مقایسه','در این الگو برای هر مدل و الگوریتم ۳۰ اجرای مستقل با بودجه برابر پیشنهاد شده است. نتایج پس از ثبت خروجی تحلیل قابل مقایسه‌اند.'),
question('اثر P-Delta در کدام مرحله از تحلیل لحاظ می‌شود؟'),question('حد مجاز جابه‌جایی نسبی میراگر و نیروی اتصال چقدر است؟'),
...['۶ طبقه','۱۲ طبقه','۱۸ طبقه'].flatMap(model=>['IDOA','PSO','DE'].map(title=>({kind:'result',title,model,metric:'دریفت بین‌طبقه‌ای',unit:'%',value:'',count:'',budget:'',body:'هدف برنامه‌ریزی‌شده برای هر الگوریتم ۳۰ اجرا است.'})))
]},
{id:'sg',title:'بهینه‌سازی خرپا (SG-DLS)',short:'خرپا',art:1,priority:1,status:0,desc:'مقایسه الگوریتم‌ها در خرپاهای فولادی ۷۲ و ۱۲۰ عضوی',items:[
task('بررسی میانگین وزن خرپاها در سه روش',1,1),task('تطبیق جداول مقاله با داده‌های آرشیوی',0,1),task('بازیابی فایل مرجع ۳۰ اجرا',2),task('کنترل پوشش یکتای مدل، روش و بذر',2),task('بررسی بودجه و پرچم‌های آرشیو',2),task('کنترل بازسازی بایت‌به‌بایت CSV',2),
file('فایل مرجع ۳۰ اجرا در GitHub','https://github.com/y0bahrambeigi/bhb/blob/sgdls-v0.1.0/Dissertation-Truss-Optimization/release-validation/evidence/SGDLS_FULL_30RUN_35070_P4.csv'),
{kind:'release',title:'sgdls-v0.1.0',category:'نسخه آرشیوی',url:'https://github.com/y0bahrambeigi/bhb/tree/sgdls-v0.1.0',body:'مبنای جدول ثابت ۳۰ اجرا'},
note('دامنه داده‌های مرجع','اعداد مربوط به دو خرپا، سه روش و پنج بذر هستند. مقدار feasible از فایل اصلی خوانده می‌شود و بیانگر ارزیابی مجدد قیود نیست.'),
question('حساسیت تغییرات وزن به بذر در هر خرپا چقدر است؟')
]},
{id:'article',title:'ارسال مقاله',short:'مقاله',art:2,priority:0,status:1,desc:'پیگیری آماده‌سازی، ارسال و داوری مقاله بهینه‌سازی خرپا',items:[
task('بازبینی نهایی پیش‌نویس مقاله',1,0),task('ثبت نام نشریه و مهلت ارسال',0,0),task('افزودن رسید ارسال یا آخرین مکاتبه'),task('پیگیری نمایه‌سازی در Google Scholar',0,2),task('ثبت فایل پیش‌نویس مقاله'),task('ثبت فایل‌های تکمیلی'),
question('آیا رسید ارسال و شناسه پیگیری در دسترس است؟'),note('پیگیری مقاله','نام نشریه، نسخه ارسالی و پاسخ‌های داوری را همراه با تاریخ و مدرک در این پروژه ثبت کنید.')
]}]
export function initial(){return projects.map(p=>({...p,updated:stamp,items:p.items.map((i,n)=>({id:p.id+n,updated:stamp,...i}))}))}
export function archive(raw){
 const lines=raw.split('\r\n'),head=lines.shift().split(','), end=lines.pop();
 const runs=lines.map(line=>Object.fromEntries(line.split(',').map((v,n)=>[head[n],v])))
 const encode=rows=>[head.join(','),...rows.map(r=>head.map(k=>r[k]).join(',')),''].join('\r\n')
 const checks=[runs.length===30&&runs.every(r=>Object.keys(r).length===24)&&head.length===24,
 new Set(runs.map(r=>[r.benchmark,r.algorithm,r.seed].join('/'))).size===30&&runs.every(r=>['72','120'].some(n=>r.benchmark===n+'-bar-steel-dynamic-discrete')&&['core','SGDLS','RandomDiscreteLS'].some(m=>r.algorithm==='BMPOA-FF-'+m)&&['2026','2027','2028','2029','2030'].includes(r.seed)),
 runs.every(r=>r.evaluator_calls==='35070'),runs.every(r=>r.feasible==='1'),end===''&&encode(runs)===raw]
 return {head,runs,encode,checks}
}
