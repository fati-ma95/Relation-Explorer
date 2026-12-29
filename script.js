

/* Pure mathematical engine. R first, S second: S ∘ R. */
(function(root,factory){const lib=factory();if(typeof module==='object'&&module.exports)module.exports=lib;else root.RelationEngine=lib})(globalThis,()=>{
'use strict';
const key=([a,b])=>JSON.stringify([a,b]), same=(a,b)=>key(a)===key(b);
const unique=xs=>[...new Map(xs.map(p=>[key(p),p])).values()];
function compose(R,S){return unique(R.flatMap(([a,b])=>S.filter(([m])=>b===m).map(([,c])=>[a,c])))}
const sequence=rels=>rels.reduce((a,b)=>compose(a,b));
const equal=(a,b)=>new Set(a).size===a.length&&a.length===b.length&&new Set(b).size===b.length&&b.every(x=>a.includes(x));
const shuffle=(a,rng=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sets=[['1','2','3'],['a','b','c'],['x','y','z']], sets4=[...sets,['p','q','r']];
const product=(A,B)=>A.flatMap(a=>B.map(b=>[a,b]));
const fmt=p=>'('+p.join(', ')+')', fmtSet=a=>a.length?'{'+a.map(fmt).join(', ')+'}':'∅';
const has=(a,p)=>a.some(q=>same(q,p));
function trace(rels,a,c){function walk(i,x,path){if(i===rels.length)return x===c?path:null;for(const [from,to] of rels[i])if(from===x){const p=walk(i+1,to,[...path,to]);if(p)return p}return null}return walk(0,a,[a])}
const modes={1:['path','pairs','connect'],2:['build','error','missing'],3:['triple','addarrow','order']};
function question(level,n,rng=Math.random){
 const type=modes[level][n%3], pick=a=>a[Math.floor(rng()*a.length)], rand=(a,b,n)=>shuffle(product(a,b),rng).slice(0,n);
 for(let i=0;i<1000;i++){
  let groups=type==='triple'?sets4:sets, R=rand(groups[0],groups[1],level===1?3:4),S=rand(groups[1],groups[2],level===1?3:4),rels=[R,S],name='S ∘ R';
  if(type==='triple'){rels.push(rand(groups[2],groups[3],4));name='T ∘ S ∘ R'}
  if(type==='order'){groups=[sets[0],sets[0],sets[0]];R=rand(groups[0],groups[1],4);S=rand(groups[1],groups[2],4);if(rng()<.5){rels=[S,R];name='R ∘ S'}else rels=[R,S]}
  const target=sequence(rels), all=product(groups[0],groups.at(-1)), non=all.filter(p=>!has(target,p));
  if(target.length===0||non.length<3)continue;
  let q={type,level,groups,rels,name,target,choices:[],answer:[],select:[],resolved:null,source:null,hint:false};
  const make=(correct,wrong)=>{q.choices=shuffle([...correct,...shuffle(wrong,rng).slice(0,3)],rng);q.answer=correct.map(key)};
  if(type==='path'){q.prompt='איזה זוג שייך להרכבה?';make([pick(target)],non)}
  else if(type==='pairs'){q.prompt='סמנו את כל הזוגות השייכים להרכבה.';make(target,non);q.multi=true}
  else if(type==='error'){q.prompt='בלש היחסים: איזה זוג אינו שייך לפתרון המוצע?';const wrong=pick(non);q.choices=shuffle([...target,wrong],rng);q.answer=[key(wrong)]}
  else if(type==='missing'){const p=pick(target);q.prompt='איזה זוג חסר בפתרון המוצע?';q.given=target.filter(x=>!same(x,p));make([p],non)}
  else if(type==='addarrow'){const wanted=pick(non);const candidates=product(groups[1],groups[2]).filter(p=>!has(S,p)),correct=candidates.filter(p=>has(compose(R,[...S,p]),wanted)),wrong=candidates.filter(p=>!has(compose(R,[...S,p]),wanted));if(!correct.length||wrong.length<3)continue;q.prompt='איזה חץ יש להוסיף ל-S כדי ליצור את הזוג המבוקש?';q.wanted=wanted;make([pick(correct)],wrong)}
  else {q.prompt='בחרו מקור ויעד כדי לבנות את כל זוגות ההרכבה.';q.connect=true;q.multi=true;q.answer=target.map(key)}
  q.signature=type+JSON.stringify(rels)+JSON.stringify(q.answer);return q;
 }
 // Deterministic safe fallback if the random source is pathological.
 const rels=[[['1','a'],['2','b']],[['a','x'],['b','y']]],target=sequence(rels);
 return {type:'build',level,groups:sets,rels,name:'S ∘ R',target,prompt:'בנו את כל זוגות ההרכבה.',choices:[],answer:target.map(key),select:[],resolved:null,source:null,hint:false,connect:true,multi:true,signature:'fallback'+n}
}
function points(level,first,result){if(level===1)return 0;if(result==='correct')return level===2?(first?10:5):(first?15:10);return first?0:-3}
function settle(state,q,result){if(q.resolved)return false;const first=!state.first[q.level],delta=points(q.level,first,result);state.first[q.level]=true;q.resolved={result,delta};state.score+=delta;return true}
function hint(q){if(q.type==='addarrow')return 'התחילו במקור של הזוג המבוקש, חפשו לאיזה מתווך R מגיע, ואז השלימו את החץ אל היעד.';if(q.type==='error')return 'בדקו כל זוג: האם יש רצף של חצים מהמקור ליעד?';return 'עקבו אחר חצי R ואז חצי S, ורשמו כל זוג מקור–יעד פעם אחת.'}
const Q=(prompt,options,why,part=1)=>({prompt,options,why,part});
const fopts=['חח״ע וגם על','חח״ע ולא על','על ולא חח״ע','לא חח״ע ולא על'];
const F=(p,i,w)=>Q(p,[fopts[i],...fopts.filter((_,j)=>j!==i)],w,3);
const topics={
 definition:{title:'הגדרה וחישוב',summary:['יחס R מ-A ל-B הוא תת־קבוצה של המכפלה הקרטזית A×B.','(a,c) שייך ל-S∘R אם קיים b שעבורו (a,b)∈R וגם (b,c)∈S.','כל זוג נרשם פעם אחת, גם אם יש מספר מסלולים.'],examples:[['R={(1,a),(2,b)}, S={(a,x),(b,y)}','1 → a → x; 2 → b → y','S∘R={(1,x),(2,y)}'],['R={(1,a)}, S={(b,x)}','אין איבר מתווך משותף.','S∘R=∅']],questions:[
 Q('R={(1,a),(2,b)}, S={(a,x),(b,x)}. מהי S∘R?',['{(1,x),(2,x)}','{(1,x)}','{(a,x),(b,x)}','∅'],'שני מסלולים מסתיימים ב-x.'),
 Q('R⊆A×B ו-S⊆B×C. איפה מוכלת S∘R?',['A×C','C×A','A×B','B×B'],'המקור ב-A והיעד ב-C.'),
 Q('R={(1,a)}, S={(b,x)}. מהי ההרכבה?',['∅','{(1,x)}','{(1,b)}','{(a,x)}'],'אין מתווך משותף.'),
 Q('שני מסלולים מובילים מאותו מקור לאותו יעד. כמה זוגות נרשום?',['אחד','שניים','אפס','תלוי בסדר'],'יחס הוא קבוצה, בלי כפילויות.') ]},
 order:{title:'סדר, היפוך ותכונות',summary:['S∘R: קודם R, אחר כך S.','הרכבה אסוציאטיבית: T∘(S∘R)=(T∘S)∘R.','בדרך כלל ההרכבה אינה חילופית.','(S∘R)⁻¹=R⁻¹∘S⁻¹.'],examples:[['R={(1,2)}, S={(2,3)}','קודם R ואז S: 1→2→3','S∘R={(1,3)}; R∘S=∅']],questions:[
 Q('R={(1,2)}, S={(2,3)}. מהו R∘S?',['∅','{(1,3)}','{(2,2)}','{(3,1)}'],'S מסתיים ב-3 ואין חץ המשך ב-R.',2),
 Q('איזו תכונה מתקיימת תמיד כאשר ההרכבות מוגדרות?',['אסוציאטיביות','חילופיות','S∘R=R','S∘R=∅'],'סוגריים לא משנים את סדר המסלולים.',2),
 Q('מהי ההרכבה ההפוכה?',['R⁻¹∘S⁻¹','S⁻¹∘R⁻¹','R∪S','R∩S'],'היפוך המסלול משנה את סדר הצעדים.',2),
 Q('R={(1,2),(2,1)}. מהו R∘R?',['{(1,1),(2,2)}','R','∅','{(1,2)}'],'שני צעדים חוזרים לנקודת המקור.',2)]},
 identity:{title:'יחס הזהות ואיחוד',summary:['I_A={(a,a) | a∈A}.','R∘I_A=R וגם I_B∘R=R.','הרכבה מתפלגת על איחוד. חיתוך מבטיח רק הכלה.'],examples:[['R={(1,a),(1,b)}, S={(a,x)}, T={(b,x)}','S∩T=∅, ולכן (S∩T)∘R=∅','אבל (S∘R)∩(T∘R)={(1,x)}']],questions:[
 Q('מהו R∘I_A כאשר R⊆A×B?',['R','I_A','∅','R⁻¹'],'יחס הזהות לא משנה מקור.',2),
 Q('מהו ∅∘R?',['∅','R','I_A','A×B'],'אין צעד שני.',2),
 Q('מה נכון תמיד?',['(S∪T)∘R=(S∘R)∪(T∘R)','(S∩T)∘R=(S∘R)∩(T∘R)','S∘R=R∘S','S∪T=S∩T'],'בחירת S או T שקולה לאיחוד מסלולים.',2)]},
 functions:{title:'פונקציות',summary:['פונקציה מתאימה לכל איבר בתחום בדיוק יעד אחד.','חח״ע: לכל ערך לכל היותר מקור אחד. על: לכל איבר בטווח המוצהר לפחות מקור אחד.','הפיכה אם ורק אם חח״ע ועל.','(g∘f)(x)=g(f(x)).'],examples:[['f(x)=3x+5 על ℝ','חח״ע כי 3s+5=3t+5 גורר s=t.','על כי לכל y קיים x=(y−5)/3.'],['f(x)=x², g(x)=4x על ℝ','g(f(x))=4x²','f(g(x))=16x²']],questions:[
 F('f:{1,2,3}→{1,2,3}, f={(1,2),(2,3),(3,1)}',0,'כל יעד מתקבל בדיוק פעם אחת.'),
 F('f:{1,2}→{1,2,3}, f={(1,1),(2,2)}',1,'אין כפל יעדים אבל ל-3 אין מקור.'),
 F('f:{1,2,3}→{1,2}, f={(1,1),(2,1),(3,2)}',2,'כל הטווח מכוסה אבל 1 מתקבל פעמיים.'),
 F('f:{1,2,3}→{1,2,3}, f={(1,1),(2,1),(3,1)}',3,'יש כפילות ויעדים ללא מקור.'),
 F('f:ℕ→ℕ, f(n)=n+1, כאשר 0∈ℕ',1,'אין מקור ל-0.'),
 F('f:ℝ→ℝ, f(x)=x²',3,'f(2)=f(−2) ואין מקור למספר שלילי.'),
 F('f:ℝ→ℝ, f(x)=3x+5',0,'לכל y יש מקור יחיד.'),
 F('f:ℝ→ℝ, f(x)=0',3,'כל המקורות מגיעים ל-0.'),
 F('f:{1,2,3}→{a,b}, f={(1,a),(2,b),(3,a)}',2,'שני היעדים מתקבלים, a פעמיים.'),
 Q('f(x)=x², g(x)=4x. מהו (g∘f)(x)?',['4x²','16x²','4x','x²+4x'],'קודם מעלים בריבוע ואז מכפילים.',3),
 Q('h(x)=3x+5. מהי h⁻¹(y)?',['(y−5)/3','3y−5','y/3−5','(y+5)/3'],'פותרים y=3x+5 עבור x.',3),
 Q('מה התנאי להפיכות f:A→B?',['חח״ע ועל','חח״ע בלבד','על בלבד','A=B'],'כל יעד חייב מקור יחיד.',3),
 Q('f(n)=n+1, g(n)=n−1 כאשר n>0 ו-g(0)=17. מה נכון?',['g∘f=I, אך f∘g≠I','f∘g=I אך g∘f≠I','g=f⁻¹','שתי ההרכבות זהות'],'ב-0, f(g(0))=18.',3)]}
};
const practiceQuestions = [

    {
        question: "נתונים היחסים R = {(1,a), (2,b)} ו-S = {(a,x), (b,y)}. מהי ההרכבה לפי המעבר מ-A דרך B ל-C?",
        answers: [
            "{(1,x), (2,y)}",
            "{(a,1), (b,2)}",
            "{(1,y), (2,x)}",
            "∅"
        ],
        correct: 0,
        explanation: "האיבר a מחבר בין (1,a) ל-(a,x), ולכן מתקבל (1,x). האיבר b מחבר בין (2,b) ל-(b,y), ולכן מתקבל (2,y)."
    },

    {
        question: "נתונים R = {(1,a)} ו-S = {(b,x)}. מהי תוצאת ההרכבה?",
        answers: [
            "{(1,x)}",
            "{(a,b)}",
            "∅",
            "{(1,a), (b,x)}"
        ],
        correct: 2,
        explanation: "אין איבר משותף: היחס הראשון מסתיים ב-a, ואילו היחס השני מתחיל ב-b. לכן ההרכבה היא היחס הריק."
    },

    {
        question: "נתונים R = {(2,a), (3,b)} ו-S = {(a,c), (b,d)}. מהי התוצאה?",
        answers: [
            "{(2,c), (3,d)}",
            "{(2,d), (3,c)}",
            "{(a,c), (b,d)}",
            "∅"
        ],
        correct: 0,
        explanation: "ההתאמה דרך האיברים המשותפים היא: a מחבר בין 2 ל-c, ו-b מחבר בין 3 ל-d."
    },

    {
        question: "מה צריך להיות משותף כדי לחבר שני זוגות סדורים בהרכבת יחסים?",
        answers: [
            "האיבר הראשון בשני הזוגות",
            "האיבר השני בזוג הראשון והאיבר הראשון בזוג השני",
            "שני האיברים בזוג הראשון",
            "אין צורך באיבר משותף"
        ],
        correct: 1,
        explanation: "כדי לחבר זוגות, האיבר השני של הזוג הראשון חייב להיות שווה לאיבר הראשון של הזוג השני."
    },

    {
        question: "נתונים R = {(1,a), (2,a)} ו-S = {(a,x)}. מהי התוצאה?",
        answers: [
            "{(1,x)}",
            "{(2,x)}",
            "{(1,x), (2,x)}",
            "∅"
        ],
        correct: 2,
        explanation: "שני הזוגות ביחס הראשון מתחברים לזוג (a,x), ולכן מתקבלים שני זוגות חדשים: (1,x) ו-(2,x)."
    }

];
for(const q of practiceQuestions){topics.definition.questions.push(Q(q.question,[q.answers[q.correct],...q.answers.filter((_,i)=>i!==q.correct)],q.explanation,1))}
return {key,compose,sequence,equal,shuffle,fmt,fmtSet,has,trace,question,points,settle,hint,topics,sets,modes};
});




'use strict';
const E=RelationEngine,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const math=s=>'<bdi class="math" dir="ltr">'+esc(s)+'</bdi>';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('netlify_rc_v2_'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('netlify_rc_v2_'+k,JSON.stringify(v))}catch{}};
let active='welcome',lastFocus=null,noticeTimer;
const views={welcome:$('#welcome-view'),paths:$('#paths-view'),learning:$('#learning-view'),exam:$('#exam-view'),challenges:$('#challenges-view')};
function notify(s){$('#notice').textContent=s;$('#notice').classList.add('shown');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').classList.remove('shown'),3000)}
function nav(name){
 if(!views[name])return;stopLesson();closeTutor();active=name;
 Object.entries(views).forEach(([k,v])=>v.hidden=k!==name);
 document.body.dataset.world=name;$('.top-bar').hidden=!['welcome','paths','exam'].includes(name);
 if(name==='learning')renderLesson();if(name==='exam')renderExam();if(name==='challenges'){renderLab();showLabIntro()}
 window.scrollTo(0,0);
}
$('.start-button').onclick=()=>nav('paths');$('#back-to-welcome').onclick=()=>nav('welcome');
$$('.path-button').forEach(b=>b.onclick=()=>nav(b.dataset.path));
$$('[data-nav]').forEach(b=>b.onclick=()=>nav(b.dataset.nav));$('#exit-exam').onclick=()=>backToMainPaths();
$('#exit-learning').onclick=()=>{if(reviewReturn){returnToQuestion()}else nav('paths')};
const guide=$('#guide-overlay');
$('.guide-button').onclick=()=>{lastFocus=document.activeElement;guide.hidden=false;$('#close-guide').focus()};
function closeGuide(){guide.hidden=true;lastFocus?.focus()}
$('#close-guide').onclick=closeGuide;guide.onclick=e=>{if(e.target===guide)closeGuide()};
for(const language of ['hebrew','arabic'])$('#'+language+'-guide').onclick=()=>{for(const l of ['hebrew','arabic']){$('#guide-'+l).hidden=l!==language;$('#'+l+'-guide').classList.toggle('active',l===language);$('#'+l+'-guide').setAttribute('aria-pressed',l===language)}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!guide.hidden)closeGuide();else closeTutor()}if(e.key==='Tab'&&!guide.hidden){const b=[...guide.querySelectorAll('button')];if(e.shiftKey&&document.activeElement===b[0]){e.preventDefault();b.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===b.at(-1)){e.preventDefault();b[0].focus()}}});
function graph(groups,rels,highlight=null,labels=null){
 const width=groups.length*160,height=230,ys=(g,i)=>45+i*(150/Math.max(2,g.length-1)),xs=i=>80+i*160;
 let lines='',nodes='';
 rels.forEach((r,i)=>r.forEach(([a,b])=>{const x=xs(i),y=ys(groups[i],groups[i].indexOf(a)),xx=xs(i+1),yy=ys(groups[i+1],groups[i+1].indexOf(b)),d=Math.hypot(xx-x,yy-y),ux=(xx-x)/d,uy=(yy-y)/d,ex=xx-24*ux,ey=yy-24*uy,sx=x+24*ux,sy=y+24*uy,cl=highlight&&highlight[i]===a&&highlight[i+1]===b?'#ffd36b':i%2?'#a28dff':'#4cc9f0';lines+='<line x1="'+sx+'" y1="'+sy+'" x2="'+ex+'" y2="'+ey+'" stroke="'+cl+'" stroke-width="3"/><path d="M '+(ex-10*ux+5*uy)+' '+(ey-10*uy-5*ux)+' L'+ex+' '+ey+' L'+(ex-10*ux-5*uy)+' '+(ey-10*uy+5*ux)+'" fill="none" stroke="'+cl+'" stroke-width="3"/>'}));
 groups.forEach((g,i)=>{nodes+='<text x="'+xs(i)+'" y="19" class="graph-label">'+esc(labels?labels[i]:String.fromCharCode(65+i))+'</text>';g.forEach((a,j)=>{const x=xs(i),y=ys(g,j);nodes+='<circle cx="'+x+'" cy="'+y+'" r="22" fill="#162a47" stroke="'+(highlight&&highlight[i]===a?'#ffd36b':'#739ecb')+'" stroke-width="2"/><text x="'+x+'" y="'+(y+5)+'">'+esc(a)+'</text>'})});
 return '<svg class="relation-graph" dir="ltr" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+esc(rels.map(E.fmtSet).join(' ; '))+'">'+lines+nodes+'</svg>';
}
const R=[['1','a'],['2','b'],['3','b']],S=[['a','y'],['b','x'],['b','z']];
const lessons=[
 {title:'מהו יחס?',desc:'מהו יחס בין שתי קבוצות?',steps:[
 ['יחס הוא קבוצה של זוגות סדורים.','العلاقة هي مجموعة من الأزواج المرتبة.',[E.sets[0],E.sets[1]],[R],null,'R ⊆ A × B'],
 ['כל חץ מתאר זוג סדור, למשל (1,a).','كل سهم يمثل زوجاً مرتباً، مثلاً (1,a).',[E.sets[0],E.sets[1]],[R],['1','a'],'R = '+E.fmtSet(R)],
 ['אפשר שלמקור אחד יהיו כמה יעדים, או שלא יהיה לו יעד.','قد يكون للمصدر أكثر من هدف، أو لا يكون له هدف.',[E.sets[1],E.sets[2]],[S],null,'S = '+E.fmtSet(S)]]},
 {title:'הגדרת הרכבת יחסים',desc:'מגלים את האיבר המתווך ואת סדר ההרכבה.',steps:[
 ['כדי לחשב S∘R עוברים קודם ב-R ואז ב-S.','لحساب تركيب العلاقتين نبدأ بـ R ثم S.',E.sets,[R,S],null,'A → B → C'],
 ['המסלול 1 → a → y יוצר את הזוג (1,y).','المسار 1 ثم a ثم y ينتج الزوج (1,y).',E.sets,[R,S],['1','a','y'],'(1,y) ∈ S∘R'],
 ['כל זוג מקור–יעד עם מתווך מתאים שייך להרכבה.','كل زوج مصدر وهدف له وسيط مناسب ينتمي للتركيب.',E.sets,[R,S],null,'S∘R = '+E.fmtSet(E.compose(R,S))]]},
 {title:'דוגמאות פתורות',desc:'בודקים מה קורה כשהסדר משתנה או אין מתווך.',steps:[
 ['קודם R ואז S: קיים מסלול מ-1 ל-3.','أولاً R ثم S: يوجد مسار من 1 إلى 3.',[['1','2','3'],['1','2','3'],['1','2','3']],[[['1','2']],[['2','3']]],['1','2','3'],'S∘R = {(1,3)}'],
 ['בסדר ההפוך אין חץ המשך מ-3.','بالترتيب المعاكس لا يوجد سهم متابعة من 3.',[['1','2','3'],['1','2','3'],['1','2','3']],[[['2','3']],[['1','2']]],null,'R∘S = ∅'],
 ['לכן הרכבה אינה חילופית בדרך כלל.','لذلك تركيب العلاقات ليس تبادلياً بشكل عام.',[['1','2','3'],['1','2','3']],[[['1','3']]],null,'S∘R ≠ R∘S']]},
 {title:'הרכבת פונקציות וסיכום',desc:'הגדרה, מסלולים ופונקציות.',steps:[
 ['בפונקציה לכל איבר מקור יש בדיוק יעד אחד.','في الدالة لكل عنصر في المجال هدف واحد بالضبط.',[E.sets[0],E.sets[1]],[R],null,'f : A → B'],
 ['בפונקציה חח״ע אין שני מקורות לאותו יעד; פונקציה על מכסה כל יעד.','الدالة المتباينة لا تُرسل عنصرين إلى نفس الهدف؛ والدالة الشاملة تغطي كل الأهداف.',[E.sets[0],E.sets[1]],[R],null,'f(2)=f(3)=b'],
 ['זכרו: מצאו מתווך, עקבו אחר הסדר ורשמו זוגות ללא כפילות.','تذكروا: ابحثوا عن الوسيط، واتبعوا الترتيب، واكتبوا الأزواج دون تكرار.',E.sets,[R,S],null,'S∘R = '+E.fmtSet(E.compose(R,S))]]}
];
const checks=[
 [{q:'מהו יחס מ-A ל-B?',o:['תת־קבוצה של A×B','תמיד פונקציה','כל איברי A בלבד'],why:'יחס כולל זוגות סדורים מתוך המכפלה הקרטזית.'},{q:'חץ 1→a מסמן איזה זוג?',o:['(1,a)','(a,1)','(1,1)'],why:'ראשית המקור ואחר כך היעד.'}],
 [{q:'מהו האיבר המתווך במסלול 1→a→y?',o:['a','1','y'],why:'a משמש יעד של R ומקור של S.'},{q:'באיזה סדר מחשבים S∘R?',o:['R ואז S','S ואז R','אין משמעות לסדר'],why:'מיישמים קודם את היחס הימני.'}],
 [{q:'R={(1,2)}, S={(2,3)}. מהו S∘R?',o:['{(1,3)}','{(3,1)}','∅'],why:'1→2→3.'},{q:'האם S∘R תמיד שווה ל-R∘S?',o:['לא','כן','רק אם R ריק תמיד'],why:'סדר החצים משפיע על התוצאה.'}]
];
let lesson=read('lesson',{part:0,time:0,sub:false,passed:[],finished:false});lesson.playing=false;let timer=null,quiz=read('lessonQuiz',null),reviewReturn=false,partStep=-1,lessonBackup=null;
const duration=30;if(quiz&&(lesson.part>2||!checks[lesson.part]?.[quiz.index]))quiz=null;
function returnToQuestion(){stopLesson();if(lessonBackup){lesson=lessonBackup.lesson;quiz=lessonBackup.quiz;lessonBackup=null}reviewReturn=false;save('lesson',lesson);save('lessonQuiz',quiz);nav('exam')}
function stopLesson(){if(!reviewReturn)save('lessonQuiz',quiz);clearInterval(timer);timer=null;lesson.playing=false;try{speechSynthesis.cancel()}catch{}if($('#play-lesson'))$('#play-lesson').textContent='▶ הפעלה';save('lesson',reviewReturn&&lessonBackup?lessonBackup.lesson:lesson)}
function renderLesson(){
 const l=lessons[lesson.part];$('#review-context').hidden=true;$('.lesson-number').textContent='LESSON '+String(lesson.part+1).padStart(2,'0');
 $('.lesson-welcome h1').textContent=lesson.part===0?'ברוכים הבאים ללמידה!':l.title;$('.lesson-welcome > p').textContent=lesson.part===0?'כאן נלמד את נושא הרכבות היחסים שלב אחר שלב.':l.desc;
 $$('.lesson-part').forEach((b,i)=>{b.classList.toggle('active',i===lesson.part);b.setAttribute('aria-current',i===lesson.part?'step':'false')});
 $('#previous-part').disabled=lesson.part===0;$('#next-part').textContent=reviewReturn?'חזרה לשאלה':lesson.part===3?'החלק האחרון':'החלק הבא';$('#next-part').disabled=!reviewReturn&&lesson.part===3;
 $('#exit-learning').textContent=reviewReturn?'חזרה לשאלה ←':'יציאה מהלמידה ←';$('#exit-learning').classList.toggle('pulse-exit',lesson.finished&&!reviewReturn);
 $('#arabic-subtitles').setAttribute('aria-pressed',lesson.sub);$('#play-lesson').textContent=lesson.playing?'❚❚ השהיה':'▶ הפעלה';
 renderStage(true);renderCheck();
}
function renderStage(force=false){const l=lessons[lesson.part],i=Math.min(2,Math.floor(lesson.time/10)),step=l.steps[i],stage=$('#lesson-stage'),frame=lesson.time===0&&!lesson.playing?-3:lesson.time<1.5?-2:i;
 if(force||frame!==partStep){partStep=frame;stage.innerHTML=frame===-3?'<button type="button" class="stage-start" aria-label="הפעלת ההסבר"><span class="video-play-symbol">▶</span><span>אזור הצגת הסרטון וההסבר</span></button>':frame===-2?'<div class="chapter-title"><h2>'+esc(l.title)+'</h2></div>':graph(step[2],step[3],step[4])+'<div class="stage-formula">'+math(step[5])+'</div>';if(frame>=0)try{const v=speechSynthesis.getVoices().find(v=>/^he|^iw/i.test(v.lang));$('#voice-status').hidden=!!v;if(v&&lesson.playing){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(step[0]);u.voice=v;u.rate=+$('#video-speed').value;u.lang='he-IL';speechSynthesis.speak(u)}else if(!v)stage.insertAdjacentHTML('beforeend','<p>'+esc(step[0])+'</p>')}catch{$('#voice-status').hidden=false;stage.insertAdjacentHTML('beforeend','<p>'+esc(step[0])+'</p>')}}
 $('#arabic-caption').hidden=!lesson.sub||frame<0;$('#arabic-caption').textContent=lesson.sub&&frame>=0?step[1]:'';
 const timeline=$('#lesson-timeline');timeline.hidden=frame===-3;if(!timeline.children.length)timeline.innerHTML=lessons.map((p,j)=>'<button type="button" data-seek-part="'+j+'" aria-label="'+esc(p.title)+'" title="'+esc(p.title)+'"><span></span></button>').join('')+'<small dir="ltr"></small>';timeline.querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('current',j===lesson.part);b.classList.toggle('complete',lesson.passed.includes(j));b.querySelector('span').style.width=(j===lesson.part?Math.floor(lesson.time/duration*100):lesson.passed.includes(j)?100:0)+'%'});timeline.querySelector('small').textContent=Math.floor(lesson.time)+' / '+duration+'s';
}
function renderCheck(){const p=$('#lesson-check');p.hidden=!quiz;if(!quiz)return;const q=checks[lesson.part][quiz.index];p.innerHTML='<h3>בדיקת הבנה</h3><p>'+esc(q.q)+'</p><div class="choice-grid">'+quiz.order.map(i=>'<button data-lanswer="'+i+'" class="choice '+(quiz.pick!==null&&i===0?'right':quiz.pick===i?'wrong':'')+'" '+(quiz.pick!==null?'disabled':'')+'>'+esc(q.o[i])+'</button>').join('')+'</div>'+(quiz.pick===null?'':'<div role="status" class="feedback '+(quiz.pick===0?'good':'bad')+'"><strong>'+(quiz.pick===0?'✓ כל הכבוד!':'✗ לא בדיוק. נסו שוב.')+'</strong><p>'+esc(q.why)+'</p><button class="action" data-lact="'+(quiz.pick===0?'continue':'retry')+'">'+(quiz.pick===0?'ממשיכים':'שאלה נוספת')+'</button>'+ (quiz.pick!==0?'<button class="soft-button" data-lact="replay">צפייה חוזרת</button>':'')+'</div>');}
function part(n){stopLesson();lesson.part=Math.max(0,Math.min(3,n));lesson.time=0;lesson.finished=false;quiz=null;if(!reviewReturn)save('lessonQuiz',null);$('#exit-learning').classList.remove('pulse-exit');partStep=-1;renderLesson();save('lesson',reviewReturn&&lessonBackup?lessonBackup.lesson:lesson)}
function finishPart(){stopLesson();if(reviewReturn){notify('סיימתם את ההסבר. לחצו חזרה לשאלה.');return}if(lesson.part<3&&!lesson.passed.includes(lesson.part)){quiz={index:0,order:E.shuffle([0,1,2]),pick:null};save('lessonQuiz',quiz);renderCheck();$('#lesson-check').scrollIntoView({behavior:'smooth',block:'nearest'})}else if(lesson.part===3){lesson.finished=true;$('#lesson-stage').insertAdjacentHTML('beforeend','<div class="lesson-success">כל הכבוד! סיימתם את הלמידה בהצלחה!</div>');setTimeout(()=>{$('.lesson-success')?.remove();if(lesson.finished)$('#exit-learning').classList.add('pulse-exit')},3500);save('lesson',reviewReturn&&lessonBackup?lessonBackup.lesson:lesson)}else notify('סיימתם את החלק. אפשר להמשיך לחלק הבא.')}
$('#play-lesson').onclick=()=>{if(quiz){notify('ענו על שאלת ההבנה');return}if(lesson.playing){stopLesson();return}if(lesson.time>=duration)lesson.time=0;lesson.playing=true;$('#play-lesson').textContent='❚❚ השהיה';renderStage(true);timer=setInterval(()=>{lesson.time=Math.min(duration,lesson.time+.25*+$('#video-speed').value);renderStage();if(lesson.time>=duration)finishPart()},250)};
function jump(delta){if(quiz)return;lesson.time=Math.max(0,Math.min(duration-.1,lesson.time+delta));renderStage(true);save('lesson',reviewReturn&&lessonBackup?lessonBackup.lesson:lesson)}
$('#lesson-stage').addEventListener('click',e=>{if(e.target.closest('.stage-start'))$('#play-lesson').click()});
$('#rewind-video').onclick=()=>jump(-5);$('#forward-video').onclick=()=>jump(5);$('#video-speed').onchange=()=>renderStage(true);
$('.translate-row').addEventListener('click',e=>{if(!e.target.closest('#arabic-subtitles'))$('#arabic-subtitles').click()});
$('#arabic-subtitles').onclick=()=>{lesson.sub=!lesson.sub;$('#arabic-subtitles').setAttribute('aria-pressed',lesson.sub);renderStage(true);save('lesson',reviewReturn&&lessonBackup?lessonBackup.lesson:lesson)};
$('#previous-part').onclick=()=>part(lesson.part-1);$('#next-part').onclick=()=>{if(reviewReturn){returnToQuestion()}else if(lesson.part===3)finishPart();else part(lesson.part+1)};
$$('.lesson-part').forEach(b=>b.onclick=()=>part(+b.dataset.part));
$('#lesson-timeline').onclick=e=>{const b=e.target.closest('[data-seek-part]');if(b)part(+b.dataset.seekPart)};
$('#lesson-check').onclick=e=>{const b=e.target.closest('button');if(!b||!quiz)return;if(b.dataset.lanswer!==undefined&&quiz.pick===null){quiz.pick=+b.dataset.lanswer;if(quiz.pick===0&&!lesson.passed.includes(lesson.part))lesson.passed.push(lesson.part);save('lesson',lesson);save('lessonQuiz',quiz);renderCheck();$('#lesson-check [data-lact]')?.focus()}else if(b.dataset.lact==='retry'){quiz.index=(quiz.index+1)%2;quiz.pick=null;quiz.order=E.shuffle([0,1,2]);save('lessonQuiz',quiz);renderCheck();$('#lesson-check .choice')?.focus()}else if(b.dataset.lact==='replay'){part(lesson.part)}else if(b.dataset.lact==='continue'){part(lesson.part+1)}};
$('#toggle-sidebar').onclick=()=>{const sidebar=$('#lesson-sidebar');sidebar.hidden=!sidebar.hidden;$('.learning-layout').classList.toggle('sidebar-closed',sidebar.hidden);$('#toggle-sidebar').setAttribute('aria-expanded',!sidebar.hidden)};
const tutorButton = document.getElementById("ai-tutor");

