// Het water in het riool: vlak water, stromend water en stralen.
import * as T from 'three';
// donker water met scherpe glinsteringen. golf = hoe hoog de golfjes zijn, val = een straal die naar beneden stroomt, stroom = kant en snelheid (m/s) van de stroming, draai = { x, z, snel } laat alles rond een midden draaien (rad/s), neon en neon2 = kleuren die in het water weerkaatsen, glans = hoe sterk
// echte golven = golf boven .02. Dan doen ook stoten mee: x, z, begintijd en kracht van een ring golven die door de ruimte loopt (rioolbeeld.js, stootGolf). Begintijd -1 = een bult die blijft staan waar hij is (de krokodil onder water, rioolkroko.js); die staat altijd op de laatste plek. Dezelfde som staat hieronder voor alles wat erop drijft
export const STOOT = { n: 5, snel: 7.5, breed: 2.4, uit: .55 };
export const golfHoog = (x, z, t, golf, stoten) => { let h = golf * (Math.sin(x * .55 + t * 1.5) + Math.sin(z * .7 - t * 1.25) + Math.sin((x + z) * .9 + t * 2.1) * .5 + Math.sin((x - z * .6) * 1.7 - t * 2.9) * .24); for (const s of stoten || []) { if (!(s.w > 0)) continue; if (s.z < 0) { h += s.w * Math.exp(-((x - s.x) ** 2 + (z - s.y) ** 2) / 6.5); continue; } const a = t - s.z, u = (Math.hypot(x - s.x, z - s.y) - a * STOOT.snel) / STOOT.breed; if (a > 0 && a < 6) h += s.w * Math.exp(-a * STOOT.uit - u * u) * Math.cos(u * 2.6); } return h; };
export const waterStof = (tijd, { golf = 0, val = false, diep = '#03131a', mid = '#0b3a42', schuim = '#a6dfd8', dicht = .90, stroom = [.24, .58], draai = null, neon = '#38f0e0', neon2 = '#9a5cff', glans = .5, stoten = null, nabij = false /* een straal die doorzichtig wordt als de camera er dichtbij komt */ } = {}) => new T.ShaderMaterial({
  transparent: true, depthWrite: !val, side: val ? T.DoubleSide : T.FrontSide, fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), tijd, golf: { value: golf }, diep: { value: new T.Color(diep) }, mid: { value: new T.Color(mid) }, schuim: { value: new T.Color(schuim) }, dicht: { value: dicht }, stroom: { value: new T.Vector2(...stroom) }, draai: { value: new T.Vector3(draai?.x || 0, draai?.z || 0, draai?.snel || 0) }, neon: { value: new T.Color(neon) }, neon2: { value: new T.Color(neon2) }, glans: { value: glans }, stoten: { value: stoten || [] } }, defines: golf > .02 ? { GOLVEN: '' } : {},
  vertexShader: `uniform float tijd;uniform float golf;varying vec3 w;varying vec2 q;varying vec3 hel;
#ifdef GOLVEN
uniform vec4 stoten[${STOOT.n}];
float gh(vec2 p){float h=golf*(sin(p.x*.55+tijd*1.5)+sin(p.y*.7-tijd*1.25)+sin((p.x+p.y)*.9+tijd*2.1)*.5+sin((p.x-p.y*.6)*1.7-tijd*2.9)*.24);
for(int i=0;i<${STOOT.n};i++){vec4 s=stoten[i];float a=tijd-s.z;if(s.w>0.&&s.z<0.){vec2 d=p-s.xy;h+=s.w*exp(-dot(d,d)/6.5);}else if(s.w>0.&&a>0.&&a<6.){float u=(distance(p,s.xy)-a*${STOOT.snel.toFixed(2)})/${STOOT.breed.toFixed(2)};h+=s.w*exp(-a*${STOOT.uit.toFixed(2)}-u*u)*cos(u*2.6);}}return h;}
#endif
#include <fog_pars_vertex>
void main(){q=uv;vec4 p=modelMatrix*vec4(position,1.);
#ifdef GOLVEN
float h0=gh(p.xz);hel=vec3((gh(p.xz+vec2(.35,0.))-h0)/.35,(gh(p.xz+vec2(0.,.35))-h0)/.35,h0/max(golf*2.2,.001));p.y+=h0;
#else
p.y+=golf*(sin(p.x*.55+tijd*1.1)+sin(p.z*.7-tijd*.9)+sin((p.x+p.z)*.9+tijd*1.6)*.5);hel=vec3(0.);
#endif
w=p.xyz;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
  fragmentShader: `uniform float tijd;uniform vec3 diep;uniform vec3 mid;uniform vec3 schuim;uniform vec3 neon;uniform vec3 neon2;uniform float dicht;uniform float glans;uniform vec2 stroom;uniform vec3 draai;varying vec3 w;varying vec2 q;varying vec3 hel;
