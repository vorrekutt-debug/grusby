/* ───────────── Tangenter ─────────────
   Tab visar allt. När man siktar syns de knappar som gäller just det siktet nere till höger. */
const TANG=[['Röra sig',[['W A S D','gå'],['Shift','sprinta'],['Mellanslag','hoppa, häv dig över kanter, simma upp'],['C','huka. Håll kvar: lägg dig. I vatten: dyk'],['F','dörr, stege, fordon, lastbil, prata'],['Q','sparka upp dörr'],['V','tredjeperson. I bil: byt till kulsprutan']]],
 ['Vapen',[['Vänster mus','skjut'],['Höger mus','sikta så länge du håller'],['E','sikta, tryck igen för att släppa'],['1–7, hjul','byt vapen'],['R','ladda om'],['Y','byt projektil'],['U','byt tempering, siktavstånd eller OTA/DA'],['Q','lås avståndet i Carl Gustafs sikte'],['J','vapenförråd och klasser. F eller J: stäng']]],
 ['Minor och bygge',[['X','byggläge'],['1–7, hjul','välj hinder eller mina'],['U','byt utlösning'],['Q','vrid'],['Vänster mus','placera'],['N','spräng minan du tittar på, annars alla dina']]],
 ['Understöd',[['G','karta och radio'],['1–5','välj Archer, rök, drönare, Gripen eller förnödenheter'],['Vänster mus','sänd koordinaterna'],['K','kikare. Vänster: Archer, håll höger: Gripen'],['Z, sedan 1–6','order till gruppen'],['O, hjulklick','markera mål eller plats för laget']]],
 ['Sjukvård',[['B','förband på dig själv'],['H','håll: vårda en skadad. Tryck: bär och lasta']]],
 ['Stridsvagn',[['W A S D','kör'],['Vänster mus','kulspruta'],['Mellanslag','kanon'],['E, höger mus','kanonsikte'],['R','håll stilla: reparera'],['F','kliv ur']]],
 ['Övrigt',[['L','ficklampa'],['T','slow motion'],['Enter','starta vågen direkt'],['M','ljud av'],['P','fysikdata'],['Tab','stäng listan'],['Esc','meny']]]];
const tangE=hudE('tang','<h2>Tangenter<small>Tab: stäng</small></h2><div>'+TANG.map(([h,L])=>`<section><h3>${h}</h3>${L.map(([k,t])=>`<p><b>${k}</b><span>${t}</span></p>`).join('')}</section>`).join('')+'</div>'),slegE=hudE('sleg');
function visaTang(b=tangE.hidden){tangE.hidden=!b}
function siktLeg(){const w=W[P.cur],p=PROJ[w.id]&&prj(w);let L=null;if(P.dead||!play||kartaPa||!tangE.hidden);
 else if(KIK.on)L=[['Archer-eld','Vänster'],['Gripen, håll 5 s','Höger'],['Stäng','K']];
 else if(P.rbs==='k88')L=[['Skjut','Vänster'],['Förstora','Höger'],['Ladda','R'],['Lämna','F']];
 else if(P.rbs)L=[['Skjut','Vänster'],['Förstora','Höger'],['Lämna','F']];
 else if(P.tank){if(zoom&&P.tank.kind!=='car'&&P.tank.kind!=='boat')L=[['Kulspruta','Vänster'],['Kanon','Mellanslag'],['Släpp siktet','E']]}
 else if(P.ads>.6&&!P.bar){if(w.t==='tom')L=[['IR-laser, håll 5 s','Vänster'],['Stadigare','C'],['Släpp siktet','E']];
  else if(['gun','bolt','gl','raket'].includes(w.t)){L=[['Skjut','Vänster']];if(w.scope&&w.t!=='raket')L.push(['Håll andan','Shift']);if(w.id==='grg18')L.push(['Lås avstånd','Q']);if(p?.lag)L.push([p.lag[w.mi||0],'U']);if(p&&PROJ[w.id].length>1)L.push([p.n,'Y']);if(!w.eng)L.push(['Ladda','R']);L.push(['Släpp siktet','E'])}}
 slegE.hidden=!L;if(L)sattT(slegE,L.map(([t,k])=>`<span>${t}<b>${k}</b></span>`).join(''))}