let tutorWindow = null;
let tutorMessages = null;
let tutorInput = null;

// ===== CREATE CHAT WINDOW =====

function createTutorWindow() {

    if (tutorWindow) return;

    tutorWindow = document.createElement("div");
    tutorWindow.id = "tutor-chat-window";
    tutorWindow.dir = "rtl";

    tutorWindow.innerHTML = `
        <div class="tutor-chat-header">

            <div class="tutor-chat-heading">
                <span class="tutor-chat-avatar">🤖</span>

                <div>
                    <strong>המורה החכמה</strong>
                    <small>עזרה לפי נושא השיעור · תשובות מוכנות מראש</small>
                </div>
            </div>

            <button id="close-tutor-chat"
                    type="button"
                    aria-label="סגירת השיחה">✕</button>

        </div>

        <div id="tutor-chat-messages" aria-live="polite">

            <div class="tutor-message tutor-bot-message">
                <strong>המורה החכמה</strong>
                <p>
                    שלום! אני כאן כדי לעזור לך להבין את נושא
                    הרכבת היחסים. 😊
                    אפשר לשאול אותי שאלה או לבחור נושא מהרשימה.
                </p>
            </div>

        </div>

        <div class="tutor-quick-questions">

            <button type="button" data-question="מהי הרכבת יחסים?">
                מהי הרכבת יחסים?
            </button>

            <button type="button" data-question="תני לי דוגמה פתורה">
                דוגמה פתורה
            </button>

            <button type="button" data-question="איך פותרים תרגיל?">
                איך פותרים תרגיל?
            </button>

            <button type="button" data-question="מהו האיבר המשותף?">
                מהו האיבר המשותף?
            </button>

        </div>

        <form id="tutor-chat-form">

            <input
                id="tutor-chat-input"
                type="text"
                placeholder="כתבו את השאלה כאן..."
                autocomplete="off"
                required
            >

            <button type="submit" aria-label="שליחת השאלה">
                ➤
            </button>

        </form>
    `;

    $('#learning-view').appendChild(tutorWindow);

    tutorMessages = document.getElementById("tutor-chat-messages");
    tutorInput = document.getElementById("tutor-chat-input");

    document.getElementById("close-tutor-chat")
        .addEventListener("click", closeTutor);

    document.getElementById("tutor-chat-form")
        .addEventListener("submit", function (event) {

            event.preventDefault();

            const question = tutorInput.value.trim();

            if (!question) return;

            sendTutorMessage(question);

        });

    tutorWindow.querySelectorAll("[data-question]")
        .forEach(function (button) {

            button.addEventListener("click", function () {
                sendTutorMessage(button.dataset.question);
            });

        });

}