#include <fog_pars_fragment>
float hs(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.13);}
float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float hg(vec2 p){return rs(p*.9+vec2(tijd*.16,-tijd*.12))*.60+rs(p*1.9-vec2(tijd*.32,tijd*.21))*.30+rs(p*3.7+vec2(-tijd*.5,tijd*.42))*.10;}
void main(){${val ? `float s=sin(q.x*21.+sin(q.y*3.-tijd*7.)*.7)*.5+.5,l=sin(q.y*5.-tijd*11.+q.x*9.)*.5+.5;float f=smoothstep(.62,1.,s*.6+l*.5);vec3 k=mix(mid,schuim,f*.8+.08);float a=dicht*(.40+.55*s)*smoothstep(0.,.06,q.x)*smoothstep(1.,.94,q.x)${nabij ? '*(.10+.90*smoothstep(3.,8.,distance(cameraPosition,w)))' : ''};gl_FragColor=vec4(k,a);` : `
vec2 p,o;float st=0.;vec3 v=cameraPosition-w;float ver=length(v);v/=max(ver,.001);float na=1.-smoothstep(14.,46.,ver);
if(draai.z!=0.){vec2 c=w.xz-draai.xy;float r=length(c)+.001,an=atan(c.x,c.y)-draai.z*tijd,s=sin(draai.z*tijd),d=cos(draai.z*tijd);p=vec2(c.x*d-c.y*s,c.x*s+c.y*d);
float l=sin(r*4.6+1.5*sin(an*4.+r*.55)+.8*sin(an*9.-r*.8+tijd*.25)),m=sin(an*3.+r*1.25+1.2*sin(an*5.-r*.4));st=smoothstep(mix(.982,.945,clamp(ver/16.,0.,1.)),.996,l)*smoothstep(-.15,.6,m)*smoothstep(1.5,5.,r);
float l2=sin(r*11.+2.1*sin(an*6.-r*.35)+tijd*.2);st+=smoothstep(.97,1.,l2)*smoothstep(.25,.9,-m)*.45*na;}
else{p=w.xz-stroom*tijd;vec2 e=normalize(stroom+vec2(.0001,0.));vec2 g=vec2(dot(p,vec2(e.y,-e.x)),dot(p,e));float l=sin(g.x*6.5+1.4*sin(g.y*.55+g.x*.6)+.7*sin(g.y*1.3)),m=rs(vec2(g.x*1.2,g.y*.35));st=smoothstep(.95,.995,l)*smoothstep(.46,.72,m)*.8;}
float h=hg(p),e2=.09;vec2 gr=vec2(hg(p+vec2(e2,0.))-h,hg(p+vec2(0.,e2))-h)/e2;if(draai.z!=0.){float s=sin(draai.z*tijd),d=cos(draai.z*tijd);gr=vec2(gr.x*d+gr.y*s,-gr.x*s+gr.y*d);}
vec3 n=normalize(vec3(-gr.x*mix(.02,.26,na)-hel.x*1.5,1.,-gr.y*mix(.02,.26,na)-hel.y*1.5));st+=smoothstep(.5,1.1,hel.z+h*.5-.25)*smoothstep(.57,.61,rs(p*5.3+h*2.5))*.42;vec3 R=reflect(-v,n);float fr=pow(1.-clamp(dot(v,n),0.,1.),4.);
float az=atan(R.x,R.z),wy=clamp(fwidth(R.y)*1.2,.004,.2),b1=smoothstep(.026+wy,.008,abs(R.y-.27-.05*sin(az*3.)))*(.026/(.026+wy))*step(-.2,sin(az*4.+.6)),b2=smoothstep(.024+wy,.007,abs(R.y-.46-.06*sin(az*2.+1.)))*(.024/(.024+wy))*step(.1,sin(az*3.-.8)),sp=pow(max(dot(R,normalize(vec3(.25,.92,.3))),0.),420.);
vec3 k=mix(diep,mid,clamp(h*.75-.12+fr*.55+hel.z*.30+hel.x*1.2,0.,1.4));k=mix(k,schuim,clamp(st,0.,1.)*.42);k+=glans*smoothstep(1.,9.,ver)*(neon*b1*(.28+.55*fr)+neon2*b2*(.26+.45*fr)+vec3(.75,1.,.97)*sp*.6*na);gl_FragColor=vec4(k,min(1.,dicht+.10*fr+st*.1));`}
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
