/* בדיקת רגרסיה לשורות בעמוד בגלילה למטה (#26): node tests/page-lines.test.js src/index.html
   מריצה את geometry() מתוך index.html בכמה גובהי מסך וגדלי אות, ומדמה את מה שנראה במסך
   כשעומדים על עמוד (scrollToPage: scrollTop = i*(H+gap), ריפוד הרצועה למעלה = padB).
   בודקת: (1) כל שורות העמוד נראות במלואן – אין שורה חתוכה; (2) שום פיקסל משורה של העמוד הבא
   או הקודם לא נראה; (3) מספר השורות הוא המרבי שנכנס במסך; (4) בגלילה לצד ובמספר שורות ידני – כמו קודם. */
const fs=require('fs');const s=fs.readFileSync(process.argv[2]||'src/index.html','utf8');
const a=s.indexOf('function geometry(){'),b=s.indexOf('const sigOf=');
if(a<0||b<0){console.log('FAIL geometry() not found');process.exit(1)}
const code=s.slice(a,b)+';return ()=>{geometry();return L};';
let bad=0,n=0;const fail=(...m)=>{bad++;console.log('FAIL',...m)};
function run(st,vw,vh){
  const ST={pageW:97,cols:2,cgap:44,py:20,lines:0,...st};
  const $=()=>({clientWidth:vw,clientHeight:vh});
  return new Function('$','ST','let L;'+code)($,ST)();
}
for(const vh of [480,600,641,700,733,768,800,864,900,1000,1080,1300])
for(const fsz of [16,18,20,25,28,32,40])
for(const lhr of [1.3,1.5,1.8]){
  n++;const L=run({mode:'v',fs:fsz,lh:lhr},1200,vh);
  const lh=Math.round(fsz*lhr),py=20,padB=L.padB??L.pad,P=L.H+L.gap;
  const tag=`vh=${vh} fs=${fsz} lh=${lhr}:`;
  if(L.lh!==lh)fail(tag,'lh',L.lh,lh);
  const i=3,top=i*P,bot=top+vh;                       // המסך כשעומדים על עמוד 4
  const textTop=k=>padB+k*P+py,textBot=k=>textTop(k)+L.lines*lh;
  if(textTop(i)<top||textBot(i)>bot)fail(tag,'שורה חתוכה בעמוד הנוכחי',textTop(i)-top,textBot(i)-top,'of',vh);
  if(textBot(i-1)>top)fail(tag,'נראים',textBot(i-1)-top,'פיקסלים מהשורה האחרונה של העמוד הקודם');
  if(textTop(i+1)<bot)fail(tag,'נראים',bot-textTop(i+1),'פיקסלים מהשורה הראשונה של העמוד הבא');
  const best=Math.max(4,Math.floor((vh-2*py)/lh));
  if(vh>=4*lh+2*py&&L.lines!==best)fail(tag,'שורות בעמוד',L.lines,'אפשר',best);
}
// מספר שורות ידני קטן מהמסך – העמוד בגובה השורות (כמו קודם), כמה עמודים במסך
{n++;const L=run({mode:'v',fs:25,lh:1.5,lines:5},1200,900);if(L.lines!==5||L.H!==5*38+40)fail('lines=5',L.lines,L.H)}
// מספר שורות ידני גדול מהמסך – כמו ברירת המחדל
{n++;const A=run({mode:'v',fs:25,lh:1.5},1200,900),B=run({mode:'v',fs:25,lh:1.5,lines:80},1200,900);if(A.lines!==B.lines||A.H!==B.H)fail('lines=80',B.lines,B.H,A.lines,A.H)}
// גלילה לצד: ללא שינוי (ריפוד 20 למעלה ולמטה)
for(const vh of [600,800,1080]){n++;const L=run({mode:'h',fs:25,lh:1.5},1200,vh);const exp=Math.max(4,Math.floor((vh-40-40)/38));
  if(L.lines!==exp||L.H!==exp*38+40||(L.padB??L.pad)!==20)fail('mode h vh='+vh,L.lines,exp,L.H)}
console.log(bad?bad+' failed of '+n:'all '+n+' passed');process.exit(bad?1:0);