// ===== OPEN TUTOR =====

function openTutor() {

    stopLesson(); createTutorWindow(); $(".tutor-hint").hidden=true;save("tutorSeen",true);

    tutorWindow.classList.add("open");

    setTimeout(function () {
        tutorInput.focus();
        scrollTutorToBottom("auto");
    }, 250);

}

// ===== CLOSE TUTOR =====

function closeTutor() {

    if (tutorWindow) {
        tutorWindow.classList.remove("open");
    }

}

// ===== AUTOMATIC SCROLL =====

function scrollTutorToBottom(behavior = "smooth") {

    if (!tutorMessages) return;

    requestAnimationFrame(function () {

        tutorMessages.scrollTo({
            top: tutorMessages.scrollHeight,
            behavior: behavior
        });

        setTimeout(function () {
            tutorMessages.scrollTop = tutorMessages.scrollHeight;
        }, 150);

    });

}

// ===== ADD MESSAGE =====

function addTutorMessage(text, sender) {

    const message = document.createElement("div");

    message.className = sender === "user"
        ? "tutor-message tutor-user-message"
        : "tutor-message tutor-bot-message";

    const title = document.createElement("strong");

    title.textContent = sender === "user"
        ? "השאלה שלך"
        : "המורה החכמה";

    const paragraph = document.createElement("p");
    paragraph.textContent = text;

    message.appendChild(title);
    message.appendChild(paragraph);

    tutorMessages.appendChild(message);

    scrollTutorToBottom("smooth");

}

