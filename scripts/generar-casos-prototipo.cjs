// Genera casos de referencia ejecutando las funciones del prototipo.
// Uso: node scripts/generar-casos-prototipo.cjs docs/prototipo-que-tens.html src/domain/__fixtures__/prototipo.json
const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
const js=html.slice(html.indexOf('const F={'),html.indexOf('const opt=')) + html.slice(html.indexOf('const opt='),html.indexOf('\nconst pt='))
 + '\n'+html.match(/const branch=.*\n/)[0]
 + html.slice(html.indexOf('function rank()'),html.indexOf('const opts='))
 + html.match(/const narr=.*\n/)[0]
 + html.slice(html.indexOf('const name=e=>'),html.indexOf('const chain='))
 + html.match(/const urgent=.*\n/)[0];
const api=new Function('ctx',`let D;${js};return {setD:d=>D=d,rank,sug,narr,sentence,needs,urgent,F,Q}`)();
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
const pick=(a,k)=>{const c=[...a];const out=[];while(out.length<k&&c.length)out.push(c.splice(Math.floor(rnd()*c.length),1)[0]);return out};
const ids=q=>api.Q[q].map(o=>o[0]);const cases=[];
for(let i=0;i<60;i++){const D={hecho:['Me preguntaron en grupo y perdí el hilo','Discutí con mi hermano por la cena. ','Me llamó mi madre'][i%3],cuerpo:pick(ids('cuerpo'),Math.floor(rnd()*3)),tono:pick(ids('tono'),1)[0],energia:pick(ids('energia'),1)[0],n:Math.floor(rnd()*11),impulso:pick(ids('impulso'),1+Math.floor(rnd()*2)),juego:pick(ids('juego'),1+Math.floor(rnd()*2))};
 api.setD(D);const r=api.rank();const fam=r[0]?.k||null;const pk=fam?api.sug(fam):null;
 const e={...D,fam,pick:pk,luego:pick(ids('luego'),1)[0],n2:Math.floor(rnd()*11)};
 cases.push({pistas:{cuerpo:D.cuerpo,tono:D.tono,energia:D.energia,impulso:D.impulso,juego:D.juego},rank:r.map(x=>({familia:x.k,puntos:x.s,pistas:x.w})),sugerida:pk,
  registro:fam?{hecho:e.hecho,n:e.n,n2:e.n2,familia:fam,matiz:pk,luego:e.luego}:null,frase:fam?api.sentence(e):null,urgente:fam?!!api.urgent(e):null});}
fs.writeFileSync(process.argv[3],JSON.stringify(cases,null,1)+'\n');console.log(cases.length,cases.filter(c=>c.frase).length,cases.filter(c=>c.sugerida).length,cases.filter(c=>c.urgente).length);
