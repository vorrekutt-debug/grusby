/* ───────────── Övergivet i trafiken ───────────── */
flygplan(jasG,-227,-226,T,{h:1.5,hp:260,rad:4,cols:()=>[CD.cuboid(.9,.7,6.6).setDensity(80),CD.cuboid(4.1,.1,2).setTranslation(0,-.1,2.5).setDensity(60)]});
{const C=[0x8f1d18,0x2c4a6b,0xd8d6cf,0x20262a,0x7d8386,0x31523c,0xb9a04a],K=['sedan','hatch','van','sedan','pickup'];let k=0;const b=(x,z,y,h)=>overgiven(K[k%5],x,z,y,C[k++*3%7],h);
 for(const[x,d,y]of[[-168,-2.6,1.7],[-161,-3,1.5],[-146,2.6,-1.4],[-139,2.9,-1.75],[-121,-2.7,1.2],[-112,1.8,-1.2],[-97,-2.8,1.6],[-84,2.7,-1.5]])b(x,LEDZ+d,y,ledY(x)+.03);
 for(const[x,z,y]of[[-192,2.4,1.5],[-207,-2.3,-1.8],[-160,-2.6,-1.5],[2.4,-178,.2],[-2.6,-196,3],[133,-88,.1],[127.5,60,3.3],[-133,40,.2],[-222,12,.8]])b(x,z,y)}