// ===== SMART ANSWERS - ALWAYS HEBREW =====

function getTutorAnswer(question) {

    const text = question.toLowerCase();
    if(/כאן|الجزء|הפרק|התרשים/.test(text))return lessons[lesson.part].steps[Math.min(2,Math.floor(lesson.time/10))][0];

    if (
        text.includes("מה זה הרכבת") ||
        text.includes("מהי הרכבת") ||
        text.includes("הסבר") ||
        text.includes("شرح") ||
        text.includes("شو يعني") ||
        text.includes("ما هو تركيب") ||
        text.includes("اشرح")
    ) {
        return "הרכבת יחסים היא פעולה שבה מחברים שני יחסים באמצעות איבר משותף.\n\nנניח שיש לנו שלוש קבוצות: A, B ו-C.\n\nהיחס הראשון מקשר בין איברים בקבוצה A לאיברים בקבוצה B.\nהיחס השני מקשר בין איברים בקבוצה B לאיברים בקבוצה C.\n\nכאשר האיבר השני בזוג הראשון שווה לאיבר הראשון בזוג השני, אפשר לחבר ביניהם ולקבל זוג חדש מקבוצה A לקבוצה C.\n\nבמילים פשוטות: אנחנו משתמשים באיבר המשותף כדי לעבור מקבוצה אחת לקבוצה אחרת.";
    }

    if (
        text.includes("דוגמה") ||
        text.includes("לדוגמה") ||
        text.includes("مثال") ||
        text.includes("اعطيني") ||
        text.includes("תני לי")
    ) {
        return "בואו נפתור דוגמה שלב אחר שלב:\n\nנתונות הקבוצות:\nA = {1, 2}\nB = {a, b}\nC = {x, y}\n\nהיחס הראשון:\nR = {(1,a), (2,b)}\n\nהיחס השני:\nS = {(a,x), (b,y)}\n\nעכשיו נחפש איבר משותף:\n\n1. בזוג (1,a), האיבר a משותף לזוג (a,x).\nלכן נקבל את הזוג החדש (1,x).\n\n2. בזוג (2,b), האיבר b משותף לזוג (b,y).\nלכן נקבל את הזוג החדש (2,y).\n\nהתוצאה הסופית היא:\n{(1,x), (2,y)}\n\nשימו לב: האיבר השני בזוג הראשון חייב להיות שווה לאיבר הראשון בזוג השני.";
    }

    if (
        text.includes("איך") ||
        text.includes("שלבים") ||
        text.includes("פותרים") ||
        text.includes("לפתור") ||
        text.includes("פתרון") ||
        text.includes("كيف") ||
        text.includes("خطوة") ||
        text.includes("حل")
    ) {
        return "כדי לפתור תרגיל בהרכבת יחסים, פעלו לפי השלבים הבאים:\n\n1. כתבו את הזוגות של היחס הראשון.\n\n2. קחו את האיבר השני מכל זוג.\n\n3. חפשו ביחס השני זוג שמתחיל באותו איבר.\n\n4. חברו את האיבר הראשון מהזוג הראשון עם האיבר השני מהזוג השני.\n\n5. כתבו את כל הזוגות החדשים שהתקבלו, ללא כפילויות.\n\nטיפ חשוב: תמיד חפשו את האיבר המשותף בין שני הזוגות.";
    }

    if (
        text.includes("האיבר המשותף") ||
        text.includes("משותף") ||
        text.includes("مشترك")
    ) {
        return "האיבר המשותף הוא איבר שמופיע בסוף זוג ביחס הראשון ובהתחלה של זוג ביחס השני.\n\nלדוגמה:\n(1,a) ו-(a,x)\n\nהאיבר a מופיע בשני הזוגות, ולכן הוא האיבר המשותף.\n\nבעזרתו אפשר ליצור זוג חדש:\n(1,x)";
    }

    if (
        text.includes("סדר") ||
        text.includes("כיוון") ||
        text.includes("הרכבה") ||
        text.includes("r∘s") ||
        text.includes("s∘r") ||
        text.includes("ترتيب")
    ) {
        return "חשוב לשים לב לסדר ההרכבה!\n\nהסימונים R∘S ו-S∘R עשויים לקבל פירוש שונה לפי המוסכמה שנלמדה בקורס.\n\nלכן, לפני שמתחילים לפתור, חשוב לבדוק כיצד המרצה הגדיר את סדר ההרכבה.\n\nלאחר מכן יש לעקוב אחר כיוון המעבר בין הקבוצות ולחפש את האיבר המשותף.";
    }

    if (
        text.includes("ריק") ||
        text.includes("אין זוג") ||
        text.includes("אין איבר") ||
        text.includes("فارغ") ||
        text.includes("لا يوجد")
    ) {
        return "אם לא נמצא איבר משותף שמחבר בין היחס הראשון ליחס השני, לא ניתן ליצור זוגות חדשים.\n\nבמקרה כזה ההרכבה היא היחס הריק:\n∅\n\nכלומר, אין אף זוג סדור בתוצאה.";
    }

    if (
        text.includes("יחס") ||
        text.includes("علاقة")
    ) {
        return "יחס במתמטיקה הוא קבוצה של זוגות סדורים.\n\nכל זוג סדור מתאר קשר בין שני איברים.\n\nלדוגמה:\nR = {(1,a), (2,b)}\n\nבהרכבת יחסים מחברים שני יחסים באמצעות איבר משותף, כדי ליצור קשר בין הקבוצה הראשונה לקבוצה האחרונה.";
    }

    if (
        text.includes("עזרה") ||
        text.includes("עזרי") ||
        text.includes("לעזור") ||
        text.includes("ממש") ||
        text.includes("مساعدة") ||
        text.includes("ساعد")
    ) {
        return "בשמחה! 😊 אני כאן כדי לעזור לך להבין את הנושא.\n\nאפשר לשאול אותי:\n\n• מהי הרכבת יחסים?\n• איך פותרים תרגיל?\n• תני לי דוגמה פתורה.\n• מהו האיבר המשותף?\n• מה קורה אם אין איבר משותף?\n\nאפשר גם לכתוב שאלה במילים שלך.";
    }

    return "אני עדיין לא יודעת לענות על השאלה הזאת.\n\nאפשר לנסות לנסח אותה בצורה אחרת, או לשאול אותי על אחד מהנושאים הבאים:\n\n• הגדרת הרכבת יחסים\n• האיבר המשותף\n• שלבי הפתרון\n• דוגמה פתורה\n• היחס הריק";
}

// ===== SEND MESSAGE =====

function sendTutorMessage(question) {

    if (!tutorMessages || !tutorInput) return;

    addTutorMessage(question, "user");

    tutorInput.value = "";

    const answer = getTutorAnswer(question);

    setTimeout(function () {
        addTutorMessage(answer, "bot");
        scrollTutorToBottom("smooth");
    }, 450);

}

// ===== TUTOR BUTTON =====

if (tutorButton) {
    tutorButton.addEventListener("click", openTutor);
}


if(read('tutorSeen',false))$('.tutor-hint').hidden=true;
const examView = views.exam;
const pathsView = views.paths;
const examContent = $('#exam-content');
const examOptions = $('.exam-options');
function renderExam() {
    // Use the original four cards and content layout.
    if (examContent.hidden) examOptions.hidden = false;
}
// =========================================
// EXAM REVIEW WORLD
// =========================================

// ===== EXAM HISTORY =====

let examHistory = read("originalExamHistory", []);

function saveExamAttempt(question, answer, correct, explanation) {

    examHistory.push({
        question: question,
        answer: answer,
        correct: correct,
        explanation: explanation,
        date: new Date().toLocaleDateString("he-IL")
    });
    save("originalExamHistory", examHistory);

}

// ===== EXAM QUESTIONS =====

const practiceQuestions = [

    {
        question: "נתונים היחסים R = {(1,a), (2,b)} ו-S = {(a,x), (b,y)}. מהי ההרכבה לפי המעבר מ-A דרך B ל-C?",
        answers: [
            "{(1,x), (2,y)}",
            "{(a,1), (b,2)}",
            "{(1,y), (2,x)}",
            "∅"
        ],
        correct: 0,
        explanation: "האיבר a מחבר בין (1,a) ל-(a,x), ולכן מתקבל (1,x). האיבר b מחבר בין (2,b) ל-(b,y), ולכן מתקבל (2,y)."
    },

    {
        question: "נתונים R = {(1,a)} ו-S = {(b,x)}. מהי תוצאת ההרכבה?",
        answers: [
            "{(1,x)}",
            "{(a,b)}",
            "∅",
            "{(1,a), (b,x)}"
        ],
        correct: 2,
        explanation: "אין איבר משותף: היחס הראשון מסתיים ב-a, ואילו היחס השני מתחיל ב-b. לכן ההרכבה היא היחס הריק."
    },

    {
        question: "נתונים R = {(2,a), (3,b)} ו-S = {(a,c), (b,d)}. מהי התוצאה?",
        answers: [
            "{(2,c), (3,d)}",
            "{(2,d), (3,c)}",
            "{(a,c), (b,d)}",
            "∅"
        ],
        correct: 0,
        explanation: "ההתאמה דרך האיברים המשותפים היא: a מחבר בין 2 ל-c, ו-b מחבר בין 3 ל-d."
    },

    {
        question: "מה צריך להיות משותף כדי לחבר שני זוגות סדורים בהרכבת יחסים?",
        answers: [
            "האיבר הראשון בשני הזוגות",
            "האיבר השני בזוג הראשון והאיבר הראשון בזוג השני",
            "שני האיברים בזוג הראשון",
            "אין צורך באיבר משותף"
        ],
        correct: 1,
        explanation: "כדי לחבר זוגות, האיבר השני של הזוג הראשון חייב להיות שווה לאיבר הראשון של הזוג השני."
    },

    {
        question: "נתונים R = {(1,a), (2,a)} ו-S = {(a,x)}. מהי התוצאה?",
        answers: [
            "{(1,x)}",
            "{(2,x)}",
            "{(1,x), (2,x)}",
            "∅"
        ],
        correct: 2,
        explanation: "שני הזוגות ביחס הראשון מתחברים לזוג (a,x), ולכן מתקבלים שני זוגות חדשים: (1,x) ו-(2,x)."
    }

];

