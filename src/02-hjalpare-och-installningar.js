/* ───────────── Hjälpare och inställningar ───────────── */
const $=id=>document.getElementById(id);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7;const rnd=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)};
const R=(a,b)=>a+Math.random()*(b-a);
/* Co-op: cli = ansluten spelare, host = värd. Fylls i av 25-coop.js, men frågas av tidigare filer. */
/* app: ett besked från värden utförs just nu, så ändringen är tillåten även hos en ansluten. dead/krat: vad som förstörts, för den som ansluter sent. */
const NET={cli:false,host:false,on:false,app:false,ev(){},dead(){},krat(){},skott(){},steg(){},hud(){},stridsvagn(){}};
/* Hos en ansluten får världen bara ändras på värdens besked. Sant = utför. Beskedet förbrukas, så att följdverkningar inte slinker med. */
const netOk=()=>{if(!NET.cli)return true;const a=NET.app;NET.app=false;return a};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const Q=[{shadow:1024,ao:false,msaa:0,taa:false,dyn:220,grass:3000,px:1,rays:false,forest:110},{shadow:2048,ao:true,msaa:0,taa:true,dyn:340,grass:9000,px:1.25,rays:true,forest:200},{shadow:3072,ao:true,msaa:0,taa:true,dyn:520,grass:17000,px:1.75,rays:true,forest:280}];
/* en inbjudan bär med sig värdens grafiknivå, så att staden byggs likadant direkt utan omladdning */{const m=/match=[A-Za-z0-9]+&q=([0-2])/.exec(location.hash);if(m)store.set('grusby-q',m[1])}
const qi=clamp(parseInt(store.get('grusby-q')??'1')||0,0,2),q=Q[qi];
for(let i=0;i<3;i++){const b=$('q'+i);b.setAttribute('aria-pressed',i===qi);b.onclick=()=>{store.set('grusby-q',i);if(i!==qi)location.reload()}}
/* spelläge: 0 fri lek, 1 försvar, 2 erövring. Sparas till nästa gång */
let MODE=+(store.get('grusby-m')??1)|0,warMode=MODE===1||MODE===2;const MTXT=['Hela staden är öppen. Inga vågor och inga mål, allt går att köra, klättra på och spränga.','Invasionen har nått Stockholm. Förbered dig i fyra minuter och håll sedan sex platser mot landstigning, pansar, flyg och drönare.','Fienden håller staden. Ta tillbaka den område för område och jämna Telefontornet med marken.','Börja med en pistol, hitta vapen på gatorna och fäll dina vänner. Skapa ett rum nedan och skicka länken.'];const mBtn=()=>{$('mTxt').textContent=MTXT[MODE]||'';for(const k of[0,1,2,3])$('m'+k).setAttribute('aria-pressed',MODE===k)},setMode=k=>{MODE=k;warMode=k===1||k===2;store.set('grusby-m',k);mBtn()};mBtn();for(const k of[0,1,2,3])$('m'+k).onclick=()=>setMode(k);
$('reset').onclick=()=>location.reload();

