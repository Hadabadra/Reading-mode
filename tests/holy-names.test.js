/* בדיקת רגרסיה לשמות קדושים (#23): node tests/holy-names.test.js src/index.html */
const fs=require('fs');const s=fs.readFileSync(process.argv[2],'utf8');
const a=s.indexOf('/* ---------- holy names'),b=s.indexOf('/* ---------- section -> safe DOM');
const code=s.slice(a,b)+';module.exports=filterText;';
const m={};new Function('module','ST',code)(m,{holy:'all',holyDisp:'kinuy',alef:false,hideNikud:false,hideTeamim:false,hidePunct:false});
const f=m.exports;
const cases=[['כל מה שהיה','כל מה שהיה'],['אמר ליה רבא','אמר ליה רבא'],['היה לו','היה לו'],['ביה','ביה'],['הללו יה','הללו קה'],['בְּיָהּ שְׁמוֹ','בְּקה שְׁמוֹ'],['יהוה אלהים','יקוק אלקים'],['לאלהים','לאלקים']];
let bad=0;for(const[i,o]of cases){const r=f(i);if(r!==o){bad++;console.log('FAIL',i,'→',r,'expected',o)}}
console.log(bad?bad+' failed':'all '+cases.length+' passed');process.exit(bad?1:0);