// ===== SHUFFLE QUESTIONS =====

function shuffleQuestions(questions) {

    const shuffled = [...questions];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

// ===== EXAM PAGE NAVIGATION =====

// إخفاء البطاقات وإظهار الصفحة المختارة

function openExamSubPage() {

    if (examOptions) {
        examOptions.hidden = true;
    }

    examContent.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// الرجوع إلى بطاقات المراجعة

function backToExamOptions() {

    examContent.hidden = true;
    examContent.innerHTML = "";

    if (examOptions) {
        examOptions.hidden = false;
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// ===== العودة إلى المسارات الرئيسية الثلاثة =====

function backToMainPaths() {

    examView.hidden = true;
    examContent.hidden = true;
    examContent.innerHTML = "";

    if (examOptions) {
        examOptions.hidden = false;
    }

    nav("paths");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// ===== CREATE TWO EXAM BACK BUTTONS =====

function createExamBackButton() {

    return `
        <div class="exam-navigation-buttons">

            <button class="exam-back-button"
                    id="back-to-exam-options"
                    type="button">
                ← חזרה לאפשרויות החזרה
            </button>

            <button class="exam-home-button"
                    id="back-to-main-paths"
                    type="button">
                חזרה למסך הראשי
            </button>

        </div>
    `;
}

// ===== ATTACH BACK BUTTONS =====

function attachExamBackButton() {

    const optionsButton = document.getElementById("back-to-exam-options");
    const homeButton = document.getElementById("back-to-main-paths");

    if (optionsButton) {
        optionsButton.addEventListener("click", backToExamOptions);
    }

    if (homeButton) {
        homeButton.addEventListener("click", backToMainPaths);
    }

}

// ===== EXAM MODE BUTTONS =====

const examModeButtons = document.querySelectorAll("[data-exam-mode]");

examModeButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const mode = button.dataset.examMode;

        // شرح القواعد يبقى بالطريقة الحالية
        if (mode === "rules") {

            openExamSubPage();
            showRules();

        } else {

            // باقي الأقسام تفتح كصفحات مستقلة
            openExamSubPage();

            if (mode === "practice") {
                startExamQuestions("practice");

            } else if (mode === "past") {
                startExamQuestions("past");

            } else if (mode === "history") {
                showExamHistory();
            }

        }

    });

});

// =========================================
// RULES EXPLANATION PAGE
// =========================================

function showRules() {

    examContent.hidden = false;

    examContent.innerHTML = `

        <div class="exam-rules-card" dir="rtl">

            <div class="exam-rules-header">

                <div class="exam-option-icon">📖</div>

                <h2>הסבר הכללים</h2>

                <p>
                    בחלק הזה נלמד כיצד מחברים בין שני יחסים
                    וכיצד מוצאים את התוצאה של ההרכבה.
                </p>

            </div>

            <section class="rules-section">

                <h3>1. מהי הרכבת יחסים?</h3>

                <p>
                    הרכבת יחסים היא פעולה מתמטית שבה מחברים
                    שני יחסים באמצעות איבר משותף.
                </p>

                <p>
                    נניח שיש לנו שלוש קבוצות:
                    A, B ו-C.
                </p>

                <p>
                    היחס הראשון מחבר בין איברים בקבוצה A
                    לאיברים בקבוצה B.
                </p>

                <p>
                    היחס השני מחבר בין איברים בקבוצה B
                    לאיברים בקבוצה C.
                </p>

                <p>
                    באמצעות האיבר המשותף בקבוצה B
                    אפשר ליצור קשר חדש בין A ל-C.
                </p>

                <div class="rules-flow" dir="ltr"
                     style="display:flex; align-items:center; justify-content:center; gap:18px; flex-wrap:wrap; padding:25px; margin:20px 0; border-radius:15px; background:rgba(100,150,255,0.10);">

                    <div style="text-align:center;">
                        <strong style="font-size:28px;">A</strong>
                        <p>הקבוצה הראשונה</p>
                    </div>

                    <div style="text-align:center;">
                        <strong style="font-size:28px;">→</strong>
                        <p>R</p>
                    </div>

                    <div style="text-align:center;">
                        <strong style="font-size:28px;">B</strong>
                        <p>האיבר המשותף</p>
                    </div>

                    <div style="text-align:center;">
                        <strong style="font-size:28px;">→</strong>
                        <p>S</p>
                    </div>

                    <div style="text-align:center;">
                        <strong style="font-size:28px;">C</strong>
                        <p>הקבוצה האחרונה</p>
                    </div>

                </div>

            </section>

            <section class="rules-section">

                <h3>2. מהו הכלל החשוב ביותר?</h3>

                <p>
                    כדי לחבר שני זוגות סדורים,
                    צריך שהאיבר השני בזוג הראשון
                    יהיה שווה לאיבר הראשון בזוג השני.
                </p>

                <div class="rules-example"
                     style="padding:20px; margin:15px 0; border-radius:12px; background:rgba(100,150,255,0.10);">

                    <h4>דוגמה:</h4>

                    <p style="font-size:22px; text-align:center;">
                        (1,a) &nbsp;&nbsp; ו- &nbsp;&nbsp; (a,x)
                    </p>

                    <p>
                        האיבר a מופיע בסוף הזוג הראשון
                        ובהתחלה של הזוג השני.
                    </p>

                    <p>
                        לכן אפשר לחבר ביניהם ולקבל:
                    </p>

                    <p style="font-size:25px; text-align:center; font-weight:bold;">
                        (1,x)
                    </p>

                </div>

                <p>
                    שימו לב: אם אין איבר משותף,
                    לא ניתן לחבר בין הזוגות.
                </p>

            </section>

            <section class="rules-section">

                <h3>3. שלבי פתרון התרגיל</h3>

                <div class="rules-steps">

                    <div class="rules-step">
                        <strong>שלב 1</strong>
                        <p>
                            קוראים את שני היחסים הנתונים
                            ורושמים את כל הזוגות הסדורים.
                        </p>
                    </div>

                    <div class="rules-step">
                        <strong>שלב 2</strong>
                        <p>
                            מחפשים את האיבר השני בכל זוג
                            של היחס הראשון.
                        </p>
                    </div>

                    <div class="rules-step">
                        <strong>שלב 3</strong>
                        <p>
                            בודקים אם האיבר הזה מופיע
                            כאיבר הראשון באחד הזוגות של היחס השני.
                        </p>
                    </div>

                    <div class="rules-step">
                        <strong>שלב 4</strong>
                        <p>
                            מחברים את האיבר הראשון מהזוג הראשון
                            עם האיבר השני מהזוג השני.
                        </p>
                    </div>

                    <div class="rules-step">
                        <strong>שלב 5</strong>
                        <p>
                            רושמים את כל הזוגות החדשים
                            שהתקבלו. אם לא נמצא חיבור,
                            התוצאה היא היחס הריק.
                        </p>
                    </div>

                </div>

            </section>

            <section class="rules-section">

                <h3>4. דוגמה פתורה – שלב אחר שלב</h3>

                <p>נתונים היחסים הבאים:</p>

                <div class="rules-example"
                     style="padding:20px; margin:15px 0; border-radius:12px; background:rgba(100,150,255,0.10);">

                    <p style="font-size:20px; text-align:center;">
                        <bdi dir="ltr">R = {(1,a), (2,b)}</bdi>
                    </p>

                    <p style="font-size:20px; text-align:center;">
                        <bdi dir="ltr">S = {(a,x), (b,y)}</bdi>
                    </p>

                </div>

                <h4>החיבור הראשון:</h4>

                <p>
                    נבדוק את הזוג (1,a) ביחס R.
                </p>

                <p>
                    נמצא את הזוג שמתחיל ב-a ביחס S:
                    (a,x).
                </p>

                <p>
                    האיבר המשותף הוא a.
                    לכן נקבל:
                </p>

                <p style="font-size:22px; text-align:center; font-weight:bold;">
                    <bdi dir="ltr">1 → a → x ⇒ (1,x)</bdi>
                </p>

                <h4>החיבור השני:</h4>

                <p>
                    עכשיו נבדוק את הזוג (2,b) ביחס R.
                </p>

                <p>
                    נמצא את הזוג שמתחיל ב-b ביחס S:
                    (b,y).
                </p>

                <p>
                    האיבר המשותף הוא b.
                    לכן נקבל:
                </p>

                <p style="font-size:22px; text-align:center; font-weight:bold;">
                    <bdi dir="ltr">2 → b → y ⇒ (2,y)</bdi>
                </p>

                <div class="rules-result"
                     style="padding:20px; margin-top:20px; border-radius:12px; text-align:center; background:rgba(70,180,120,0.12);">

                    <h3>התוצאה הסופית</h3>

                    <p style="font-size:25px; font-weight:bold;">
                        <bdi dir="ltr">S ∘ R = {(1,x), (2,y)}</bdi>
                    </p>

                    <p>
                        הצלחנו ליצור שני זוגות חדשים
                        באמצעות האיברים המשותפים.
                    </p>

                </div>

            </section>

            <section class="rules-section">

                <h3>5. מה קורה כשאין איבר משותף?</h3>

                <p>נניח שנתונים היחסים:</p>

                <p style="font-size:20px; text-align:center;">
                    <bdi dir="ltr">R = {(1,a)}</bdi>
                </p>

                <p style="font-size:20px; text-align:center;">
                    <bdi dir="ltr">S = {(b,x)}</bdi>
                </p>

                <p>
                    היחס הראשון מסתיים באיבר a,
                    אבל היחס השני מתחיל באיבר b.
                </p>

                <p>
                    מכיוון ש-a אינו שווה ל-b,
                    אין איבר משותף שמאפשר לחבר ביניהם.
                </p>

                <div class="rules-result"
                     style="padding:20px; margin-top:15px; border-radius:12px; text-align:center; background:rgba(230,100,100,0.10);">

                    <h3>התוצאה</h3>

                    <p style="font-size:25px; font-weight:bold;">
                        ∅
                    </p>

                    <p>
                        התוצאה היא היחס הריק.
                    </p>

                </div>

            </section>

            <section class="rules-section">

                <h3>6. הרכבת פונקציות</h3>
                <p>אם <bdi dir="ltr">f: A → B</bdi> ו־<bdi dir="ltr">g: B → C</bdi>, מפעילים קודם את <bdi>f</bdi> ואחר כך את <bdi>g</bdi>.</p>
                <p dir="ltr">(g ∘ f)(x) = g(f(x))</p>
                <p>לדוגמה, אם <bdi dir="ltr">f(x) = x + 1</bdi> ו־<bdi dir="ltr">g(x) = 2x</bdi>, אז <bdi dir="ltr">g(f(3)) = 8</bdi> ואילו <bdi dir="ltr">f(g(3)) = 7</bdi>. הסדר חשוב.</p>
            </section>

            <section class="rules-section">
                <h3>⭐ דברים שחשוב לזכור</h3>

                <ul>
                    <li>
                        תמיד מחפשים איבר משותף בין שני היחסים.
                    </li>

                    <li>
                        האיבר השני בזוג הראשון צריך להיות שווה
                        לאיבר הראשון בזוג השני.
                    </li>

                    <li>
                        התוצאה מחברת בין הקבוצה הראשונה
                        לקבוצה האחרונה.
                    </li>

                    <li>
                        אם יש כמה אפשרויות חיבור,
                        צריך לבדוק את כולן.
                    </li>

                    <li>
                        אם אין אף חיבור אפשרי,
                        התוצאה היא היחס הריק ∅.
                    </li>
                </ul>

            </section>

            <div class="rules-back-area">

                <button id="back-from-rules" type="button">
                    חזרה למסך הראשי ←
                </button>

            </div>

        </div>

    `;

    document.getElementById("back-from-rules")
        .addEventListener("click", function () {

            backToExamOptions();

        });

}

// ===== START QUESTIONS =====

let currentQuestions = [];
let currentQuestionIndex = 0;
let currentMode = "practice";
let attemptAnswers = [];
let selectedAnswers = [];

function startExamQuestions(mode) {

    currentMode = mode;

    // The past-exam section currently contains original practice questions.
    // They are not presented as real past-exam questions.

    currentQuestions = shuffleQuestions(practiceQuestions).map(question => {
        const order = shuffleQuestions(question.answers.map((_, i) => i));
        return {...question, answers: order.map(i => question.answers[i]), correct: order.indexOf(question.correct)};
    });
    currentQuestionIndex = 0;
    attemptAnswers = [];
    selectedAnswers = [];

    showExamQuestion();
}

// ===== SHOW QUESTION =====

function showExamQuestion() {

    if (currentQuestionIndex >= currentQuestions.length) {
        showExamResults();
        return;
    }

    const question = currentQuestions[currentQuestionIndex];

    examContent.innerHTML = `
        <div class="exam-question-card" dir="rtl">

            <div class="exam-question-progress">
                שאלה ${currentQuestionIndex + 1} מתוך ${currentQuestions.length}
            </div>

            <h2>${question.question}</h2>

            <div class="exam-answers">

                ${question.answers.map(function (answer, index) {
                    return `
                        <button class="exam-answer-button"
                                data-answer="${index}">
                            <bdi dir="auto">${esc(answer)}</bdi>
                        </button>
                    `;
                }).join("")}

            </div>

            <div id="exam-feedback" aria-live="polite"></div>

            <nav class="question-nav" aria-label="ניווט שאלות">
                <button id="previous-exam-question" ${currentQuestionIndex===0?'disabled':''}>→ השאלה הקודמת</button>
                <button id="question-home">⌂ דף הבית</button>
                <button id="question-options">חזרה לאפשרויות</button>
                <button id="next-exam-question">${currentQuestionIndex===currentQuestions.length-1?'סיום התרגול':'השאלה הבאה ←'}</button>
            </nav>

        </div>
    `;

    attachExamBackButton();

    examContent.querySelectorAll("[data-answer]").forEach(function (button) {

        button.addEventListener("click", function () {

            if (selectedAnswers[currentQuestionIndex] !== undefined) return;

            checkExamAnswer(Number(button.dataset.answer));
        });

    });
    $('#previous-exam-question').onclick=()=>{if(currentQuestionIndex>0){currentQuestionIndex--;showExamQuestion();}};
    $('#next-exam-question').onclick=()=>{currentQuestionIndex++;showExamQuestion();};
    $('#question-home').onclick=()=>{backToMainPaths();nav('welcome');};
    $('#question-options').onclick=backToExamOptions;
    if(selectedAnswers[currentQuestionIndex]!==undefined) checkExamAnswer(selectedAnswers[currentQuestionIndex],true);
    window.scrollTo(0,0);
}

// ===== CHECK ANSWER =====

function checkExamAnswer(selectedAnswer, restoring=false) {

    const question = currentQuestions[currentQuestionIndex];

    if (!restoring && selectedAnswers[currentQuestionIndex] !== undefined) return;
    selectedAnswers[currentQuestionIndex]=selectedAnswer;
    const correct = selectedAnswer === question.correct;
    attemptAnswers[currentQuestionIndex] = correct;

    const feedback = document.getElementById("exam-feedback");

    const answerButtons = examContent.querySelectorAll("[data-answer]");

    answerButtons.forEach(function (button, index) {

        button.disabled = true;

        if (index === question.correct) {
            button.classList.add("correct-answer");
        }

        if (index === selectedAnswer && !correct) {
            button.classList.add("wrong-answer");
        }

    });

    if (!restoring) saveExamAttempt(
        question.question,
        question.answers[selectedAnswer],
        correct,
        question.explanation
    );

    feedback.innerHTML = `
        <div class="exam-explanation ${correct ? "correct-feedback" : "wrong-feedback"}">

            <h3>${correct ? "תשובה נכונה! כל הכבוד 🎉" : "התשובה אינה נכונה"}</h3>

             ${correct ? "" : '<p>התשובה הנכונה היא <bdi dir="auto">' + esc(question.answers[question.correct]) + '</bdi></p>'}
            <p>${esc(question.explanation)}</p>

        </div>
    `;



}

// ===== SHOW RESULTS =====

function showExamResults() {

    const correctAnswers = attemptAnswers.filter(Boolean).length;

    examContent.innerHTML = `
        <div class="exam-results-card" dir="rtl">

            ${createExamBackButton()}

            <div class="exam-results-icon">🏆</div>

            <h2>סיימתם את התרגול!</h2>

            <p>עניתם נכון על ${correctAnswers} מתוך ${currentQuestions.length} שאלות.</p>

            <button id="restart-exam">
                תרגול נוסף
            </button>

        </div>
    `;

    attachExamBackButton();

    document.getElementById("restart-exam")
        .addEventListener("click", function () {
            startExamQuestions(currentMode);
        });

}

// ===== SHOW EXAM HISTORY =====

function showExamHistory() {

    examContent.hidden = false;

    if (examHistory.length === 0) {

        examContent.innerHTML = `
            <div class="exam-history-card" dir="rtl">

                ${createExamBackButton()}

                <h2>היסטוריית ניסיונות</h2>

                <p>
                    עדיין אין ניסיונות להצגה.
                    התחילו לתרגל כדי לראות את ההתקדמות שלכם.
                </p>

            </div>
        `;

        attachExamBackButton();

        return;
    }

    examContent.innerHTML = `
        <div class="exam-history-card" dir="rtl">

            ${createExamBackButton()}

            <h2>היסטוריית ניסיונות</h2>

            ${examHistory.map(function (attempt, index) {

                return `
                    <div class="exam-history-item">

                        <h3>ניסיון ${index + 1} - ${attempt.date}</h3>

                        <p><strong>שאלה:</strong> ${attempt.question}</p>

                        <p><strong>התשובה שלך:</strong> ${attempt.answer}</p>

                        <p class="${attempt.correct ? "correct-history" : "wrong-history"}">
                            ${attempt.correct ? "תשובה נכונה" : "תשובה שגויה"}
                        </p>

                        <p><strong>הסבר:</strong> ${attempt.explanation}</p>

                    </div>
                `;

            }).join("")}

        </div>
    `;

    attachExamBackButton();

}


function card(title,body,action,label='כניסה'){return '<article class="world-card"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><button class="action" '+action+'>'+esc(label)+' ←</button></article>'}
/* Challenge lab only — original templates, continuous sessions. */
let lab=read('lab',{score:0,first:{},levels:{},level:null});
lab.first=lab.first||{};lab.levels=lab.levels||{};
let labMode='levels',boardBack='levels',labToastTimer,scoreTipTimer,introTimer;
const labels={1:'קל',2:'בינוני',3:'מתקדם'};
const titles={path:'מצאו את המסלול',pairs:'זוגות נכונים',connect:'בנו את היחס',build:'בנו את היחס',error:'בלש היחסים',missing:'השלימו את הזוג החסר',triple:'שלוש הרכבות',addarrow:'החץ החסר',order:'סדר ההרכבה'};
const levelRecord=()=>lab.levels[lab.level];
const listKey=xs=>xs.map(E.key).sort().join('|');
const baseRivals=[['נועה',220],['מיה',185],['איתי',150],['רים',120],['אדם',95],['ליאן',70],['יוסף',45],['תמר',20],['דניאל',0],['שלי',-5],['דנה',-10],['אורי',-15],['אמל',-20],['לילך',-25],['רוני',-30],['רנא',-35]];
// Clearly labeled simulated classmates. They do not represent real accounts.
const initialRivals=()=>[...baseRivals,...Array.from({length:83},(_,i)=>['מתרגל '+(i+17),-40-i*4])].map(([name,score],i)=>({id:'demo-'+i,name,score,order:i}));
if(!lab.demo||!Array.isArray(lab.demo.rivals)||lab.demo.rivals.length!==99)lab.demo={rivals:initialRivals(),turn:0};
function ranked(){return [...lab.demo.rivals.map(x=>({...x})),{id:'you',name:'אתם',score:lab.score,me:true,order:999}].sort((a,b)=>b.score-a.score||a.order-b.order)}
function rankOf(rank){return rank.findIndex(x=>x.me)}
function scoreText(){return lab.score+' נקודות'}
function saveLab(){save('lab',lab)}
function labToast(title,body='',variant='info'){
 const toast=$('#lab-toast');$('#lab-toast-title').textContent=title;$('#lab-toast-body').textContent=body;$('#lab-toast-body').hidden=!body;toast.dataset.kind=variant;toast.hidden=false;
 clearTimeout(labToastTimer);labToastTimer=setTimeout(()=>toast.hidden=true,4500);
}
function dismissPointTip(){clearTimeout(scoreTipTimer);$('#lab-score-tip').hidden=true}
function showPointTip(){
 if(read('labScoreTipSeen',false))return;
 save('labScoreTipSeen',true);$('#lab-score-tip').hidden=false;
 clearTimeout(scoreTipTimer);scoreTipTimer=setTimeout(dismissPointTip,9000);
}
function showLabIntro(){
 const overlay=$('#lab-opening');clearTimeout(introTimer);overlay.hidden=false;
 $('#opening-graph').innerHTML=graph(E.sets,[R,S],['1','a','y']);
 overlay.classList.remove('opening-active');void overlay.offsetWidth;overlay.classList.add('opening-active');
 const close=()=>{if(overlay.hidden)return;overlay.hidden=true;clearTimeout(introTimer);
  if(!read('labIntroV3Seen',false)){
   save('labIntroV3Seen',true);
   labToast('אתגרו את עצמכם, צברו נקודות והתחרו מול סטודנטים אחרים!','בגרסה זו הדירוג והמתחרים הם להדגמה בלבד.','welcome');
  }
  showPointTip();
 };
 $('#skip-opening').onclick=close;introTimer=setTimeout(close,1950);
}
// Variation uses relabeling bijections. It leaves all relation calculations intact.
const palettes=[
 [['1','2','3'],['a','b','c'],['x','y','z'],['p','q','r']],
 [['4','5','6'],['d','e','f'],['u','v','w'],['k','l','m']],
 [['7','8','9'],['j','k','l'],['s','t','u'],['α','β','γ']],
 [['0','2','4'],['b','d','f'],['m','n','o'],['π','ρ','σ']],
 [['2','5','8'],['g','h','i'],['r','s','t'],['A','B','C']]
];
function relabelQuestion(q,palette,serial=null){
 const from=q.groups.map(g=>[...g]);
 const to=from.map((g,i)=>g.map((_,j)=>serial===null?(q.type==='order'?palette[0][j]:palette[i][j]):(q.type==='order'?'n'+serial+'·'+(j+1):['a','b','c','d'][i]+serial+'·'+(j+1))));
 const relabel=(pair,i,j)=>[to[i][from[i].indexOf(pair[0])],to[j][from[j].indexOf(pair[1])]];
 const last=from.length-1,answerFrom=q.type==='addarrow'?1:0,answerTo=q.type==='addarrow'?2:last;
 q.groups=to;q.rels=q.rels.map((r,i)=>r.map(p=>relabel(p,i,i+1)));
 q.target=E.sequence(q.rels);
 q.choices=q.choices.map(p=>relabel(p,answerFrom,answerTo));
 q.answer=q.answer.map(k=>E.key(relabel(JSON.parse(k),answerFrom,answerTo)));
 if(q.given)q.given=q.given.map(p=>relabel(p,0,last));
 if(q.wanted)q.wanted=relabel(q.wanted,0,last);
 return q;
}
function decorateLabQuestion(q,n,rng=Math.random,serial=null){
 // Occasionally ask for the empty relation using deliberately unmatched intermediate elements.
 if(q.connect&&n>=7&&n%7===2&&q.type!=='order'){
  const g=q.groups;q.rels[0]=[[g[0][0],g[1][0]],[g[0][1],g[1][0]]];
  q.rels[1]=[[g[1][1],g[2][0]],[g[1][2],g[2][1]]];
  q.target=E.sequence(q.rels);q.answer=q.target.map(E.key);q.choices=[];
 }
 q=relabelQuestion(q,palettes[Math.floor(rng()*palettes.length)],serial);
 if(q.type==='path'&&q.answer.length){
  q.pathMode=true;q.pathEndpoints=JSON.parse(q.answer[0]);q.route=[null,null,null];
  q.prompt='מצאו מסלול תקין מהמקור אל היעד המבוקש. בחרו איבר אחד בכל קבוצה.';
 }
 q.emptyPick=false;
 q.signature=JSON.stringify([q.type,q.name,q.groups,q.rels.map(listKey),q.answer.slice().sort(),q.wanted||null,q.given?listKey(q.given):null]);
 return q;
}
function makeLabQuestion(level,n,recent,rng=Math.random){
 for(let i=0;i<60;i++){const q=decorateLabQuestion(E.question(level,n,rng),n,rng);if(!recent.includes(q.signature))return q}
 // Guaranteed distinct element names even under a deterministic random source.
 return decorateLabQuestion(E.question(level,n,rng),n,rng,n+1);
}
function nextLab(){
 const r=levelRecord();r.recent=r.recent||[];
 const recent=[...r.recent,...(r.q?[r.q.signature]:[])];
 const q=makeLabQuestion(lab.level,r.n,recent);
 r.recent=[...recent,q.signature].slice(-36);r.q=q;r.n++;r.checkpoint=false;saveLab();
}
function openLevel(l){
 if(!labels[l])return;
 lab.level=l;if(!lab.levels[l])lab.levels[l]={n:0,q:null,checkpoint:false};
 if(!levelRecord().q)nextLab();labMode='question';dismissPointTip();saveLab();renderLab();
}
// First skip at a scored level remains an explicitly provisional zero, as before.
function previewDelta(q,result){return E.points(q.level,!lab.first[q.level],result)}
function routeValid(q,route){
 if(!q.pathMode||!route||route.some(x=>x===null||x===undefined))return false;
 return route[0]===q.pathEndpoints[0]&&route[2]===q.pathEndpoints[1]&&q.rels.every((r,i)=>E.has(r,[route[i],route[i+1]]));
}
function canSubmit(q){return q.pathMode?(q.route.every(x=>x!==null&&x!==undefined)):q.connect?(q.select.length>0||!!q.emptyPick):q.select.length>0}
function answerCorrect(q){
 if(q.pathMode)return routeValid(q,q.route);
 if(q.connect&&q.emptyPick)return q.answer.length===0;
 return E.equal(q.select,q.answer);
}
function advanceDemoRival(){
 // Advance a simulated rival only after every fourth resolved scored question.
 // When the learner has reached the top, move the leading rival instead of inventing alerts.
 lab.demo.turn=(lab.demo.turn||0)+1;if(lab.demo.turn%4!==0)return null;
 const standings=ranked(),idx=rankOf(standings);
 const rival=idx===0?standings[1]:standings.find(x=>!x.me);
 if(!rival)return null;
 const entry=lab.demo.rivals.find(x=>x.id===rival.id);
 entry.score+=1+(Math.floor(lab.demo.turn/4)%3);
 return entry.id;
}
function competitionEvent(before,after,oldScore,newScore,moved){
 const a=rankOf(before),b=rankOf(after),me=after[b];
 if(a<0||b<0)return null;
 // A new lower-ranked rival is a real local rank change, not a fixed notification.
 if(newScore>oldScore&&b<a){
  const passed=before.slice(0,a).filter(x=>after.findIndex(y=>y.id===x.id)>b);
  if(passed.length)return {kind:'advance',title:'עקפתם את '+passed.at(-1).name+'!',body:'כל הכבוד! התקדמתם בדירוג ההדגמה. המשיכו כך!'};
 }
 if(newScore>oldScore&&b>0){
  const gap=after[b-1].score-me.score+1,previous=a>0?before[a-1].score-oldScore+1:Infinity;
  if(gap>=1&&gap<=5&&(gap<previous||before[a-1]?.id!==after[b-1].id))return {kind:'near',title:'עוד '+gap+' נקודות ותעקפו את '+after[b-1].name+'!',body:'אתם מתקרבים למקום '+b+' בדירוג ההדגמה.'};
 }
 if(a===0&&b===0&&moved&&after[1]?.id===moved){
  const oldR=before.find(x=>x.id===moved),newGap=newScore-after[1].score,oldGap=oldScore-oldR.score;
  if(newGap<=5&&newGap>0&&newGap<oldGap)return {kind:'warning',title:'אווו... אתם בסכנה!',body:'מתחרה בהדגמה מתקרב למקום הראשון שלכם! אל תורידו הילוך!'};
 }
 return null;
}
function settleLab(q,result){
 if(q.resolved)return false;
 const before=ranked(),old=lab.score;
 if(!E.settle(lab,q,result))return false;
 // Finish the batch in-place as soon as its third question is resolved.
 const r=levelRecord();if(r&&r.q===q&&r.n%3===0)r.checkpoint=true;
 if(q.level>1){const moved=advanceDemoRival(),event=competitionEvent(before,ranked(),old,lab.score,moved);
  if(event)labToast(event.title,event.body,event.kind);
 }
 saveLab();return true;
}
function explanation(q){
 const correct=q.answer.map(k=>JSON.parse(k));
 if(q.pathMode){
  const trace=E.trace(q.rels,...q.pathEndpoints);
  const wrong=q.resolved.result==='wrong'?'בדקו שהמקור והיעד תואמים לזוג המבוקש ושכל שני איברים סמוכים מחוברים בחץ. ':'';
  return {text:wrong+'מסלול אפשרי: '+trace.join(' → ')+'. כך מתקבל '+E.fmt(q.pathEndpoints)+'.',trace};
 }
 if(q.type==='addarrow'){
  const a=correct[0],rels=[q.rels[0],[...q.rels[1],a]],trace=E.trace(rels,...q.wanted);
  return {text:'הוספת החץ '+E.fmt(a)+' ל-S יוצרת את המסלול '+(trace||[]).join(' → ')+', ולכן '+E.fmt(q.wanted)+' שייך להרכבה.',trace:null,rels};
 }
 if(q.type==='error')return {text:'הזוג '+E.fmt(correct[0])+' אינו שייך להרכבה, כי אין איבר מתווך שמחבר את המקור ליעד.'};
 if(q.type==='missing'){
  const a=correct[0],trace=E.trace(q.rels,...a);return {text:'הזוג החסר '+E.fmt(a)+' מתקבל מהמסלול '+trace.join(' → ')+'.',trace};
 }
 const chosen=q.select||[],extra=chosen.filter(k=>!q.answer.includes(k)),missing=q.answer.filter(k=>!chosen.includes(k)),p=q.type==='path'?correct[0]:q.target[0],trace=p?E.trace(q.rels,...p):null;
 let text=(q.resolved.result==='wrong'&&q.multi?'זוגות חסרים: '+E.fmtSet(missing.map(JSON.parse))+' · זוגות מיותרים: '+E.fmtSet(extra.map(JSON.parse))+'. ':'');
 if(q.target.length===0)text+='אין איבר מתווך משותף, ולכן ההרכבה היא היחס הריק ∅.';
 else if(q.type==='path')text+='הזוג הנכון '+E.fmt(p)+' מתקבל מהמסלול '+trace.join(' → ')+'.';
 else text+='היחס הנכון: '+E.fmtSet(q.target)+(trace?' · לדוגמה '+trace.join(' → '):'')+'.';
 return {text,trace};
}
function showLabFeedback(q){
 const d=q.resolved;if(!d)return '';
 const info=explanation(q),success=d.result==='correct';
 const visual=q.connect?graph([q.groups[0],q.groups.at(-1)],[q.target],null,['מקור','יעד']):info.trace||info.rels?graph(q.groups,info.rels||q.rels,info.trace,q.type==='order'?['A','A','A']:null):'';
 return '<div role="status" class="feedback '+(success?'good':'bad')+'"><strong>'+(success?'✓ מצוין! כל הכבוד!':d.result==='skip'?'דילגתם – הנה הפתרון':'✗ לא בדיוק. בואו נבדוק יחד')+'</strong><p>'+esc(info.text)+'</p>'+visual+(q.level>1?'<p class="delta">'+(d.delta>0?'+':'')+d.delta+' נקודות</p>':'')+'</div>';
}
function renderBoard(p){
 const rank=ranked(),i=rankOf(rank),me=rank[i];
 p.innerHTML='<button data-lab="backboard" class="soft-button">חזרה למעבדה</button><div class="world-card board-card"><h1>טבלת המובילים</h1><p class="muted">הדגמה מקומית · שמות ונקודות וירטואליים בלבד. אין תחרות מקוונת.</p><div class="board-summary"><div><small>המקום שלכם</small><strong>'+ (i+1)+' / '+rank.length+'</strong></div><div><small>הנקודות שלכם</small><strong>'+me.score+'</strong></div></div><div class="board-scroll" tabindex="0" aria-label="טבלת דירוג נגללת"><table><thead><tr><th>מקום</th><th>שם</th><th>נקודות</th></tr></thead><tbody>'+rank.map((x,j)=>'<tr class="rank-'+(j<7?'green':j<14?'yellow':'red')+' '+(x.me?'me':'')+'" '+(x.me?'aria-current="true"':'')+'><td><span class="rank-mark">'+(j<3?['🥇','🥈','🥉'][j]+' '+(j+1):j+1)+'</span></td><td>'+esc(x.name)+(x.me?' <span class="here-label">אתם כאן</span>':'')+'</td><td>'+x.score+'</td></tr>').join('')+'</tbody></table></div></div>';
 const row=p.querySelector('.me'),scroll=p.querySelector('.board-scroll');
 if(row&&scroll){scroll.scrollTop=row.offsetTop-scroll.offsetTop-scroll.clientHeight/2+row.clientHeight/2;row.scrollIntoView?.({block:'nearest'});}
}
function levelCard(l){
 const r=lab.levels[l],isEasy=l===1,description=['מסלולים, זוגות וחצים · הכרת היסודות','בנייה, איתור שגיאות והשלמה','שלושה יחסים, חץ חסר וסדר הרכבה'][l-1],icons=['↝','⇄','∘'];
 return '<article class="world-card lab-level-card"><div class="level-card-head"><span class="level-symbol" aria-hidden="true">'+icons[l-1]+'</span><span class="level-tag">'+(isEasy?'ללא נקודות':'עם ניקוד')+'</span></div><h3>'+labels[l]+'</h3><p>'+description+'</p>'+(r?.q?'<p class="level-progress">שאלה '+r.n+(r.q.resolved?' · נפתרה':' · בתהליך')+'</p>':'')+'<button class="action" data-level="'+l+'">'+(r?.q?'המשך':'התחלה')+' ←</button></article>';
}
function renderRoute(q){
 return '<div class="route-panel"><p class="connection-instructions">בחרו מקור, מתווך ויעד לפי החצים.</p><div class="route-columns" dir="ltr">'+q.groups.map((g,i)=>'<div class="route-column"><span class="route-heading">'+['A','B','C'][i]+'</span>'+g.map(x=>'<button class="choice chip '+(q.route[i]===x?'selected':'')+'" data-lab="route" data-column="'+i+'" data-value="'+esc(x)+'" aria-pressed="'+(q.route[i]===x)+'" '+(q.resolved?'disabled':'')+'>'+esc(x)+'</button>').join('')+'</div>'+(i<2?'<span class="route-arrow" aria-hidden="true">→</span>':'')).join('')+'</div><div class="route-display" dir="ltr">'+q.route.map(x=>x===null?'?':esc(x)).join(' → ')+'</div></div>';
}
function renderConnections(q){
 const chip=(x,action)=>'<button class="choice chip '+(q.source===x&&action==='source'?'selected':'')+'" data-lab="'+action+'" data-value="'+esc(x)+'" aria-label="'+(action==='source'?'מקור ':'יעד ')+esc(x)+'" '+(q.resolved?'disabled':'')+'>'+esc(x)+'</button>';
 return '<p class="connection-instructions">גררו חץ ממקור ליעד, או בחרו מקור ואז יעד.</p><div class="pair-visual" dir="ltr"><svg class="pair-edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="pair-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0,0 L5,2.5 L0,5 Z" fill="context-stroke"/></marker></defs>'+q.select.map(k=>{const [a,b]=JSON.parse(k),i=q.groups[0].indexOf(a),j=q.groups.at(-1).indexOf(b);return '<line x1="23" y1="'+((i+.5)*100/q.groups[0].length)+'" x2="77" y2="'+((j+.5)*100/q.groups.at(-1).length)+'" stroke="'+(q.resolved&&!q.answer.includes(k)?'#ff8b9a':'#8ce8c9')+'" stroke-width="2.5" vector-effect="non-scaling-stroke" marker-end="url(#pair-arrow)"/>'}).join('')+'<line id="drag-edge" stroke="#ffd08c" stroke-dasharray="6 5" vector-effect="non-scaling-stroke" stroke-width="2.5" visibility="hidden" marker-end="url(#pair-arrow)"/></svg><div class="pair-column">'+q.groups[0].map(x=>chip(x,'source')).join('')+'</div><div class="pair-column">'+q.groups.at(-1).map(x=>chip(x,'target')).join('')+'</div></div><div class="chosen"><strong>הזוגות שבניתם</strong><div class="chips">'+(q.select.length?q.select.map(k=>'<button data-lab="select" data-value="'+esc(k)+'" class="choice chip '+(q.resolved?(q.answer.includes(k)?'right':'wrong'):'selected')+'" '+(q.resolved?'disabled':'')+'>'+esc(E.fmt(JSON.parse(k)))+(q.resolved?'':' ×')+'</button>').join(''):'<span class="muted">'+(q.emptyPick?'∅ · יחס ריק':'טרם נבחרו זוגות')+'</span>')+'</div><button class="soft-button '+(q.emptyPick?'empty-selected':'')+'" data-lab="empty" aria-pressed="'+!!q.emptyPick+'" '+(q.resolved?'disabled':'')+'>∅ היחס הריק</button></div>';
}
function renderLab(){
 const p=$('#lab-content'),easy=labMode==='question'&&lab.level===1;
 $('#lab-score').textContent=scoreText();$('#lab-score-wrap').hidden=easy;$('#leaderboard-button').hidden=easy;
 if(labMode==='board'){renderBoard(p);return}
 if(labMode==='levels'){
  p.innerHTML='<div class="world-intro"><h1>בחרו את רמת האתגר</h1><p>בחרו את הרמה והתחילו לשחק. כל הרמות פתוחות בגרסת ההדגמה.</p></div><div class="world-grid">'+[1,2,3].map(levelCard).join('')+'</div><div class="world-card rules"><h3>כללי הניקוד</h3><div class="points-table-wrap"><table class="points-table"><thead><tr><th>תשובה</th><th>בינוני</th><th>מתקדם</th></tr></thead><tbody><tr><td>נכונה · שאלה ראשונה</td><td>+10</td><td>+15</td></tr><tr><td>שגויה · שאלה ראשונה</td><td>0</td><td>0</td></tr><tr><td>נכונה · בהמשך</td><td>+5</td><td>+10</td></tr><tr><td>שגויה או דילוג · בהמשך</td><td>−3</td><td>−3</td></tr></tbody></table></div><p class="muted">קל ללא ניקוד. הנקודות משותפות לבינוני ולמתקדם. דילוג ראשון ללא קנס בינתיים; ההתקדמות נשמרת בדפדפן בלבד.</p></div>';return;
 }
 const r=levelRecord(),q=r.q;
 // Migrate an older resolved third question without removing or duplicating points.
 if(q.resolved&&r.n%3===0&&!r.checkpoint){r.checkpoint=true;saveLab()}
 let options=q.pathMode?renderRoute(q):q.connect?renderConnections(q):'<div class="choice-grid">'+q.choices.map(x=>{const k=E.key(x),chosen=q.select.includes(k);return '<button data-lab="select" data-value="'+esc(k)+'" class="choice '+(q.resolved?(q.answer.includes(k)?'right':chosen?'wrong':''):chosen?'selected':'')+'" aria-pressed="'+chosen+'" '+(q.resolved?'disabled':'')+'>'+math(E.fmt(x))+(q.resolved&&q.answer.includes(k)?' ✓':'')+'</button>'}).join('')+'</div>';
 const progress=((r.n-1)%3)+1,number='<span class="pill" aria-label="שאלה '+progress+' מתוך מקבץ של 3">'+progress+' / 3</span>';
 const emphasis=q.pathMode?' · '+math(E.fmt(q.pathEndpoints)):q.wanted?' · '+math(E.fmt(q.wanted)):q.given?' · '+math(E.fmtSet(q.given)):'';
 const controls=q.resolved?'':'<div class="actions lab-tools"><button data-lab="hint" class="soft-button" aria-expanded="'+!!q.hint+'">רמז</button>'+(q.multi||q.pathMode?'<button data-lab="clear" class="soft-button">ניקוי בחירה</button>':'')+'</div>'+(q.hint?'<p class="hint-box">'+esc(E.hint(q))+'</p>':'');
 const checkpoint='<div class="checkpoint-panel"><h3>סיימתם 3 שאלות! כל הכבוד!</h3><p>עד כה: '+r.n+' שאלות ברמה '+labels[lab.level]+'</p><div class="actions"><button data-lab="more" class="action next-pulse">להמשיך לשאלות נוספות</button>'+(lab.level<3?'<button data-lab="up" class="soft-button">לעבור לשלב הבא</button>':'')+'</div></div>';
 const skip=previewDelta(q,'skip');
 const next=q.resolved?(r.checkpoint?checkpoint:'<button class="action next-pulse" data-lab="next">השאלה הבאה ←</button>'):'<button class="action lab-check" data-lab="check" '+(canSubmit(q)?'':'disabled')+'>בדיקה</button><button class="soft-button lab-skip" data-lab="skip">השאלה הבאה ←<small>דילוג'+(q.level>1?' · '+(skip===0?'0':skip)+' נקודות':'')+'</small></button>';
 p.innerHTML='<button data-lab="levels" class="soft-button">בחירת רמה</button><article class="world-card exercise-card"><div class="panel-top"><div><span class="eyebrow">שלב '+labels[lab.level]+'</span><h2>שאלה '+r.n+' | '+titles[q.type]+'</h2></div>'+number+'</div><div class="progress" role="progressbar" aria-label="התקדמות במקבץ של שלוש שאלות" aria-valuemin="0" aria-valuemax="3" aria-valuenow="'+(q.resolved?progress:progress-1)+'"><span style="width:'+((q.resolved?progress:progress-1)/3*100)+'%"></span></div><p class="question-text">'+esc(q.prompt)+'</p><div class="formula-box">'+math(q.name)+emphasis+'</div>'+graph(q.groups,q.rels,q.pathMode?q.route:null,q.type==='order'?['A','A','A']:null)+'<div class="relation-legend">'+q.rels.map((v,i)=>math((q.name==='R ∘ S'?['S','R']:['R','S','T'])[i]+' = '+E.fmtSet(v))).join('')+'</div>'+controls+options+showLabFeedback(q)+'<div class="actions lab-bottom">'+next+'</div></article>';
}
function addPair(q,source,target){const k=E.key([source,target]);if(!q.select.includes(k))q.select.push(k);q.emptyPick=false;q.source=null}
$('#lab-content').onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.lab,v=b.dataset.value;
 if(b.dataset.level){openLevel(+b.dataset.level);return}
 if(a==='backboard'){labMode=boardBack;renderLab();return}
 if(a==='levels'){labMode='levels';saveLab();renderLab();return}
 const r=levelRecord(),q=r?.q;if(!q)return;
 if(a==='more'&&r.checkpoint){nextLab()}
 else if(a==='up'&&r.checkpoint&&lab.level<3){openLevel(lab.level+1);return}
 else if(a==='hint'&&!q.resolved){q.hint=!q.hint}
 else if(a==='clear'&&!q.resolved){q.select=[];q.source=null;q.emptyPick=false;if(q.pathMode)q.route=[null,null,null]}
 else if(a==='route'&&!q.resolved&&q.pathMode){const i=+b.dataset.column;if(q.groups[i]?.includes(v))q.route[i]=v}
 else if(a==='empty'&&!q.resolved&&q.connect){q.emptyPick=!q.emptyPick;q.select=[];q.source=null}
 else if(a==='source'&&!q.resolved&&q.connect){q.source=v;q.emptyPick=false}
 else if(a==='target'&&!q.resolved&&q.connect){if(!q.source){labToast('בחרו קודם איבר מקור');return}addPair(q,q.source,v)}
 else if(a==='select'&&!q.resolved){if(q.select.includes(v))q.select=q.select.filter(x=>x!==v);else q.select=q.multi?[...q.select,v]:[v];q.emptyPick=false}
 else if(a==='check'&&!q.resolved&&canSubmit(q)){settleLab(q,answerCorrect(q)?'correct':'wrong')}
 else if(a==='skip'&&!q.resolved){settleLab(q,'skip')}
 else if(a==='next'&&q.resolved&&!r.checkpoint){nextLab()}
 saveLab();renderLab();
 const focus=[...$('#lab-content').querySelectorAll('button:not(:disabled)')].find(x=>x.dataset.lab===a&&x.dataset.value===v)||$('#lab-content [data-lab="next"], #lab-content [data-lab="more"], #lab-content [data-lab="check"]:not(:disabled)');
 focus?.focus({preventScroll:true});
};
let arrowDrag=null;
$('#lab-content').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-lab="source"]');const panel=b?.closest('.pair-visual');if(!panel||b.disabled)return;arrowDrag={source:b.dataset.value,panel,x:e.clientX,y:e.clientY,dragging:false,pointer:e.pointerId}});
document.addEventListener('pointermove',e=>{if(!arrowDrag||e.pointerId!==arrowDrag.pointer)return;if(Math.hypot(e.clientX-arrowDrag.x,e.clientY-arrowDrag.y)<7&&!arrowDrag.dragging)return;arrowDrag.dragging=true;const r=arrowDrag.panel.getBoundingClientRect(),l=arrowDrag.panel.querySelector('#drag-edge');if(l){for(const [k,v] of Object.entries({x1:(arrowDrag.x-r.left)/r.width*100,y1:(arrowDrag.y-r.top)/r.height*100,x2:(e.clientX-r.left)/r.width*100,y2:(e.clientY-r.top)/r.height*100}))l.setAttribute(k,v);l.setAttribute('visibility','visible')}});
document.addEventListener('pointercancel',()=>{arrowDrag?.panel.querySelector('#drag-edge')?.setAttribute('visibility','hidden');arrowDrag=null});
document.addEventListener('pointerup',e=>{if(!arrowDrag||e.pointerId!==arrowDrag.pointer)return;const d=arrowDrag;arrowDrag=null;d.panel.querySelector('#drag-edge')?.setAttribute('visibility','hidden');if(!d.dragging)return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-lab="target"]');if(!b||b.disabled||!d.panel.contains(b))return;const q=levelRecord()?.q;if(!q||q.resolved)return;addPair(q,d.source,b.dataset.value);saveLab();renderLab()});
$('#leaderboard-button').onclick=()=>{dismissPointTip();if(labMode==='board')labMode=boardBack;else{boardBack=labMode;labMode='board'}renderLab()};
function leaveLab(){labMode='levels';dismissPointTip();clearTimeout(introTimer);$('#lab-opening').hidden=true;$('#lab-toast').hidden=true;saveLab();nav('paths')}
$('#exit-lab').onclick=()=>{if(labMode==='question'||(labMode==='board'&&boardBack==='question'))$('#exit-dialog').showModal();else leaveLab()};
$('#confirm-stay').onclick=()=>$('#exit-dialog').close();$('#confirm-exit').onclick=()=>{$('#exit-dialog').close();leaveLab()};
$('#dismiss-score-tip').onclick=dismissPointTip;$('#dismiss-lab-toast').onclick=()=>{$('#lab-toast').hidden=true;clearTimeout(labToastTimer)};


document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLesson()});window.addEventListener('pagehide',stopLesson);
nav('welcome');
