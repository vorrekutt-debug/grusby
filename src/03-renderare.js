/* ───────────── Renderare, sol, himmel ───────────── */
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});
/* Scenen ritas i HDR till egna buffertar och ACES-kurvan läggs på i 22. Inställningen här gäller det som ritas direkt mot skärmen. */
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.info.autoReset=false;
/* Släckta lampor och lampor utom räckhåll hoppas över i stället för att räknas på varje bildpunkt. Felkontrollen av shaders väntar in
   grafikkortet och ger hack, så den är av. */
THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( directLight,/g,'if( directLight.visible ) RE_Direct( directLight,');renderer.debug.checkShaderErrors=/fel=1/.test(location.hash);
const gpuNamn=(()=>{try{const g=renderer.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch{return''}})(),gpuSvag=/swiftshader|basic render|llvmpipe|software/i.test(gpuNamn)?2:/intel/i.test(gpuNamn)&&!/arc/i.test(gpuNamn)?1:0;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(74,1,.06,2600);
scene.add(camera);
/* 0 dag, 1 natt */
const nattU={value:0};
const SUN=V(-.66,.4,.44).normalize();
const FOG=new THREE.Color(.56,.59,.62);
scene.fog=new THREE.FogExp2(FOG,.00075);
const sun=new THREE.DirectionalLight(new THREE.Color(1,.8,.55),5.6);
sun.castShadow=true;sun.shadow.mapSize.set(q.shadow,q.shadow);sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;
{const c=sun.shadow.camera;c.left=c.bottom=-58;c.right=c.top=58;c.near=1;c.far=260}
const hemi=new THREE.HemisphereLight(0xaec4dc,0x6a6252,.85);scene.add(sun,sun.target,hemi);
const flashL=new THREE.PointLight(0xffc27a,0,26,1.6),boomL=[0,1].map(()=>new THREE.PointLight(0xff9a48,0,90,1.5));
scene.add(flashL,...boomL);

