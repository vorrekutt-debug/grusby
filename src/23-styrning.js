/* ───────────── Styrning ───────────── */
const cv=$('c');let locked=false;
/* zT: siktet låst med E, zH: höger musknapp hålls inne (kulspruta i stridsvagnen) */
let zT=false,zH=false;const setZ=()=>{zoom=zT||zH&&!P.tank},noZ=()=>{zT=zH=false;setZ()};
function start(){initAudio();$('menu').hidden=true;$('hud').hidden=false;play=true;try{const r=cv.requestPointerLock();r?.catch?.(()=>{})}catch{}document.activeElement?.blur?.();window.focus()}
function pause(){play=false;firing=false;noZ();for(const k in keys)keys[k]=false;$('menu').hidden=false;$('hud').hidden=true;$('play').textContent='Fortsätt';$('reset').hidden=false}
$('play').onclick=start;
document.addEventListener('pointerlockchange',()=>{const l=document.pointerLockElement===cv;if(locked&&!l&&play)pause();locked=l});
document.addEventListener('pointerlockerror',()=>{if(play)note('Musen kunde inte låsas. Håll en musknapp nere och dra för att titta runt.',4500)});
addEventListener('keydown',e=>{if(!play)return;if(e.code==='Escape'){pause();return}if(['Space','Tab','KeyS','KeyD','KeyP','KeyR'].includes(e.code)&&!(e.metaKey))e.preventDefault();if(e.repeat)return;keys[e.code]=true;if(e.code==='KeyX')setBygg(!byggPa);if(e.code==='KeyG')setKarta(!kartaPa);if(e.code==='Enter')starta();if(byggPa&&e.code==='KeyQ')byggR+=Math.PI/4;if(byggPa&&/^Digit[1-4]$/.test(e.code)){byggV=+e.code[5]-1;byggH()}else if(/^Digit[1-7]$/.test(e.code))select(+e.code[5]-1);if(e.code==='KeyE'&&!P.dead){zT=!zT;setZ()}if(e.code==='KeyF'&&!P.dead){if(P.tank)leaveTank();else if(P.lad)dropLad();else if(!grabLad())enterTank()}if(e.code==='KeyB')bandage();if(e.code==='KeyV'){P.tp=!P.tp;W[P.cur].g.visible=!P.tp}if(e.code==='KeyR'&&!P.tank)reload();if(e.code==='KeyC')P.crouchOn=!P.crouchOn;if(e.code==='KeyT'){slow=!slow;note(slow?'Slow motion':'Normal hastighet')}if(e.code==='KeyP')$('phys').hidden=!$('phys').hidden;if(e.code==='KeyM'){S.mute=!S.mute;if(S.out)S.out.gain.value=S.mute?0:.8;note(S.mute?'Ljud av':'Ljud på')}});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;firing=false;zH=false;setZ()});
addEventListener('mousemove',e=>{if(!play||P.dead||!(locked||e.buttons))return;if(kartaPa){kMx=clamp(kMx+e.movementX,0,KS);kMy=clamp(kMy+e.movementY,0,KS-36);return}const s=.0021*(camera.fov/74);P.yaw-=clamp(e.movementX,-250,250)*s;P.pitch=clamp(P.pitch-clamp(e.movementY,-250,250)*s,-1.53,1.53)});
addEventListener('mousedown',e=>{if(!play||e.target.closest?.('button'))return;if(!locked){try{cv.requestPointerLock()?.catch?.(()=>{})}catch{}}if(e.button===0&&kartaPa){begarEld(ki(kMx),ki(kMy));return}if(e.button===0&&byggPa){bygg();return}if(e.button===0){firing=true;seenF=false}if(e.button===2){zH=true;setZ()}});
addEventListener('mouseup',e=>{if(e.button===0){if(seenF||P.cur===1)releaseFire();else relQ=true}if(e.button===2){zH=false;setZ()}});addEventListener('contextmenu',e=>e.preventDefault());
let relQ=false;let whT=0;addEventListener('wheel',e=>{if(!play||performance.now()-whT<110)return;whT=performance.now();if(byggPa){byggV=(byggV+(e.deltaY>0?1:3))%4;byggH();return}select((P.cur+(e.deltaY>0?1:6))%7)},{passive:true});

