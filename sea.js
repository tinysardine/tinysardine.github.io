// The paper sea. Every piece is cut here to the size of the window, and cut again when that changes.
{
const root=document.documentElement,PI=Math.PI,N=v=>(+v).toFixed(1),el=(q,r=document)=>r.querySelector(q),els=(q,r=document)=>[...r.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rng=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const clamp=(a,v,b)=>Math.max(a,Math.min(v,b));
let W,H,V,P,S,wl,xl;   // the window's width, the first scene's height, the window's height; a tall scene? the words under the donut? the water line; the fishing line

/* ---------- paper ---------- */
const C=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const O=(x,y,rx,ry)=>`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
const B=(x,y,w,h,r=0)=>`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
// its grain: specks and fibres, one small tile
{const c=document.createElement('canvas');c.width=c.height=240;const g=c.getContext('2d'),r=rng(3),d=g.createImageData(240,240);
 for(let i=0;i<d.data.length;i+=4){const v=r();d.data[i]=d.data[i+1]=d.data[i+2]=v>.5?255:20;d.data[i+3]=Math.pow(r(),2.4)*(v>.5?34:30)}g.putImageData(d,0,0);
 for(let i=0;i<150;i++){g.strokeStyle=r()>.5?'#ffffff16':'#0000000f';g.lineWidth=.6+r()*.7;g.beginPath();const x=r()*240,y=r()*240,a=r()*7;g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*9,y+Math.sin(a)*9,x+Math.cos(a+.6)*17,y+Math.sin(a+.6)*17);g.stroke()}
 const u=c.toDataURL();root.style.setProperty('--gr',`url(${u})`);
 el('#defs').innerHTML=`<pattern id="grain" width="240" height="240" patternUnits="userSpaceOnUse"><image href="${u}" width="240" height="240"/></pattern><pattern id="scl" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M0 0A13 13 0 0 0 26 0M-13 13A13 13 0 0 0 13 13A13 13 0 0 0 39 13M0 26A13 13 0 0 0 26 26" fill="none" stroke="var(--wp2)" stroke-width="1.6"/></pattern><radialGradient id="gw"><stop offset="0" stop-color="#ffd574" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc657" stop-opacity=".42"/><stop offset="1" stop-color="#ffc657" stop-opacity="0"/></radialGradient>`+['rayl" x1="1" x2="0"','rayr" x1="0" x2="1"'].map(q=>`<linearGradient id="${q}><stop offset="0" stop-color="#fff3c4" stop-opacity=".5"/><stop offset=".3" stop-color="#ffe49a" stop-opacity=".31"/><stop offset="1" stop-color="#ffdf92" stop-opacity="0"/></linearGradient>`).join('')}
// scissors: a line cut in short straight snips, never quite true
const cut=(f,x0,x1,r,st=24,j=1.2)=>{const p=[];let x=x0;while(x<x1){p.push([x,f(x)+(r()-.5)*2*j]);x+=st*(.5+r())}p.push([x1,f(x1)]);return p};
const poly=(p,z=1)=>'M'+p.map(q=>N(q[0])+' '+N(q[1])).join('L')+(z?'Z':'');
const M=34,land=(f,r,st,j,to)=>poly([...cut(f,-M-6,W+M+6,r,st,j),[W+M+6,to],[-M-6,to]]);
const disc=(cx,cy,R,r,o={})=>{const st=o.st||20,n=Math.max(16,Math.round(2*PI*R/st)),p=[];for(let i=0;i<n;i++){const a=(i+(r()-.5)*.6)/n*PI*2,q=(r()-.5)*2*(o.j??1.2);p.push([cx+Math.cos(a)*(R+q),cy+Math.sin(a)*(R+q)*(o.k||1)])}return poly(p)};
const col=c=>c[0]==='-'?`var(${c})`:c;
// a soft shadow made of strokes that add up; f says how far the sheet stands off the one below: [how far it falls, its strokes]
const soft=(q,A,n)=>{const G=x=>1/(1+Math.exp(1.7*x)),L=[];for(let i=1;i<=n;i++)L.push([i/n*2.5*q*2,A*(G((i-1)/n*2.5)-G(i/n*2.5))]);return L};
const SH={1:[2,soft(2.4,.62,3)],2:[4.5,soft(5,.56,5)],3:[10,soft(10,.6,10)],4:[-6,soft(9.5,.5,10)],5:[7,soft(7.5,.46,9)]};
const shd=(d,f,w=0)=>`<g class="sw" transform="translate(0 ${SH[f][0]})">${SH[f][1].map(([k,a])=>`<path d="${d}" stroke-width="${N(k+w)}" stroke-opacity="${a.toFixed(3)}"/>`).join('')}</g>`;
const pc=(d,c,o={})=>{const w=o.s?` stroke-width="${N(o.s)}"`:o.eo?' fill-rule="evenodd"':'';return`<g style="--c:${col(c)}"${o.s?` class="ln"`:''}${o.t?` transform="${o.t}"`:''}>${o.f?shd(d,o.f,o.s||0):''}<path d="${d}" class="rm"${w}/><path d="${d}" class="fl" transform="translate(0 ${o.e??1.7})"${w}/>${o.g===0||o.s?'':`<path d="${d}" class="gr"${w} transform="translate(0 ${o.e??1.7})"/>`}</g>`};
const fl=(d,c,a='')=>`<path d="${d}" class="fl" style="--c:${col(c)}" ${a}/>`;
// several strokes that must read as one sheet: all the rims first, then all the sheets
const strokes=(L,c,f=2)=>`${f?Object.entries(L.reduce((m,[d,w])=>(m[N(w)]=(m[N(w)]||'')+d,m),{})).map(([w,d])=>shd(d,f,+w)).join(''):''}<g class="ln" style="--c:${col(c)}">${L.map(([d,w])=>`<path d="${d}" class="rm" stroke-width="${N(w)}"/>`).join('')}<g transform="translate(0 1.7)">${L.map(([d,w])=>`<path d="${d}" class="fl" stroke-width="${N(w)}"/>`).join('')}</g></g>`;
const svg=(w,h,s,at='')=>`<svg viewBox="0 0 ${N(w)} ${N(h)}" width="${N(w)}" height="${N(h)}" ${at} aria-hidden="true">${s}</svg>`;
const at=(x,y,s,cl='',st='')=>`<div class="at ${cl}" style="left:${N(x)}px;top:${N(y)}px;${st}">${s}</div>`;
const FISH='M0 0C12 -13 34 -18 58 -15 78 -12 92 -6 102 0 92 6 78 12 58 15 34 18 12 13 0 0Z';
const starD=(x,y,q,k=.45)=>'M'+Array.from({length:10},(_,n)=>{const a=n*PI/5-PI/2,u=n%2?q*k:q;return N(x+Math.cos(a)*u)+' '+N(y+Math.sin(a)*u)}).join('L')+'Z';

/* ---------- the games ---------- */
// One entry a game. art: its picture on a clear ground, hung upright from its top; cut: the outline of that picture, in radiuses of the donut from the loop it
// hangs by; line: the dashes round it; ghost: the drawing printed in its place; paper: the sheet it was cut from; lid: the colour of its tin; room: how the tin looks inside and what its sardine wears, see ROOMS. The first one is on the hook when the page opens. A new game is one more entry
const GAMES=[{name:'Donut Dynasty',room:'shop',text:'Every dynasty starts with one small shop. Take over the street, then the mill, then the harbor, until ships carry your donuts all over the world. An idle tycoon for Android.',soon:'Soon on Google Play',priv:'https://tinysardine.github.io/donut-dynasty/privacy',alt:'A pink donut with sprinkles and a gold crown',paper:'--p1',lid:'--l1',
 art:'art/donut-dynasty.webp',cut:'M-0.050 0.095L0.038 0.093L0.097 0.120L0.133 0.157L0.155 0.196L0.167 0.248L0.159 0.305L0.135 0.359L0.138 0.378L0.199 0.309L0.270 0.282L0.312 0.287L0.360 0.309L0.388 0.335L0.421 0.394L0.481 0.326L0.562 0.292L0.641 0.308L0.700 0.359L0.724 0.410L0.724 0.482L0.692 0.545L0.618 0.609L0.557 0.827L0.572 0.849L0.681 0.927L0.800 1.038L0.898 1.160L0.959 1.260L1.022 1.396L1.065 1.538L1.089 1.671L1.100 1.826L1.084 2.056L1.027 2.263L0.937 2.446L0.814 2.611L0.678 2.737L0.479 2.860L0.261 2.938L0.050 2.968L-0.065 2.967L-0.185 2.952L-0.296 2.926L-0.419 2.883L-0.619 2.775L-0.771 2.648L-0.842 2.570L-0.916 2.467L-1.021 2.261L-1.077 2.052L-1.100 1.820L-1.095 1.690L-1.072 1.543L-1.017 1.368L-0.965 1.260L-0.887 1.135L-0.799 1.030L-0.711 0.946L-0.577 0.841L-0.636 0.587L-0.701 0.529L-0.739 0.454L-0.740 0.407L-0.715 0.343L-0.655 0.289L-0.578 0.272L-0.536 0.283L-0.492 0.307L-0.433 0.384L-0.378 0.305L-0.328 0.277L-0.282 0.272L-0.207 0.302L-0.147 0.373L-0.144 0.353L-0.172 0.277L-0.165 0.209L-0.120 0.135Z',
 line:'M-0.058 -0.009L0.051 -0.010L0.137 0.023L0.203 0.079L0.273 0.177L0.346 0.189L0.432 0.226L0.554 0.189L0.622 0.194L0.719 0.233L0.778 0.291L0.826 0.392L0.827 0.495L0.787 0.592L0.704 0.681L0.678 0.782L0.909 1.004L1.071 1.252L1.123 1.373L1.168 1.530L1.203 1.819L1.184 2.080L1.127 2.286L1.024 2.502L0.882 2.689L0.731 2.826L0.517 2.955L0.299 3.034L0.063 3.071L-0.188 3.056L-0.448 2.982L-0.659 2.873L-0.849 2.716L-0.994 2.535L-1.117 2.299L-1.181 2.060L-1.203 1.828L-1.196 1.666L-1.172 1.519L-1.118 1.344L-1.067 1.231L-0.953 1.051L-0.838 0.922L-0.692 0.792L-0.726 0.655L-0.800 0.567L-0.841 0.472L-0.840 0.383L-0.802 0.287L-0.743 0.223L-0.637 0.175L-0.539 0.174L-0.437 0.211L-0.341 0.174L-0.269 0.166L-0.179 0.048Z',
 ghost:'<path d="M-.47 .79L-.56 .47-.27 .66 0 .3 .27 .66 .56 .47 .47 .79Q0 .95 -.47 .79ZM-.5 .68Q0 .85 .5 .68"/>'+[[-.6,.41,.075],[0,.21,.085],[.6,.41,.075]].map(([x,y,r])=>'<path d="'+C(x,y,r)+'"/>').join('')+'<path d="M'+Array.from({length:73},(_,i)=>{const a=i*PI/36,q=.81+.035*Math.sin(a*8+.6)+.02*Math.sin(a*3);return(Math.cos(a)*q).toFixed(3)+' '+(1.785+Math.sin(a)*q).toFixed(3)}).filter(p=>+p.split(' ')[1]>.99).reduce((s,p,i,A)=>s+(i?'L':'')+p,'')+'"/><path d="'+O(0,1.82,.3,.265)+'"/>'+[[-.5,1.35,.6],[-.2,1.2,-.5],[.22,1.18,1.3],[.52,1.36,.2],[.64,1.72,1.4],[.5,2.12,-.6],[.2,2.36,.4],[-.18,2.38,-.9],[-.52,2.14,.9],[-.64,1.74,-.2]].map(([x,y,a])=>'<path d="M'+(x-Math.cos(a)*.055).toFixed(3)+' '+(y-Math.sin(a)*.055).toFixed(3)+'L'+(x+Math.cos(a)*.055).toFixed(3)+' '+(y+Math.sin(a)*.055).toFixed(3)+'" stroke-width=".07"/>').join('')}];

/* ---------- above the water ---------- */
const house=(x,y,w,h,r,door)=>{const rh=w*.36,j=()=>(r()-.5)*1.6,q=w*.17;
 let s=pc(`M${N(x)} ${N(y+30)}V${N(y-h)}L${N(x+w/2)} ${N(y-h-rh+4)} ${N(x+w)} ${N(y-h)}V${N(y+30)}Z`,r()>.35?'--wall':'--wall2',{f:1});
 s+=pc(`M${N(x-4+j())} ${N(y-h+3)}L${N(x+w/2)} ${N(y-h-rh+j())} ${N(x+w+4+j())} ${N(y-h+3)} ${N(x+w+1)} ${N(y-h+8)} ${N(x+w/2)} ${N(y-h-rh+8)} ${N(x-1)} ${N(y-h+8)}Z`,r()>.4?'--roof':'--roof2',{f:1,g:0});
 if(door)s+=fl(`M${N(x+w*.57)} ${N(y+2)}V${N(y-w*.36)}h${N(w*.2)}V${N(y+2)}Z`,door);
 const wn=(a,b)=>{s+=`<circle class="gl" cx="${N(a+q/2)}" cy="${N(b+q*.6)}" r="${N(q*2.3)}" fill="url(#gw)"/>`+fl(`M${N(a)} ${N(b)}h${N(q)}v${N(q*1.2)}h${N(-q)}Z`,'--win')};
 wn(x+w*.2,y-h+h*.2);wn(x+w*.62,y-h+h*.2);if(h>w*.9)wn(x+w*.2,y-h+h*.58);return s};
const pine=(x,y,h,r)=>{let s='';for(let i=0;i<3;i++){const w=h*(.46-i*.11),b=y-i*h*.24;s+=pc(`M${N(x-w/2)} ${N(b+(r()-.5)*3)}L${N(x+(r()-.5)*2)} ${N(b-h*.46)} ${N(x+w/2)} ${N(b+(r()-.5)*3)}Z`,'--tree',{g:0,f:1})}return fl(`M${N(x-2)} ${N(y-2)}h4v${N(h*.14+8)}h-4Z`,'--dark')+s};
const cloud=k=>`M0 0c${-6*k} ${-26*k} ${26*k} ${-38*k} ${42*k} ${-24*k}c${6*k} ${-34*k} ${58*k} ${-42*k} ${74*k} ${-8*k}c${18*k} ${-16*k} ${46*k} ${-4*k} ${40*k} ${17*k}c${22*k} ${-3*k} ${26*k} ${15*k} ${6*k} ${15*k}Z`;
const gull=k=>`M0 0c${14*k} ${-17*k} ${31*k} ${-17*k} ${41*k} ${-3*k}c${10*k} ${-14*k} ${27*k} ${-14*k} ${41*k} ${3*k}c${-16*k} ${-8*k} ${-29*k} ${-4*k} ${-41*k} ${10*k}c${-12*k} ${-14*k} ${-25*k} ${-18*k} ${-41*k} ${-10*k}Z`;
const wave=(y,A,L,ph,sk=.22)=>x=>{const u=x/L+ph,v=u+sk*Math.sin(u*2*PI)/(2*PI);return y+A*Math.abs(Math.sin(v*PI))+Math.sin(x/W*4+ph)*A*.3};
const lantern=(x,y,w)=>{const b=(x0,y0,x1,y1)=>`M${N(x+w*x0)} ${N(y-w*y0)}H${N(x+w*x1)}V${N(y-w*y1)}H${N(x+w*x0)}Z`;
 return fl(b(-.33,.62,.33,0),'--pane')+`<circle cx="${N(x)}" cy="${N(y-w*.3)}" r="${N(w*.17)}" fill="var(--bulb)" stroke="var(--gal)" stroke-width="${N(w*.035)}"/>`+fl(b(-.36,.62,-.28,0)+b(.28,.62,.36,0),'--gal')+pc(`M${N(x-w*.45)} ${N(y-w*.6)}C${N(x-w*.4)} ${N(y-w*.86)} ${N(x-w*.16)} ${N(y-w*1.02)} ${N(x)} ${N(y-w*1.06)}C${N(x+w*.16)} ${N(y-w*1.02)} ${N(x+w*.4)} ${N(y-w*.86)} ${N(x+w*.45)} ${N(y-w*.6)}Z`,'--roof',{f:1})+fl(C(+N(x),+N(y-w*1.1),+N(w*.07)),'--gal')
  +`<path d="M${N(x-w*.5)} ${N(y-w*.2)}H${N(x+w*.5)}${[-.48,-.24,0,.24,.48].map(q=>`M${N(x+w*q)} ${N(y-w*.2)}V${N(y+1)}`).join('')}" stroke="var(--gal)" stroke-width="${N(Math.max(1,w*.045))}" fill="none"/>`+pc(`M${N(x-w*.54)} ${N(y)}H${N(x+w*.54)}L${N(x+w*.4)} ${N(y+w*.17)}H${N(x-w*.4)}Z`,'--gal',{g:0,f:1})};
function surface(){
 const r=rng(12),L=[],SEA=wl+H*.06;
 // one sheet across the window. k: how much slower than the page it goes down, for its distance; t: a wave, and its time
 const add=(k,s,y0=0,y1=H,t=0)=>{y0=y0<=0?-Math.ceil(H*k)-20:Math.floor(y0);y1=Math.ceil(y1);L.push(`<div class="ly${k?' par':''}" style="--pz:${N(H*k)}px;left:${-M}px;top:${y0}px;width:${W+2*M}px;height:${y1-y0}px;overflow:hidden"><svg viewBox="${-M} ${y0} ${W+2*M} ${y1-y0}" width="${W+2*M}" height="${y1-y0}" aria-hidden="true"${t?` class="wv" style="--t:${t}s;animation-delay:${-t/2}s"`:''}>${s}</svg></div>`)};
 // the sun with its halo; at night the moon and the stars
 const sx=W*(P?.46:.63),sy=H*.4,R=P?Math.min(W*.17,H*.2):Math.min(H*.145,W*.1);
 add(.3,[[3.15,'--ha1'],[2.35,'--ha2'],[1.62,'--ha3']].map(([k,c])=>pc(disc(sx,sy,R*k,r,{st:30}),c,{f:2})).join('')+pc(disc(sx,sy,R,r),'--sun',{f:2})+`<g class="nite">${[[-.3,-.25,.2],[.28,.12,.27],[-.18,.42,.13],[.34,-.42,.1]].map(([a,b,c])=>fl(disc(sx+a*R,sy+b*R,c*R,r,{st:9,j:.6}),'--cr')).join('')}</g>`,0,SEA);
 const lx=W*(P?.83:.835),fh=x=>{const u=(x/W-(P?.5:.63))/(P?.3:.2),k=clamp(0,u,1);return H*(P?.76:.75)-(1-Math.pow(1-k,2.2))*H*(P?.175:.19)-Math.sin(x/W*16)*H*.008},ly=fh(lx)+6,lh=H*(P?.19:.315),lw=lh*.2,lt=ly-lh,lamp=lt-lw*.3;
 let st='';const ns=P?9:17;for(let k=0;k<ns;k++){const x=W*(.02+k/ns)+r()*30,y=H*(.05+r()*.3);if(Math.hypot(x-sx,y-sy)<R*1.2||Math.hypot(x-lx,y-lamp)<lh*.45)continue;st+=`<path d="M${N(x)} ${N(-H*.32)}V${N(y)}" stroke="var(--str)" stroke-width=".8" opacity=".5"/>`+fl(starD(x,y,5+r()*6),'#ffe19a')}
 add(.3,`<g class="nite">${st}</g>`,0,H*.42);
 // clouds and gulls on strings
 const hang=(x,y,d,c,ax,o={})=>at(x,0,svg(4,4,`<path d="M${N(ax)} ${N(-H*.3)}V${N(y-(o.dy||0))}" stroke="var(--str)" stroke-width="1.1" opacity=".65"/>${pc(d,c,{f:2,t:`translate(0 ${N(y)})`})}`),'sway',`--ox:${N(ax)}px;--oy:0px;--r:${o.a||1.1}deg;animation-duration:${N(5+r()*4)}s;animation-delay:${N(-r()*9)}s`),ck=P?.86:1.2;
 L.push(`<div class="ly par" style="--pz:${N(H*.26)}px;inset:0">`+(P?[[.06,.335,.8],[.72,.245,.72]]:[[.44,.19,1.05],[.725,.17,.95],[.03,.4,.86]]).map(([x,y,k])=>hang(W*x,H*y,cloud(k*ck),'--cloud',80*k*ck,{dy:20*k*ck})).join('')+(P?[[.12,.44,.5]]:[[.57,.31,.62],[.515,.385,.44]]).map(([x,y,k])=>hang(W*x,H*y,gull(k),'--gull',41*k,{a:2.2})).join('')+'</div>');
 add(.2,pc(land(x=>H*(P?.535:.5)-Math.sin(x/W*3.4+.5)*H*.05-Math.sin(x/W*8.2+1.9)*H*.028,r,34,1.6,SEA+30),'--h0',{f:2}),H*.4,SEA);
 const f1=x=>H*(P?.575:.56)-Math.sin(x/W*4.1+3.5)*H*.05-Math.sin(x/W*10+.6)*H*.014;
 let t1='';for(let k=0;k<(P?9:22);k++){const x=W*(.36+r()*.4);t1+=pine(x,f1(x)+6,H*(.03+r()*.022),r)}
 add(.16,t1+pc(land(f1,r,30,1.5,SEA+30),'--h1',{f:2}),H*.43,SEA);
 // the village, on the left: row above row on its hill, the front row on a stone quay well above the water. The quay goes with the sea when the page is
 // scrolled, so nothing here ever sinks. It ends behind the boat
 const bs=P?Math.min(1,xl/345):Math.min(1.12,W/1180,H/560,xl/345),bx=xl-332*bs,by=wl+H*.014-58*bs,
  yq=wl-H*(P?.048:.062),xq=bx+(P?215:150)*bs,vx=P?0:-.055,fv=x=>{const u=x/W-vx;return H*(P?.6:.5)+Math.pow(Math.max(0,u-(P?.1:.09)),1.55)*H*(P?.42:.8)+Math.sin(u*14)*H*.008},
  hw=Math.min(W*(P?.082:.0345),(yq-H*(P?.6:.5))/1.6),rows=clamp(2,1+Math.round((yq-H*(P?.6:.5))/(hw*.8)),5);
 let hs='';for(let q=rows-1;q>=0;q--){const y=yq-q*hw*.8;for(let x=-hw*(q%2?.75:.2);;x+=hw*(1.16+r()*.14)){const w=hw*(.88+r()*.2);if(q?fv(x+w*.6)>y+3:x+w>xq-hw*.12)break;if(q&&r()<.07)continue;hs+=house(x,y,w,hw*(q?.66+r()*.5:.86+r()*.34),r,q?'':r()>.5?'--hull3':'--roof2')}}
 const quay=()=>{const b=wl+H*.08,x0=-M-10,k=hw/52,rs=rng(41);let st='';for(let i=0;i<Math.max(7,(xq+M)/(30*k));i++){const w=(9+rs()*12)*k,x=-20+rs()*(xq-w),l=Math.floor(rs()*4);st+=B(+N(x),+N(yq+(11+l*10.500)*k),+N(w),+N(6*k),+N(1.600*k))}
  return pc(poly([...cut(()=>yq+2,x0,xq,rs,46,.5),[xq+3*k,b],[x0,b]]),'--quay',{f:2})+fl(st,'#5a43201f')+pc(poly([...cut(()=>yq-2*k,x0,xq+4*k,rs,52,.7),[xq+4.500*k,yq+5*k],[x0,yq+5*k]]),'--quay2',{f:1,g:0})+[.18,.5].map(t=>pc(B(+N(xq*t),+N(yq-9*k),+N(6*k),+N(12*k),+N(2.500*k)),'--post',{f:1,g:0})).join('')};
 const tx=W*(P?.2:.052),tw=P?Math.min(W*.055,H*.05):Math.min(W*.022,H*.056),ty=fv(tx)+(P?-2:8);
 const church=pc(`M${N(tx)} ${N(ty+40)}V${N(ty-tw*2.7)}H${N(tx+tw)}V${N(ty+40)}Z`,'--wall',{f:1})+pc(`M${N(tx-3)} ${N(ty-tw*2.7+2)}L${N(tx+tw/2)} ${N(ty-tw*4.1)} ${N(tx+tw+3)} ${N(ty-tw*2.7+2)}Z`,'--roof',{f:1})+`<circle class="gl" cx="${N(tx+tw/2)}" cy="${N(ty-tw*2)}" r="${N(tw*1.1)}" fill="url(#gw)"/>`+fl(`M${N(tx+tw*.3)} ${N(ty-tw*1.6)}v${N(-tw*.55)}a${N(tw*.2)} ${N(tw*.2)} 0 0 1 ${N(tw*.4)} 0v${N(tw*.55)}Z`,'--win');
 let t2='';for(let k=0;k<(P?5:9);k++){const x=W*(P?.32+k*.05:.27+vx+k*.022+r()*.01);t2+=pine(x,fv(x)+8,H*(.05+r()*.03),r)}
 add(.04,church+t2+pc(land(fv,r,26,1.5,SEA+30),'--h2',{f:2})+hs+quay(),H*.2,SEA);
 // the headland with the lighthouse
 const tp=(a,b,c,f)=>{const w=q=>lw*(1-.34*q)/2;return pc(`M${N(lx-w(a))} ${N(ly-lh*a)}L${N(lx-w(b))} ${N(ly-lh*b)}H${N(lx+w(b))}L${N(lx+w(a))} ${N(ly-lh*a)}Z`,c,{f})};
 // its light at night. It stands still: two strips of clear paper to each side, bright at the lamp and gone at their far ends
 const far=P?W*.24:W*.17,ray=(v,k,q)=>`<path d="M${N(lx)} ${N(lamp-lw*.3)}L${N(lx+v*far*k)} ${N(lamp-far*q)}V${N(lamp+far*q)}L${N(lx)} ${N(lamp+lw*.3)}Z" fill="url(#${v<0?'rayl':'rayr'})"/>`;
 L.push(`<div class="ly par nite" style="--pz:${N(H*.07)}px;inset:0">${svg(W,H,ray(-1,1,.3)+ray(-1,.8,.096)+ray(1,1,.3)+ray(1,.8,.096))}</div>`);
 const light=tp(0,1,'--wall',2)+tp(.12,.3,'--roof')+tp(.47,.65,'--roof')+tp(.82,.93,'--roof')+[.4,.74].map(q=>`<circle class="gl" cx="${N(lx)}" cy="${N(ly-lh*q)}" r="${N(lw*.6)}" fill="url(#gw)"/>`+fl(`M${N(lx-lw*.09)} ${N(ly-lh*q+lw*.13)}v${N(-lw*.2)}a${N(lw*.09)} ${N(lw*.09)} 0 0 1 ${N(lw*.18)} 0v${N(lw*.2)}Z`,'--win')).join('')+`<circle class="gl" cx="${N(lx)}" cy="${N(lamp)}" r="${N(lw*2.6)}" fill="url(#gw)"/>`+lantern(lx,lt,lw);
 const cottage=house(lx+lw*.8,ly+4,P?Math.min(W*.09,H*.085):Math.min(W*.045,H*.11),P?Math.min(W*.06,H*.056):Math.min(W*.032,H*.075),r)+(P?'':[[.955,.085],[.98,.065],[.735,.06],[.715,.045]].map(([a,b])=>pine(W*a,fh(W*a)+8,H*b,r)).join(''));
 add(.07,light+cottage+pc(land(fh,r,24,1.6,SEA+30),'--h4',{f:2}),lt-lw*3,SEA);
 // the sea: sheets of water, the boat between them
 const foam=(f,o,a,w)=>{let s='',x=-60;while(x<W+60){const l=30+r()*110;s+=poly(cut(q=>f(q)+o,x,x+l,r,12,.5),0);x+=l+18+r()*90}return`<path d="${s}" fill="none" stroke="var(--foam)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`};
 const LW=P?Math.min(W*.2,H*.19):Math.min(W*.088,H*.24),w1=wave(wl,LW*.13,LW*.82,.2),w2=wave(wl+H*.05,LW*.17,LW,.55),w3=wave(wl+H*.108,LW*.2,LW*1.22,.1),w4=wave(wl+H*.18,LW*.22,LW*1.5,.7);
 const wv=(k,f,y,c,st,j,o,a,w,t,q=.2)=>add(k,pc(land(f,r,st,j,y+H*q+60),c,{f:4})+foam(f,o,a,w),y-34,Math.min(H+2,y+H*q),t);
 wv(.03,w1,wl,'--w1',11,.7,9,.8,2.2,9,.2);
 L.push(at(bx,by,`<div class="pitch" style="transform-origin:${N(332*bs)}px ${N(-64*bs)}px">${svg(320*bs,110*bs,`<g transform="scale(${bs.toFixed(3)})">${boat()}</g>`)}</div>`,'swell'));
 wv(0,w2,wl+H*.05,'--w2',12,.8,11,.6,2.4,7.4);wv(0,w3,wl+H*.108,'--w3',13,.8,13,.42,2.6,8.6);add(0,pc(land(w4,r,14,.9,H+80),'--w4',{f:4})+foam(w4,15,.28,2.8),wl+H*.18-40,H+8,10);
 // the fishing line hangs straight down from the tip of the rod, and rises and falls with the boat
 return L.join('')+`<i class="at swell" id="str" style="left:${N(xl-1)}px;top:${N(by-64*bs)}px;height:${N(H-by+64*bs+CATCH.ye)}px;--dry:${N(wl-by+64*bs)}px"></i>`}
const boat=()=>pc('M96 44V-92','--twig',{s:5})+pc('M90 -86C60 -52 44 -14 40 30L90 34Z','--sail',{f:1})+pc('M103 -78C132 -52 144 -18 146 24L103 30Z','--sail',{f:1})+pc('M97 -92L128 -84 97 -76Z','--hull',{f:1,g:0})
 +`<path d="M226 16Q282 -22 332 -64" stroke="var(--rod)" stroke-width="3" fill="none" stroke-linecap="round"/>`
 +pc('M186 48C184 20 190 2 206 0 224 -2 232 18 234 48Z','--coat',{f:1})+pc(C(210,-12,13),'--skin',{f:1,g:0})+pc('M190 -12C192 -32 226 -36 230 -14L240 -8C222 -13 204 -12 186 -4Z','--coat',{f:1})+pc('M200 14C210 12 222 16 232 13L236 20C222 27 208 26 198 24Z','--coat',{f:1,e:1.2})+fl(C(234,16,4.5),'--skin')
 +pc('M-8 26C10 42 40 46 90 46H214C252 46 284 34 312 6 304 46 284 88 250 100H60C26 96 4 60 -8 26Z','--hull',{f:2})+pc('M-8 26C10 42 40 46 90 46H214C252 46 284 34 312 6L309 20C284 46 252 59 214 60H90C44 60 14 54 -2 40Z','--hull2',{g:0})+pc('M10 63C40 74 60 75 90 75H214C246 75 272 66 298 46L294 56C272 77 246 85 214 85H90C60 85 40 84 16 74Z','--hull3',{g:0})
 +fl(O(274,48,9,6.5),'--hull2')+fl(C(276,48,4),'--dark')+fl('M262 38C268 33 280 32 287 36L286 39C279 36 270 37 264 41Z','--dark');
function tag(){const w=P?Math.min(226,W*.6,H*.42):Math.min(340,W*.27,H*.47),h=w*.66,x=P?W*.5-w/2-18:W*.2-w/2,y=P?H*.065+18:H*.09,r=rng(5),c=w*.13,hx=w/2,hy=20;
 const d=poly([[c,0],[w*.5,-1],[w-c,1],[w,c*.8],[w-1,h*.5],[w+1,h],[w*.6,h+1.5],[w*.3,h-.5],[0,h+1],[1,h*.45],[-.5,c*.8]].map(q=>[q[0]+(r()-.5)*1.4,q[1]+(r()-.5)*1.4]));
 return`<header id="tag" class="ly" style="left:${N(x)}px;top:${N(y)}px;width:${N(w)}px;height:${N(h)}px"><div class="ly sway" style="--oy:${N(-y)}px;--r:1.4deg;inset:0">${svg(w,h,`<path d="M${N(hx)} ${N(-y-30)}V${hy}" stroke="var(--str)" stroke-width="1.8"/>${pc(d+C(hx,hy,6),'--tag',{e:2,eo:1,f:5})}<circle cx="${N(hx)}" cy="${hy+1}" r="8.5" fill="none" stroke="var(--roof)" stroke-width="3.4"/><path d="M12 ${N(h-10)}H${N(w-12)}" stroke="var(--roof)" stroke-width="1.6" stroke-dasharray="7 6" opacity=".7"/>`)}<h1 style="left:${N(w*.1)}px;top:${N(h*.27)}px;font-size:${N(w*.225)}px;line-height:.86">Tiny<br>Sardine</h1></div></header>`}
// the cord: a medal of paper on a string, the sun on one side, the moon on the other. It is one thing, the same by day and by night: see pullcord, below
const cord=()=>{const D=disc(32,152,25,rng(2),{st:9,j:.8}),ring=c=>`<circle cx="32" cy="153.500" r="20.500" fill="none" stroke="${c}" stroke-width="1.500"/>`,ST='stroke="#a5794c" stroke-width="2.600"',side=(id,s)=>`<span id="${id}">${svg(64,190,s)}</span>`;
 return`<button id="cord" aria-label="Night" aria-pressed="false"><span id="hang">${svg(64,190,`<path d="M32 -160V96" ${ST}/>${pc(C(32,104,9),'#c8642d',{g:0,f:1})}<path d="M32 112.500V129" ${ST}/><path d="M32 129V177" stroke="#d9c49a" stroke-width="3" stroke-linecap="round"/>`)}${side('day',pc(D,'#faf0db',{f:2})+ring('#c8642d')+fl(C(32,153.500,7.500)+Array.from({length:8},(_,i)=>{const a=i*PI/4;return`M${N(32+Math.cos(a-.16)*10.500)} ${N(153.500+Math.sin(a-.16)*10.500)}L${N(32+Math.cos(a)*16.500)} ${N(153.500+Math.sin(a)*16.500)} ${N(32+Math.cos(a+.16)*10.500)} ${N(153.500+Math.sin(a+.16)*10.500)}Z`}).join(''),'#c8642d'))}${side('dusk',pc(D,'#39458c',{f:2})+ring('#f7edd2')+fl('M35 141A12.500 12.500 0 1 0 43.500 160 10.500 10.500 0 0 1 35 141Z','#f7edd2')+fl(starD(42,147,3.400)+starD(45,154.500,2.200),'#ffe19a'))}</span><i id="grip"></i></button>`};

/* ---------- things that grow and swim ---------- */
const kelp=(x,y,h,w,r,lean=0)=>{const n=Math.max(4,Math.round(h/52)),ph=r()*6,L=[],Q=[],f=t=>x+Math.sin(t*4.2+ph)*h*.045*(.4+t)+lean*t*t*h;for(let i=0;i<=n*6;i++){const t=i/(n*6),b=w*(1-t*.7)*(.3+.7*Math.abs(Math.sin(t*n*PI))),yy=y-t*h;L.push([f(t)-b*(.88+r()*.24),yy]);Q.unshift([f(t)+b*(.88+r()*.24),yy])}return poly([...L,[f(1),y-h-w*.9],...Q])};
const leaf=(x,y,a,l,w)=>{const c=Math.cos(a),s=Math.sin(a),m=.45*l;return`M${N(x)} ${N(y)}Q${N(x+c*m-s*w)} ${N(y+s*m+c*w)} ${N(x+c*l)} ${N(y+s*l)}Q${N(x+c*m+s*w)} ${N(y+s*m-c*w)} ${N(x)} ${N(y)}Z`};
const weed=(x,y,h,r,c,k=1)=>{const n=Math.round(h/(19*k)),ph=r()*6,f=t=>x+Math.sin(t*3+ph)*h*.1*t;let d='',p=[];for(let i=0;i<=n;i++){const t=i/n;p.push([f(t),y-t*h]);if(i>0){const l=(34-t*16)*k;d+=leaf(f(t),y-t*h,-PI/2+(.86+r()*.2),l,l*.24)+leaf(f(t),y-t*h+6*k,-PI/2-(.86+r()*.2),l,l*.24)}}d+=leaf(f(1),y-h,-PI/2,26*k,6*k);return strokes([[poly(p,0),3.4*k]],c,1)+pc(d,c,{f:1})};
const coral=(x,y,h,w,r,a=-PI/2,dep=0)=>{const l=h*(dep?.42+r()*.24:.36),bx=x+Math.cos(a)*l,by=y+Math.sin(a)*l,b=(r()-.5)*.5,o=[[`M${N(x)} ${N(y)}Q${N(x+Math.cos(a+b)*l*.55)} ${N(y+Math.sin(a+b)*l*.55)} ${N(bx)} ${N(by)}`,w]];if(dep<3){const k=dep<1?3:2+(r()>.6?1:0);for(let i=0;i<k;i++)o.push(...coral(bx,by,h*.68,w*.74,r,a+(i-(k-1)/2)*.68+(r()-.5)*.26,dep+1))}return o};
const fan=(x,y,R,r)=>{const o=[],n=13;for(let i=0;i<n;i++){const a=-PI*(.08+.84*i/(n-1)),l=R*(.78+.22*Math.sin(-a))*(.92+r()*.14);o.push([`M${N(x)} ${N(y)}Q${N(x+Math.cos(a)*l*.3)} ${N(y-l*.34)} ${N(x+Math.cos(a)*l)} ${N(y+Math.sin(a)*l)}`,R*.095])}return o};
const tubes=(x,y,h,r,c)=>{let s='';const n=6;for(let i=0;i<n;i++){const w=h*(.17+r()*.07),q=h*(.5+r()*.5)*(1-Math.abs(i-2.4)*.12),a=x+(i-n/2)*h*.17;s+=pc(B(a,y-q,w,q+20,w*.45),c,{f:1})+fl(O(a+w/2,y-q+w*.34,w*.3,w*.17),'#0006')}return s};
const rock=(x,y,w,h,r,c,f=2)=>{const n=9,p=[[x-w/2,y+40]];for(let i=0;i<=n;i++){const t=i/n;p.push([x-w/2+t*w+(r()-.5)*w*.05,y-Math.pow(Math.sin(t*PI),.62)*h*(.82+r()*.3)])}p.push([x+w/2,y+40]);return pc(poly(p),c,{f})};
const star5=(x,y,q,c,a=0)=>pc('M'+Array.from({length:10},(_,n)=>{const t=n*PI/5+a,u=n%2?q*.46:q;return N(x+Math.cos(t)*u)+' '+N(y+Math.sin(t)*u)}).join('L')+'Z',c,{f:1})+Array.from({length:5},(_,n)=>fl(C(x+Math.cos(n*2*PI/5+a)*q*.45,y+Math.sin(n*2*PI/5+a)*q*.45,q*.07),'#fff8')).join('');
const sard=(c='#a9c4c6',b='#3f7f86')=>`<g class="tl">${pc('M5 0L-21 -15 -13 0 -21 15Z',b,{g:0,f:1})}</g>${pc('M44 -14L58 -26 66 -13Z',b,{g:0})}${pc(FISH,c,{e:1.2,f:1})}${fl('M3 -2C18 -15 38 -19 58 -15 78 -12 92 -6 102 0 74 -5 34 -7 3 -2Z',b)}${fl([22,34,46,58].map(x=>C(x,2,1.7)).join(''),b)}<path d="M77 -8Q72 1 77 9" fill="none" stroke="#0004" stroke-width="1.6"/>${fl(C(87,-2,4),'#fffaf0')}${fl(C(88,-2,2.1),'#20303a')}`;
const jelly=(k,c,c2,r)=>{const T=[-26,-13,0,13,26].map((x,i)=>{const l=60+r()*46;return[`M${x} 0C${x-12} ${N(l*.3)} ${x+12} ${N(l*.5)} ${x} ${N(l*.7)}S${x+8} ${N(l*.95)} ${x-3} ${N(l)}`,i%2?7:4.5]});return svg(110*k,170*k,`<g transform="translate(${N(55*k)} ${N(56*k)}) scale(${k})">${strokes(T,c2,1)}${pc('M-46 4C-50 -58 50 -58 46 4Q38 13 30 4 22 13 15 4 7 13 0 4 -7 13 -15 4 -22 13 -30 4 -38 13 -46 4Z',c,{f:2})}${fl(O(-16,-18,8,11)+O(14,-22,7,10)+O(0,-32,5,6),'#fff5')}</g>`)};
// it swims to the right
const whale=k=>svg(680*k,190*k,`<g transform="scale(${k}) translate(676 48) scale(-1 1)">${pc('M0 70C4 20 90 -22 230 -20 330 -18 420 12 500 26 534 32 560 20 584 -4 590 -20 604 -38 628 -44 632 -20 626 -4 612 10 634 8 656 16 670 34 644 40 616 40 596 36 560 62 520 78 470 88 380 120 250 140 140 132 60 126 2 110 0 70Z','color-mix(in srgb,var(--sh),#8fc3cf 30%)',{f:3})}${pc('M3 84C60 106 160 110 250 102 330 96 400 91 452 90 380 120 250 140 140 132 62 126 12 112 3 84Z','color-mix(in srgb,var(--sh),#f8ecd4 72%)',{f:1})}${[0,1,2,3].map(i=>`<path d="M${30+i*22} ${103+i*6}Q160 ${116+i*5} ${300-i*30} ${107+i*6}" fill="none" stroke="#0003" stroke-width="2.4" stroke-linecap="round"/>`).join('')}${pc('M196 104C202 138 226 166 264 178 264 150 252 122 240 100Z','color-mix(in srgb,var(--sh),#8fc3cf 20%)',{f:2})}${fl(C(84,60,8),'#fff6e2')}${fl(C(81,57.6,4.6),'#1b2a33')}<path d="M70 48Q84 40 98 48" fill="none" stroke="#0005" stroke-width="3" stroke-linecap="round"/>${fl(C(160,16,5)+C(182,8,3.6)+C(205,20,6)+C(236,6,4)+C(262,18,3)+C(140,4,3),'#fff3')}</g>`);
const mx=(a,b,t)=>`color-mix(in srgb,${a},${b} ${t}%)`,NEAR=mx('var(--sh)','#02090d',34),FAR=mx('var(--sh)','#9fd0cf',12);
// one side of a reef, cut to its own width; mirrored for the other side
function reef(w,h,r,v){let s='';const far=mx('var(--sh)','#a9d8d4',15),led=(k,top,c)=>{const p=[[-60,h+60],[-60,h*top]];for(let t=0;t<=1.001;t+=.1)p.push([w*k*Math.pow(t,1.35)+(r()-.5)*w*.03,h*(top+(1.06-top)*Math.pow(t,.8))+(r()-.5)*8]);return pc(poly(p),c,{f:3})},on=(k,top,x)=>h*(top+(1.06-top)*Math.pow(clamp(0,x/k,1),.8/1.35))+h*.012;
 const kp=(q,c)=>q.map(([x,l,b])=>pc(kelp(w*x,h+20,h*l,b,r,.02),c,{f:2})).join('');
 const A=[1.04,v?.56:.48],D=[.84,v?.72:.67],a=x=>on(...A,x),d=x=>on(...D,x);
 s+=kp(v?[[.06,.94,12],[.36,.62,10],[.7,.34,9]]:[[.12,.98,13],[.29,.7,11],[.62,.4,9]],far);
 s+=v?strokes(fan(w*.2,a(.2),h*.19,r),'--k1')+weed(w*.52,a(.52),h*.2,r,'--k4',.95)+strokes(coral(w*.76,a(.76),h*.13,w*.03,r),'--k3'):weed(w*.4,a(.4),h*.24,r,'--k4',1)+strokes(coral(w*.17,a(.17),h*.22,w*.05,r),'--k1')+strokes(fan(w*.66,a(.66),h*.11,r),'--k3');
 s+=led(...A,far)+(v?tubes(w*.24,d(.24),h*.17,r,'--k3')+strokes(coral(w*.5,d(.5),h*.13,w*.036,r),'--k2'):tubes(w*.34,d(.34),h*.13,r,'--k2')+strokes(coral(w*.62,d(.62),h*.12,w*.032,r),'--k6'));
 s+=led(...D,NEAR)+star5(w*(v?.3:.16),h*(v?.9:.84),h*.022,v?'--k2':'--k3',.4)+kp(v?[[-.02,.72,14],[.08,.46,12]]:[[-.02,.88,15],[.07,.56,12]],'--k5')+weed(w*(v?.42:.5),h*1.01,h*.14,r,'--k4',.8)+rock(w*.8,h+24,w*.36,h*.09,r,NEAR);return s}
const bubbles=(h,n,r,L=[[.02,.98]])=>Array.from({length:n},(_,i)=>{const q=S?3+r()*5:4+r()*9,t=9+r()*12,[a,b]=L[i%L.length];return at(W*(a+r()*(b-a)),h*(.55+r()*.4),svg(q*2,q*2,`<circle cx="${N(q)}" cy="${N(q)}" r="${N(q)}" fill="#dff3ee" opacity=".34"/><circle cx="${N(q)}" cy="${N(q)}" r="${N(q-1)}" fill="none" stroke="#f3fffb" stroke-width="1.4" opacity=".8"/><circle cx="${N(q*.68)}" cy="${N(q*.66)}" r="${N(q*.2)}" fill="#fff"/>`),'bub',`--t:${N(t)}s;--w:${N(-r()*t)}s;--u:${N(h*(.5+r()*.3))}px`)}).join('');
// what glows in the water at night
const glow=(h,n,r,no)=>`<div class="ly nite" style="inset:0">${Array.from({length:n},()=>{const q=1.6+r()*2.6,x=r()*W,y=r()*h;return no&&x>no[0]&&y>no[1]&&x<no[2]&&y<no[3]?'':`<i class="at pk" style="left:${N(x-q*3.400)}px;top:${N(y-q*3.400)}px;width:${N(q*8.800)}px;height:${N(q*8.800)}px;background:radial-gradient(closest-side,#eafff2,#8dffd6b0 30%,#7dffcf40 60%,#7dffcf00);--t:${N(1.6+r()*3)}s;--w:${N(-r()*4)}s"></i>`}).join('')}</div>`;

/* ---------- under the water ---------- */
// where the middle of the donut is in its picture, and its radius, in parts of the picture's size
const IMG={w:932,h:1193,cy:.55886,r:.41387};
let CATCH,BED,TIN,on=0,opened=calm;   // on: which game hangs on the hook; opened: the tin has rolled its lid up
const scaled=(d,x,y,k,m=1,my=1.5)=>d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,a,b)=>N(x+a*k*m)+' '+N(y+(my+(b-my)*m)*k));
// the picture of a game, hung by its top from 0 0. R: how big a donut would be
const piece=(g,R)=>{if(g.art){const w=R/IMG.r,h=w*IMG.h/IMG.w;return`<img src="${g.art}" width="${IMG.w}" height="${IMG.h}" alt="${g.alt}" style="left:${N(-w/2)}px;top:${N(1.785*R-h*IMG.cy)}px;width:${N(w)}px;height:${N(h)}px;transform-origin:50% ${N(IMG.cy*100)}%;transform:rotate(-4.17deg)">`}
 return svg(4,4,pc(scaled(g.cut,0,0,R)+C(0,.32*R,.085*R),'--tag',{f:R>90?3:1,eo:1})+`<text y="${N(R*1.98)}" text-anchor="middle" font-size="${N(R*1.15)}" font-weight="900" fill="#2f2a2233" style="font-variation-settings:'SOFT' 100,'WONK' 1">${g.no}</text>`,`style="left:0;top:0"`)};
function words(){const f=S?clamp(38,W*.118,54):clamp(38,W*.036,70),k=S?18.5:clamp(18,W*.0132,24),x=xl+CATCH.D/2+clamp(34,W*.042,84),g=GAMES[on];
 return`<div id="words" style="--f:${N(f)}px;--g:${N(k)}px;${S?`left:${mouse.matches?34:24}px;right:${mouse.matches?34:24}px;text-align:center`:`left:${N(x)}px;width:${N(Math.min(k*24,W-x-W*.05))}px`}">${say(g)}</div>`}
const say=g=>`<h2 tabindex="-1">${g.name}</h2><p>${g.text}</p><div class="links">${g.soon?`<span class="soon">${g.soon}</span>`:''}${g.priv?`<a href="${g.priv}" aria-label="${g.name}, privacy policy">Privacy policy</a>`:'<span class="a">Privacy policy</span>'}${GAMES.length>1?`<a href="#bed" class="all">All ${GAMES.length} games</a>`:''}</div>`;
// the hook and what hangs from it. All of it can leave its place and go down to the tin: see fetch, below
function hung(){const{ye,R}=CATCH,b=spot(),long=Math.hypot(b.x,b.y-ye)+80,u=v=>N(v*R),p=s=>s.replace(/-?\d*\.?\d+/g,v=>u(+v)),K='#4a2614';
 // the shank goes behind the gold loop, the point comes up in front of it
 const wire=(L,c1='#e4e8e0')=>[[K,.1],[c1,.046]].map(([c,w])=>L.map((d,i)=>`<path d="${p(d)}" fill="none" stroke="${c}" stroke-width="${u(w)}" stroke-linejoin="round"${i?' stroke-linecap="round"':''}/>`).join('')).join('');
 const hook=`<circle cy="${u(-.56)}" r="${u(.088)}" fill="${K}"/><circle cy="${u(-.56)}" r="${u(.047)}" fill="none" stroke="#e4e8e0" stroke-width="${u(.04)}"/>${wire(['M0 -.51L.1 -.2C.135 -.09 .08 0 0 0'])}<g class="loop"><circle cy="${u(.055)}" r="${u(.1)}" fill="none" stroke="${K}" stroke-width="${u(.1)}"/><circle cy="${u(.055)}" r="${u(.1)}" fill="none" stroke="#ffc72e" stroke-width="${u(.046)}"/></g>${wire(['M.012 0L0 0C-.09 0 -.15 -.06 -.15 -.15L-.15 -.3','M-.15 -.2L-.15 -.335 -.062 -.225'])}`;
 return`<div class="at swell" id="rig" style="left:${N(xl)}px"><div id="run" style="left:${N(-xl)}px;width:${N(W)}px;top:${N(ye)}px;height:${N(CATCH.h+BED.h)}px"><i id="ext" style="left:${N(xl-1)}px;top:${N(-long)}px;height:${N(long)}px"></i></div><div id="go" style="transform-origin:0 ${N(ye)}px"><div id="hung" class="sway" style="--ox:0px;--oy:${N(ye)}px;--r:1deg;animation-duration:7s">${svg(4,4,hook,`style="left:0;top:${N(ye+.56*R)}px"`)}<div id="cargo" style="top:${N(ye+.56*R)}px">${piece(GAMES[on],R)}</div></div></div></div>`}
// light from the surface, cut in long strips
const beams=h=>`<div class="ly" style="inset:0;-webkit-mask-image:linear-gradient(#0000,#000 24%,#0000 88%);mask-image:linear-gradient(#0000,#000 24%,#0000 88%)">${svg(W,h,[[.56,.05,-.2,1.9],[.68,.09,-.24,1.7],[.86,.035,-.28,2.2],[.25,.06,-.13,1.8]].map(([x,w,k,g])=>`<path d="M${N(W*x)} -4h${N(W*w)}L${N(W*(x+w*g+k))} ${N(h)}H${N(W*(x+k))}Z" fill="#dff6ea" opacity=".05"/>`).join(''))}</div>`;
const swell=(r,k)=>{const L=P?W*.42:W*.21,f=x=>62-Math.sin(x/L*PI+k*1.7)*16-Math.sin(x/L*2.3+k)*7;return`<div class="ly" style="left:0;right:0;height:91px;bottom:-1px;overflow:hidden">${svg(W,120,pc(poly([...cut(f,-20,W+20,r,15,1),[W+20,140],[-20,140]]),'--nx',{e:2,f:4}))}</div>`};
function caught(){const r=rng(31),h=CATCH.h,rw=S?W*.44:Math.min(W*.3,440),k=Math.min(.95,W*.36/680),wr=xl+CATCH.R+clamp(34,W*.042,84)+CATCH.ww+16;
 const rh=S?W*1.02:h,side=v=>`<div class="ly" style="bottom:0;width:${N(rw)}px;height:${N(rh)}px;${v?'right:0;scale:-1 1':'left:0'}">${svg(rw,rh,reef(rw,rh,r,v))}</div>`;
 return`<section class="deep" id="catch" style="height:${N(h)}px">${beams(h)}${S?at(W*.02,h*.05,jelly(.5,'--k3','--k6',r),'bob'):at(W*.075,h*.1,jelly(.92,'--k3','--k6',r),'bob')+(W<1000?'':at(W*.165,h*.3,jelly(.58,'--k6','--k2',r),'bob','animation-delay:-2s'))}${S?'':at(Math.min(W*(W<1200?.34:.41),W-rw-18-676*k),h-190*k-54,whale(k),'bob','animation-duration:8s')}${side(0)}${side(1)}${glow(h,S?16:34,r)}${bubbles(h,S?6:10,r,S?[[-.035,-.01],[.955,.98]]:[[.03,W<1000?.12:.24],[Math.min(.965,Math.max(.86,wr/W)),.975]])}${hung()}${words()}${swell(r,0)}</section>`}

/* ---------- the rooms in the tins ---------- */
// every game has a room of its own in its tin, and its sardine is dressed for it. A new game brings a new room: its colours by day and by night, its wall, what
// stands in it, its lamp, and what the sardine wears, [behind it, over it, in its fin]. A game without a room gets the painters
const inks=[],ink=(d,n)=>'--i'+(inks.push([d,n])-1);
const stem=(L,c,w,o=1)=>`<path d="${L}" fill="none" stroke="${col(c)}" stroke-width="${N(w)}" stroke-linecap="round" stroke-linejoin="round"${o<1?` opacity="${o}"`:''}/>`;
const SPR=['#ffd24f','#ff9b45','#a86be8','#5a86f2','#3fcf9f','#fffaf0'];
// sprinkles: [x, y, angle], each l long
const sprinkle=(L,l,w)=>SPR.map((c,j)=>{const d=L.filter((_,i)=>i%SPR.length===j).map(([x,y,a])=>`M${N(x-Math.cos(a)*l/2)} ${N(y-Math.sin(a)*l/2)}L${N(x+Math.cos(a)*l/2)} ${N(y+Math.sin(a)*l/2)}`).join('');return d?stem(d,c,w):''}).join('');
// a donut of paper: the dough, the icing with its wavy edge, the sprinkles, a light on it
const donut=(x,y,R,c,r)=>{const ph=r()*6,hole=q=>O(+N(x),+N(y+R*.02),+N(R*q),+N(R*q*.94)),ice=poly(Array.from({length:44},(_,i)=>{const a=i*PI/22,q=R*(.86+.05*Math.sin(a*6+ph)+.02*Math.sin(a*3+ph));return[x+Math.cos(a)*q,y-R*.03+Math.sin(a)*q]})),n=7,t=r()*6;
 return pc(C(+N(x),+N(y),+N(R))+hole(.27),DOUGH,{eo:1,f:1,g:0,e:1.200})+pc(ice+hole(.37),c,{eo:1,f:0,g:0,e:1})+(c===GLAZE?'':sprinkle(Array.from({length:n},(_,i)=>{const a=t+i*2*PI/n+(r()-.5)*.4,q=R*(.56+r()*.13);return[x+Math.cos(a)*q,y+Math.sin(a)*q,r()*3]}),R*.17,R*.095))+stem(`M${N(x-R*.66)} ${N(y-R*.2)}A${N(R*.69)} ${N(R*.69)} 0 0 1 ${N(x-R*.25)} ${N(y-R*.64)}`,'#fff',R*.1,.55)};
const DOUGH=ink('#e2a45a','#c08350'),PINK=ink('#ee86a1','#c76390'),ROSE=ink('#d9627f','#a04676'),CREAM=ink('#fdf3e2','#efd2ab'),CHOC=ink('#6e4034','#4b2a3c'),MINT=ink('#8ed4bf','#72b0a9'),LILA=ink('#b9a2e3','#9280c6'),GLAZE=ink('#fbe3b8','#e6bd8a'),CHECK=ink('#f4b6bd','#c97f90'),MILK=ink('#fff1e6','#e9b9a4'),DEEP=ink('#8c4a4f','#57304c');
const ROOMS={
 // Donut Dynasty: the one small shop every dynasty starts with
 shop:{vars:`--wp:var(${MILK});--wp3:var(${ROSE});--dim:.68`,wall:'url(#vichy)',
  back(p,r){const{wall,top,cw,ch,k,w}=p,fy=top+ch,x0=wall+cw*.985,x1=w-wall+8,yt=top+ch*.665,d=ch*.185,X=q=>wall+cw*q,
   // the icing runs down from the rim of the tin
   n=S?11:13,L=[.42,.2,.52,.3,.62,.26,.44,.2,.3,.58,.24,.5,.34],xi=w-wall+2,a=(xi-wall+2)/(n*1+(n-1)*.52),b=a*.52,yb=top+ch*.062;let ic=`M${N(wall-2)} ${N(top-2)}H${N(xi)}`,lit='';
   for(let i=0;i<n;i++){const x=xi-i*(a+b),y=yb+ch*.23*L[i%L.length]-a*.3;ic+=`V${N(y)}a${N(a/2)} ${N(a/2)} 0 0 1 ${N(-a)} 0V${N(yb+b*.3)}`+(i<n-1?`a${N(b/2)} ${N(b/2)} 0 0 0 ${N(-b)} 0`:'');if(L[i%L.length]>.4)lit+=`M${N(x-a*.72)} ${N(y-a*.75)}V${N(y-a*.1)}`}
   const skirt=pc(`M${N(wall-4)} ${N(fy-d)}H${N(x1)}V${N(fy+3)}H${N(wall-4)}Z`,PINK,{f:1})+stem(`M${N(wall)} ${N(fy-d+7*k)}H${N(x1)}`,CREAM,2.400*k,.9),
   // the counter: a glass case with the donuts of the day
   gx=x0+13*k,gy=yt+20*k,gw=x1-14*k-gx,gh=fy-gy-ch*.075,R=Math.min(gh*.4,gw/9.600),case0=pc(B(+N(x0),+N(yt+5*k),+N(x1-x0),+N(fy-yt),3),CREAM,{f:2})+fl(B(+N(gx),+N(gy),+N(gw),+N(gh),+N(5*k)),DEEP)+fl(`M${N(gx)} ${N(gy+gh*.88)}H${N(gx+gw)}V${N(gy+gh-5*k)}q0 ${N(5*k)} ${N(-5*k)} ${N(5*k)}H${N(gx+5*k)}q${N(-5*k)} 0 ${N(-5*k)} ${N(-5*k)}Z`,ROSE),
   row=[PINK,GLAZE,MINT,CHOC].map((c,i)=>donut(gx+gw*(i+.5)/4,gy+gh*.88-R*.97,R,c,r)).join(''),
   glass=fl(`M${N(gx+gw*.1)} ${N(gy)}h${N(gw*.1)}l${N(-gh*.5)} ${N(gh)}h${N(-gw*.1)}ZM${N(gx+gw*.24)} ${N(gy)}h${N(gw*.035)}l${N(-gh*.5)} ${N(gh)}h${N(-gw*.035)}Z`,'#fff','opacity=".2"')+pc(B(+N(gx-4*k),+N(gy-4*k),+N(gw+8*k),+N(gh+8*k),+N(8*k))+B(+N(gx),+N(gy),+N(gw),+N(gh),+N(5*k)),PINK,{eo:1,f:1,g:0,e:1.200}),
   slab=pc(B(+N(x0-7*k),+N(yt),+N(x1-x0+12*k),+N(11*k),+N(4*k)),ROSE,{f:2}),
   // boxes to go
   box=(x,y,bw,bh)=>pc(B(+N(x-bw/2),+N(y-bh),+N(bw),+N(bh),+N(2*k)),PINK,{f:1,g:0,e:1.200})+fl(B(+N(x-bw/2),+N(y-bh*.66),+N(bw),+N(bh*.34)),CREAM)+fl(B(+N(x-bw/2),+N(y-bh),+N(bw),+N(bh*.2),+N(2*k)),ROSE),bx=X(1.882),
   boxes=box(bx,yt+1,43*k,16*k)+box(bx+2*k,yt-15*k,37*k,16*k);
   return skirt+case0+row+glass+slab+boxes+pc(ic+'Z',PINK,{f:2})+stem(lit,'#fff',a*.13,.5)+sprinkle(Array.from({length:n+5},(_,i)=>[wall+(i+.3+r()*.4)*(w-2*wall)/(n+5),top+ch*(.012+r()*.05),r()*3]),7*k+1,3*k+.4)},
  lamp:()=>fl(C(0,11,8),'#fff0b8')+pc('M-30 12C-28 -4 -16 -14 -7 -16H7C16 -14 28 -4 30 12Z',CREAM,{f:1})+fl('M-7 -16H7C16 -14 25 -6 28.500 5C26 9 22 8 21 3 19 -1 15 0 14 5 13 11 6 11 5 5 4 0 -1 0 -2 4 -3 9 -10 9 -11 3 -12 -1 -17 -1 -18 3 -19 8 -25 9 -28.300 4 -25 -6 -16 -14 -7 -16Z',PINK)+fl('M-19 -5C-15 -10 -10 -12 -6 -12.500L-8 -7Z','#fff6'),
  // a chef's hat, and a donut to swim in
  wear:[()=>pc('M28 -39A15 37.500 0 1 0 28.100 -39ZM28 -28A7 26 0 1 1 27.900 -28Z',DOUGH,{f:1,g:0})+pc('M33 -39A14 37 0 1 1 32.900 -39ZM33 -28A7 26 0 1 0 33.100 -28Z',PINK,{g:0}),
   ()=>pc('M28 -39.500A16 38 0 0 0 28 36.500L30 25A7 27 0 0 1 30 -28Z',DOUGH,{f:1,g:0})+pc('M33 -39A14.500 37 0 0 0 33 35L33 25A6.500 26.500 0 0 1 33 -28Z',PINK,{g:0,e:1})+sprinkle([[26,-27,.4],[22.500,-13,1.700],[21.500,3,.2],[24,16,1.200],[28.500,28,.3],[29,-34,2.200]],6,3.200)
    +`<g transform="rotate(8 78 -24)">${pc('M55 -36C36 -37 35 -61 52 -64 52 -81 73 -86 81 -76 90 -87 110 -80 108 -64 125 -61 123 -37 103 -36Z','#fffdf6',{f:1})}${stem('M66 -47V-58M79 -48V-62M92 -47V-58','#c9b79a',2,.55)}${pc('M52 -18C63 -25 95 -25 106 -18L105 -38C93 -43 65 -43 53 -38Z','#fffdf6',{f:1})}</g>`]},
 // no game yet: the wall is being painted in the colour of the tin
 paint:{vars:'',wall:'',
  back(p,r,g){const{wall,top,cw,ch,k,w}=p,fy=top+ch,X=q=>wall+cw*q,x1=w-wall+6,c=mx(col(g.lid),'#fff',14),st=27*k,n=Math.ceil((x1-wall+6)/st);let e='';for(let i=0;i<n;i++){const y=top+ch*(i*st<cw*1.050?.2+r()*.1:.3+r()*.16);e+=B(+N(wall-6+i*st),+N(y),+N(st+3),+N(fy+3-y),+N(st*.3))}
   const paintd=pc(e,c,{e:1}),floor=pc(`M${N(wall-4)} ${N(fy-ch*.1)}H${N(x1)}V${N(fy+3)}H${N(wall-4)}Z`,'--twig',{f:1}),
   lx=X(1.885),lt=.4,lad=strokes([[`M${N(lx-20*k)} ${N(fy-3)}L${N(lx-9*k)} ${N(top+ch*lt)}`,6*k],[`M${N(lx+24*k)} ${N(fy-3)}L${N(lx+20*k)} ${N(top+ch*lt)}`,6*k],...[.22,.44,.66,.88].map(t=>{const y=fy-3-t*(ch*(1-lt)-3);return[`M${N(lx-20*k+11*k*t)} ${N(y)}H${N(lx+24*k-4*k*t)}`,5*k]})],'--g1',1),
   bx=X(1.170),by=fy-ch*.035,bw=50*k,bh=42*k,pot=stem(`M${N(bx-bw*.5)} ${N(by-bh*.86)}C${N(bx-bw*.5)} ${N(by-bh*1.700)} ${N(bx+bw*.5)} ${N(by-bh*1.700)} ${N(bx+bw*.5)} ${N(by-bh*.86)}`,'--gal',2.400*k)+pc(`M${N(bx-bw/2)} ${N(by-bh)}H${N(bx+bw/2)}L${N(bx+bw*.42)} ${N(by)}H${N(bx-bw*.42)}Z`,'--tin',{f:2})+pc(`M${N(bx-bw*.54)} ${N(by-bh*1.040)}H${N(bx+bw*.54)}V${N(by-bh*.86)}H${N(bx+bw*.34)}V${N(by-bh*.5)}a${N(bw*.07)} ${N(bw*.07)} 0 0 1 ${N(-bw*.14)} 0V${N(by-bh*.8)}H${N(bx-bw*.06)}V${N(by-bh*.28)}a${N(bw*.08)} ${N(bw*.08)} 0 0 1 ${N(-bw*.16)} 0V${N(by-bh*.86)}H${N(bx-bw*.54)}Z`,g.lid,{f:1,g:0});
   return paintd+floor+lad+pot},
  lamp:()=>pc('M-6 -16H6V-4H-6Z','--gal',{g:0,f:1})+fl('M-6 -4C-13 2 -12 16 0 17 12 16 13 2 6 -4Z','#fff0b8'),
  wear:[()=>'',g=>`<g transform="rotate(9 78 -24)">${pc('M54 -24L79 -56 104 -24Z','#fbf2df',{f:1})}${fl('M79 -56L104 -24 82 -24Z','#00000012')}${pc('M48 -19C62 -25 96 -25 110 -19L103 -30C88 -33 70 -33 55 -30Z','#fffaf0',{f:1})}</g>${fl('M29 6q5 -5 9 0t-3 8 -9 -2 3 -6ZM45 15a2.500 2.500 0 1 0 .1 0Z',g.lid)}`,
   g=>`<g transform="translate(57 25) rotate(128)">${stem('M0 -9V-20H20V-34H12','--gal',2.800)}${pc(B(-4,-11,8,25,3.500),'--twig',{g:0,f:1})}${pc(B(-18,-41,31,14,4.500),g.lid,{g:0,f:1})}${fl(B(-14,-38.500,23,3,1.500),'#fff6')}</g>`]}};
{const s=document.createElement('style');s.textContent=[0,1].map(n=>`:root${n?'.nt':''}{${inks.map((q,i)=>`--i${i}:${q[n]}`).join(';')}}`).join('');document.head.append(s);
 el('#defs').insertAdjacentHTML('beforeend',`<pattern id="vichy" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 0H15V30H0Z" fill="${col(CHECK)}" opacity=".34"/><path d="M0 0H30V15H0Z" fill="${col(CHECK)}" opacity=".34"/></pattern>`)}
const den=g=>ROOMS[g.room]||ROOMS.paint;

/* ---------- the tins on the seabed: one for each game ---------- */
// all of one size, however many games there are. The one in front is open, the two beside it are closed, the rest wait out of sight
let cur=0;   // the tin in front
function plan(){const n=GAMES.length,many=n>1,wall=S?15:clamp(22,W*.019,32),cw=S?((many?W-100:W-48)-2*wall)/2:clamp(190,W*.158,270),lb=many?S?30:30:0,ch=Math.round(cw*1.1+lb*.8),top=wall*.9,bot=wall*1.35,w=2*cw+2*wall,h=ch+top+bot,
 m=cw*.065,sw=cw-2*m,sh=ch-m*1.7,k=(sh-lb)*.8/2.850,ly=(sh-lb)*.105,side=S?.82:.7;
 return{n,many,wall,top,bot,cw,ch,w,h,lb,side,k:cw/240,x:S&&!many?10:(W-w)/2-(S?7:0),r0:Math.min(h,cw)*.24,step:w*(1+side)/2+(S?17:62),
  sheet:{x:wall+m,y:top+m*.75,w:sw,h:sh},at:{x:wall+m+sw/2,y:top+m*.75+ly,k},ly,fk:cw/215,lamp:[wall+cw*1.770,top+ch*.23],fish:[wall+cw*1.425,top+ch*.455]}}
// the small sardine of the studio, dressed for its game
const tiny=(g,[under,over,held=()=>'']=den(g).wear)=>`<g class="tl">${pc('M7 0L-23 -20 -14 0 -23 20Z','#3f7f86',{g:0,f:1})}</g>${under(g)}${pc('M36 -22L55 -40 70 -23Z','#3f7f86',{g:0,f:1})}${pc('M0 0C10 -18 32 -28 60 -27 86 -26 103 -15 109 -1 104 14 88 24 62 25 34 26 11 17 0 0Z','#b7d2d2',{f:2})}${fl('M3 -3C15 -19 35 -28 60 -27 86 -26 103 -15 109 -1 84 -6 40 -8 3 -3Z','#3f7f86')}${fl('M14 11C34 21 70 22 98 13 84 24 36 30 14 11Z','#eef6ee')}${fl([24,36,48,60].map(x=>C(x,3.500,2)).join(''),'#3f7f86')}<path d="M74 -15Q67 0 74 16" fill="none" stroke="#1b3a4055" stroke-width="2" stroke-linecap="round"/><g class="fin">${held(g)}${pc('M55 6C49 13 47 22 51 31 62 27 68 17 68 9Z','#3f7f86',{g:0,f:1})}</g>${fl(O(83,9,5.5,3.600),'#f0a08e')}${fl(C(89,-5,9),'#fffaf0')}<g class="pu">${fl(C(89,-5,5.200),'#1b2a33')}${fl(C(91,-7,1.900),'#fff')}</g><path d="M104 7Q99 12 93 10" fill="none" stroke="#1b3a40" stroke-width="2.2" stroke-linecap="round"/>${over(g)}`;
// the room in a tin: its wall and what stands there, and the sides of the tin, cut deeper sheet by sheet
function room(p,g,i){const{w,h,wall,top,bot,r0}=p,D=den(g),H0=t=>B(+N(t*wall),+N(t*top),+N(w-2*t*wall),+N(h-t*(top+bot)),+N(Math.max(7,r0-t*wall*.8))),out=B(0,0,+N(w),+N(h),+N(r0));
 let s=shd(out,3)+`<path d="${H0(1)}" style="fill:var(--wp)"/>${D.wall?`<path d="${H0(1)}" fill="${D.wall}"/>`:''}`+D.back(p,rng(90+i),g);
 for(const[t,c,f]of[[1,'--g3',2],[.74,'--g2',2],[.47,'--g1',2],[.2,'--tin',2]])s+=shd(H0(t),f)+pc(out+H0(t),c,{eo:1});
 return svg(w,h,s)}
const shade=(p,g)=>{const x=p.lamp[0],y=p.top,k=p.k;return svg(p.w,p.h,`<path d="M${N(x)} ${N(y-6)}V${N(p.lamp[1]-14*k)}" stroke="var(--gal)" stroke-width="${N(1.800*k+.6)}"/><g transform="translate(${N(x)} ${N(p.lamp[1]-4*k)}) scale(${N(k*112)/100})">${den(g).lamp()}</g>`)};
// the sheet with the hole the game was cut from
const label=(i)=>`${GAMES[i].name}: ${i===on?'on the hook. Fish it up again':'fish it up'}`;
function sheet(i){const p=TIN,g=GAMES[i],{x,y,w,h}=p.sheet,k=p.at.k,r=rng(70+i),e=v=>N(v+(r()-.5)*2.600),f0=S?14:17,fs=g.name.length*.57*f0<w-10?f0:Math.min(14,(w-8)/(Math.max(...g.name.split(' ').map(q=>q.length))*.6));
 const sq=`M${e(0)} ${e(0)}L${e(w*.5)} ${e(0)} ${e(w)} ${e(0)} ${e(w)} ${e(h*.5)} ${e(w)} ${e(h)} ${e(w*.5)} ${e(h)} ${e(0)} ${e(h)} ${e(0)} ${e(h*.5)}Z`;
 return`<div class="leaf sway" style="--ox:50%;--oy:8px;--r:.9deg;left:${N(x)}px;top:${N(y)}px;width:${N(w)}px;height:${N(h)}px"><button class="card${i===on?' out':''}" style="--r:${[-1.400,1.200,-.8,1.600][i%4]}deg" aria-label="${label(i)}">${svg(w,h,`<g transform="translate(${N(w/2)} ${N(p.ly)}) scale(${k.toFixed(3)})" class="gh">${g.ghost}</g>`+pc(sq+scaled(g.cut,w/2,p.ly,k),g.paper,{eo:1,f:2})+`<path d="${scaled(g.line,w/2,p.ly,k)}" fill="none" stroke="#fffaf0" stroke-opacity=".8" stroke-width="1.7" stroke-dasharray="6 5" stroke-linejoin="round"/>`+pc(C(+N(w/2),8,5),'--k1',{f:1,g:0})+fl(C(+N(w/2-1.400),7.500,1.500),'#fff9'))}<span class="pc" style="left:${N(w/2)}px;top:${N(p.ly)}px">${piece(g,k)}</span>${p.lb?`<b style="height:${p.lb}px;font-size:${N(fs)}px">${g.name}</b>`:''}</button></div>`}
// a whole tin. Its lid is printed in the colour of its game, with its drawing and its name, and turns into a roll round its key
function can(i){const p=TIN,g=GAMES[i],b=p.wall*.98+8,ix=p.wall*.07,lw=p.w-2*ix,lh=p.h-ix*2,lr=p.r0-ix*.8,R=Math.min(lh*.2,lw*.13),kk=b/34,cy=lh*.4,fs=Math.min(lh*.15,(lw-70)/(g.name.length*.54)),box=B(0,0,+N(lw),+N(lh),+N(lr));
 const rays=Array.from({length:18},(_,j)=>{const a=j*PI/9,c=lw/2,L=lw;return`M${N(c)} ${N(cy)}L${N(c+Math.cos(a-.085)*L)} ${N(cy+Math.sin(a-.085)*L)} ${N(c+Math.cos(a+.085)*L)} ${N(cy+Math.sin(a+.085)*L)}Z`}).join('');
 const lid=svg(lw,lh,`<clipPath id="lc${i}"><path d="${box}"/></clipPath>${pc(box,g.lid)}<g clip-path="url(#lc${i})"><path d="${rays}" fill="#fff" opacity=".1"/></g><path d="${B(12,12,+N(lw-24),+N(lh-24),+N(Math.max(6,lr-10)))}" fill="none" stroke="var(--k6)" stroke-width="3"/><g transform="translate(${N(lw/2)} ${N(cy-R*1.48)}) scale(${R.toFixed(2)})"><path d="${g.cut}" fill="#fff4dc"/><g class="gp" style="--c:var(${g.lid})">${g.ghost}</g></g><text x="${N(lw/2)}" y="${N(lh*.84)}" text-anchor="middle" font-size="${N(fs)}" font-weight="900" letter-spacing="${N(-fs*.025)}" fill="#fff4dc" style="font-variation-settings:'SOFT' 100,'WONK' 1">${g.name}</text>`);
 const roll=svg(p.w+12,b,pc(B(0,0,+N(p.w+12),+N(b),+N(b*.42)),'--tin',{f:3})+fl(B(9,+N(b*.17),+N(p.w-8),+N(b*.17),3),'#fff7')+fl(B(6,+N(b*.62),+N(p.w-2),+N(b*.2),4),'#0000001c'));
 const key=svg(70*kk,b*1.900,`<g transform="translate(${N(12*kk)} ${N(b*.95)}) scale(${kk.toFixed(2)})">${strokes([['M6 0H24',7],['M24 0C24 -17 52 -17 52 0 52 17 24 17 24 0',7]],'--tin',2)}${pc(C(0,0,17),'--tin',{f:1})}<path d="M0 0a4 4 0 0 1 6 3a7.500 7.500 0 0 1 -13 2a10.500 10.500 0 0 1 8 -15.500a13 13 0 0 1 12 9" fill="none" stroke="#0005" stroke-width="2.2" stroke-linecap="round"/></g>`);
 return`<i class="halo"></i>${room(p,g,i)}${sheet(i)}<div class="room" style="inset:${N(p.top)}px ${N(p.wall)}px ${N(p.bot)}px;border-radius:${N(Math.max(7,p.r0-p.wall*.8))}px"><i class="lmp" style="left:${N(p.lamp[0]-p.wall)}px;top:${N(p.lamp[1]-p.top)}px;width:${N(p.cw*2.300)}px;height:${N(p.cw*2.300)}px"></i></div>${shade(p,g)}<div class="tiny" style="left:${N(p.fish[0])}px;top:${N(p.fish[1])}px"><div class="bob"><div>${svg(4,4,`<g transform="scale(${(-p.fk).toFixed(3)} ${p.fk.toFixed(3)}) translate(-48 0)">${tiny(g)}</g>`)}</div></div></div>
 <div class="lid" style="left:${N(ix)}px;top:${N(ix)}px;width:${N(lw)}px;height:${N(lh)}px"><div>${lid}</div></div><div class="roll" style="top:${N(p.h-b*.8)}px;left:-6px"><div class="bar">${roll}</div><div class="key" style="left:${N(p.w-6*kk)}px;top:${N(-b*.45)}px">${key}</div></div><i class="far" style="border-radius:${N(p.r0)}px"></i>`}
// the row of tins, and under it the arrows with a pebble for each game, a star for the one in front
const shelf=()=>{const p=TIN,b=p.wall*.98+8;return`<div id="shelf" class="at${p.many?' many':''}" role="group" aria-label="The games" style="top:${N(p.y)}px;height:${N(p.h)}px">${GAMES.map(g=>`<div class="can" style="${den(g).vars?den(g).vars+';':''}left:${N(p.x)}px;width:${N(p.w)}px;height:${N(p.h)}px;--up:${N(-p.h+b*.55)}px"></div>`).join('')}</div>`};
const arrow=(s,t)=>`<button data-s="${s}" aria-label="${t}">${svg(48,48,pc(disc(24,24,20,rng(6+s),{st:9,j:.8}),'--tag',{f:2})+`<path d="${s<0?'M27.500 15L18 24.500 27.500 34':'M20.500 15L30 24.500 20.500 34'}" fill="none" stroke="#c8642d" stroke-width="4.600" stroke-linecap="round" stroke-linejoin="round"/>`)}</button>`;
const nav=()=>TIN.many?`<div id="nav" style="left:${N(TIN.x+TIN.w/2)}px;top:${N((TIN.y+TIN.h+BED.f)/2-27)}px">${arrow(-1,'The tin before')}<span aria-hidden="true">${GAMES.length>(S?5:9)?'<b></b>':GAMES.map(()=>'<i></i>').join('')}</span>${arrow(1,'The next tin')}<p role="status"></p></div>`:'';
function bed(){const r=rng(140),h=BED.h,g=BED.g,p=TIN,x0=p.x,x1=p.x+p.w,m=p.many,wx=Math.max(W*.93,p.x+p.w/2+p.step+p.w*p.side*.4);   // wx: beside the name of the tin on the right
 const du=(y,A,ph,c,f=2)=>pc(poly([...cut(x=>y-Math.sin(x/W*5+ph)*A-Math.sin(x/W*11+ph*2)*A*.3,-60,W+60,r,20,1.2),[W+60,h+60],[-60,h+60]]),c,{f});
 const crab=svg(120,80,`<g transform="translate(60 48)">${strokes([['M-26 8L-44 22',5],['M-22 14L-34 30',5],['M26 8L44 22',5],['M22 14L34 30',5],['M-28 -2Q-44 -8 -42 -24',6],['M28 -2Q44 -8 42 -24',6]],'--k1',1)}${pc('M-46 -20C-60 -30 -52 -48 -40 -46L-44 -34 -34 -42C-26 -32 -34 -20 -46 -20ZM46 -20C60 -30 52 -48 40 -46L44 -34 34 -42C26 -32 34 -20 46 -20Z','--k1',{f:1})}${pc(O(0,2,34,20),'--k1',{f:1})}${fl(C(-10,-20,6)+C(10,-20,6),'#fff6e2')}${fl(C(-9,-20,3)+C(11,-20,3),'#1b2a33')}<path d="M-9 6Q0 13 9 6" fill="none" stroke="#0006" stroke-width="2.6" stroke-linecap="round"/></g>`);
 const all=s=>`<div class="ly" style="inset:0">${svg(W,h,s)}</div>`,u=Math.min(h,560);
 return`<section class="deep" id="bed" style="height:${N(h)}px">${all(du(g-(S?74:90),26,.6,'--sd1',3)+[.02,.28,.62,.93,.98].map(x=>pc(kelp(W*x,h,h*(.42+r()*.24),S?8:12,r,.02),FAR,{f:2})).join('')+strokes(coral(W*(S?.95:m?.045:.1),g+10,u*.24,S?8:13,r),'--k1')+strokes(fan(W*(S?.05:m?.965:.84),g-(S?2:14),u*(S?.1:.13),r),'--k3')+du(g-20,16,2.2,'--sd2',3))}${S?at(W*.06,50,whale(W*.8/680),'bob','animation-duration:8s'):''}${bubbles(h,S?4:8,r)}${shelf()}${all((S||m||x0<190?'':tubes(Math.min(W*.16,x0-90),g+34,u*.13,r,'--k2'))+rock(x0-(S?0:20),g+44,S?70:W*.09,u*.12,r,'--sd1')+weed(x0-(S?m?7:-14:44),g+44,u*.16,r,'--k4',S?.7:.9)+(m&&(S||wx>W-14)?'':weed(m?wx:W*(S?.955:W<1000?.975:.93),g+40,u*(S?.18:.26),r,'--k5',S?.7:1))+du(g+30,12,4,'--sd3',3)+du(BED.f,7,1.300,'--sd4',2)+star5(W*(S?.13:.27),g+(S?66:58),S?12:18,'--k3',.3)+star5(W*(S?.9:.76),g+(S?74:62),S?9:13,'--k1',1))}${at(S?Math.min(W*(m?.76:.7),W-104):Math.min(W-130,x1+W*.035),g-(S?-6:14),crab,'',`scale:${S?.62:1}`)}${glow(h,S?12:28,r,[m?0:x0-20,p.y-30,m?W:x1+60,h])}${nav()}<footer><p>© 2026 Dinis Martinho</p></footer></section>`}

/* ---------- building it ---------- */
function build(){const stay=spotOf(),back=heldOf();gen++;busy=0;root.classList.toggle('ruled',mouse.matches);W=root.clientWidth;V=clamp(560,innerHeight,1240);H=Math.round(V*.8);P=W<H*1.1;S=W<640;wl=H*(P?.735:.705);xl=Math.round(W*(S?.5:W<900?.34:.385));
 root.style.setProperty('--ht',H+'px');
 const D=S?Math.min(W*.52,V*.34):clamp(190,Math.min(W*(W<1000?.25:.2),V*.41),400),R=D/2,ih=R/IMG.r*IMG.h/IMG.w,ye=S?-28:-34,cy=ye+2.345*R,y0=cy-ih*IMG.cy;CATCH={D,R,ih,y0,cy,ye};
 // how tall the words are, before the sea is cut round them
 const sea=el('#sea');sea.style.minHeight=sea.offsetHeight+'px';const was=on,tall=GAMES.map((_,i)=>{on=i;sea.innerHTML=words();return el('#words').offsetHeight});on=was;sea.innerHTML=words();const wh=el('#words').offsetHeight,most=Math.max(...tall);CATCH.wh=wh;CATCH.ww=el('#words').offsetWidth;CATCH.wy=S?y0+ih+clamp(10,(V-600)*.25,26):CATCH.cy-wh*.5;CATCH.h=S?CATCH.wy+most+W*.62:Math.max(y0+ih+V*.3,CATCH.cy+most/2+V*.34);
 // the seabed is as deep as the tin is tall
 TIN=plan();el('#vichy').setAttribute('patternTransform',`translate(${N(TIN.wall)} ${N(TIN.top)}) scale(${TIN.k.toFixed(3)})`);const more=TIN.many?S?48:46:0;TIN.y=S?W*.224+118:clamp(112,V*.19,190);BED={h:TIN.y+TIN.h+(S?116:128)+more,g:TIN.y+TIN.h-44};BED.f=BED.h-(S?62:66);
 sea.innerHTML=`<section id="top" style="height:${H}px">${surface()}${tag()}${cord()}</section>${caught()}${bed()}<div class="fish" aria-hidden="true">${svg(104,56,`<g transform="translate(20 29) scale(.8)">${sard()}</g>`)}</div><div class="fish" aria-hidden="true">${svg(104,56,`<g transform="translate(29 29) scale(.58)">${sard()}</g>`)}</div>`;
 el('#words').style.top=N(CATCH.wy)+'px';sea.style.minHeight='';sea.insertAdjacentHTML('beforeend',ruler());wire();links();gauge();stay();back()}
// where the visitor is on the page, before it is cut again: at an end, on the way up with a game, or so far into one of its three parts
function spotOf(){if(!CATCH)return()=>{};const h=winH,y=scrollY,end=y+h>root.scrollHeight-3,m=y+h/2,A=()=>[0,H,H+CATCH.h,H+CATCH.h+BED.h],a=A(),i=m<a[1]?0:m<a[2]?1:2,q=(m-a[i])/(a[i+1]-a[i]),up=busy;
 return()=>{winH=innerHeight;const b=A();scrollTo(0,up?goal():y<3?0:end?root.scrollHeight:b[i]+q*(b[i+1]-b[i])-winH/2)}}
let winH=innerHeight;
// and what the keyboard was on
function heldOf(){const a=document.activeElement;if(!a||!el('#sea').contains(a))return()=>{};const q=a.id?'#'+a.id:a.matches('.card')?'.can:not([inert]) .card':a.dataset.s?`#nav [data-s="${a.dataset.s}"]`:a.matches('a')?`#words a[href="${a.getAttribute('href')}"]`:'#words h2';return()=>{const b=el(q);b&&b.focus({preventScroll:true})}}
// where the page stops with a new game on the hook: all of it in the window, words included, if they fit
const goal=()=>S?Math.max(H+CATCH.ye-30,Math.min(H+CATCH.wy+CATCH.wh+16-innerHeight,H+CATCH.y0-12)):Math.max(0,H+CATCH.cy-innerHeight/2);

/* ---------- the ruler: how deep the page is, and its scrollbar ---------- */
// With a mouse, the browser's own bar goes and this takes its place: pull the pointer, or click on the ruler
const mouse=matchMedia('(hover:hover) and (pointer:fine)'),deepest=()=>Math.max(1,root.scrollHeight-innerHeight);
function ruler(){if(!root.classList.contains('ruled'))return'';const vh=innerHeight,L=Math.max(100,Math.min(Math.round(vh*.0216)*25,Math.floor((vh-246)/25)*25,450)),r=rng(14),j=()=>(r()-.5)*.9,h=L+53,side=(x,a,b)=>Array.from({length:7},(_,i)=>[x+j(),a+(b-a)*i/6]),t=L/50;
 const tick=(q,l,w)=>stem(Array.from({length:51},(_,i)=>i%10?i%5?1:5:10).map((k,i)=>k===q?`M22.500 ${N(35+i*t)}h${l}`:'').join(''),'#5b4f3c',w,.9);
 return`<div id="gauge" aria-hidden="true" style="top:${N(Math.max(180,vh*.54-h/2))}px;height:${h}px;--len:${L}px">${svg(46,h,pc(poly([...side(21,0,h),...side(40,h,0)]),'--tag',{f:2,e:1.400})+tick(1,4,1)+tick(5,6.500,1.200)+tick(10,9.500,1.600)+stem(`M35.500 35V${35+L}`,'#5b4f3c',3,.22)+pc(C(30.500,13,4.600),'--k1',{f:1,g:0})+fl(C(29.200,11.800,1.300),'#fff9'))}<i class="fill"></i><b class="thumb">${svg(38,24,pc('M0 12L11 .500H35.500L37.500 2.500V21.500L35.500 23.500H11Z','--mark',{f:1,e:1.400})+stem('M17 8V16M22 8V16M27 8V16','#2a1a10',1.600,.38))}</b></div>`}

/* ---------- what answers ---------- */
// where the page is: the ruler's pointer goes by the browser itself, in step with the scroll, or by this where it cannot
const alone=CSS.supports('animation-timeline:scroll()')&&!calm,depth=()=>{const g=el('#gauge');if(g)g.style.setProperty('--q',clamp(0,scrollY/deepest(),1).toFixed(4))};
if(!alone)addEventListener('scroll',depth,{passive:true});
function gauge(){const g=el('#gauge');if(!g)return;if(!alone)depth();let hold=null,off=0,y0=0,far=false;const at=y=>{const b=g.getBoundingClientRect(),k=b.height/g.offsetHeight;return((y-b.top)/k-35)/(g.offsetHeight-53)},to=(y,how)=>scrollTo({top:clamp(0,y,1)*deepest(),behavior:how});
 g.addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary)return;e.preventDefault();const y=at(e.clientY),d=y-scrollY/deepest();hold=e.pointerId;y0=e.clientY;g.setPointerCapture(hold);g.classList.add('held');far=!!e.target.closest('.thumb');off=far?d:0;if(!far)to(y,calm?'auto':'smooth')});
 g.addEventListener('pointermove',e=>{if(e.pointerId!==hold||!far&&Math.abs(e.clientY-y0)<4)return;far=true;to(at(e.clientY)-off,'instant')});
 const end=e=>{if(e.pointerId!==hold)return;hold=null;g.classList.remove('held')};g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end);g.addEventListener('lostpointercapture',end)}
// The cord is pulled down, clicks, and is let go: a spring takes it up and the medal turns round to its other side. Every movement is worked out ahead and
// handed over whole, so it stays smooth while the page under it is painted anew. y: how far down, w: its swing, a: half turns of the medal
function pullcord(){const c=el('#cord'),hang=el('#hang'),day=el('#day'),dusk=el('#dusk'),CLICK=38,D=.008,REST={y:0,vy:0,w:0,vw:0};let n=night??root.classList.contains('nt')?1:0,A={...REST},T={a:n,va:0},pull=null,twirl=null,hold=null,armed=true,up=-1e4,wait=0;
 const hangAt=s=>({transform:`rotate(${s.w.toFixed(2)}deg) translateY(${s.y.toFixed(2)}px)`}),side=k=>s=>({transform:`scaleX(${Math.max(.0001,k*Math.cos(s.a*PI)).toFixed(4)})`}),put=()=>{Object.assign(hang.style,hangAt(A));Object.assign(day.style,side(1)(T));Object.assign(dusk.style,side(-1)(T))},
  // lets a spring run until it rests: one picture of it every 16 thousandths of a second
  run=(s,f,done)=>{const L=[{...s}];for(let i=1;i*D<5;i++){f(s,i*D);if(i%2===0){L.push({...s});if(done(s))break}}return L},
  play=(L,E,end)=>{const an=E.map(([e,f])=>e.animate(L.map(f),{duration:Math.max(16,(L.length-1)*16),fill:'forwards'})),stop=()=>{an[0].onfinish=null;an.forEach(x=>x.cancel())};an[0].onfinish=()=>{E.forEach(([e,f])=>Object.assign(e.style,f(end)));stop()};
   return{stop,now:()=>an[0].playState==='running'?L[Math.min(L.length-1,Math.round((an[0].currentTime||0)/16))]:end}},
  swing=s=>{s.vw+=(-s.w*34-s.vw*2.800)*D;s.w+=s.vw*D},free=s=>{s.vy+=(-s.y*165-s.vy*11.500)*D;s.y+=s.vy*D;swing(s)},still=s=>Math.abs(s.y)<.15&&Math.abs(s.vy)<2&&Math.abs(s.w)<.06&&Math.abs(s.vw)<.4,
  // takes the medal to side n, with a push, from the moment at
  spin=(push,at=0,old=n)=>{const s=twirl?{...twirl.now()}:{...T};twirl&&twirl.stop();let go=false;twirl=play(run(s,(q,t)=>{if(!go&&t>=at){go=true;q.va+=push}q.va+=(((go?n:old)-q.a)*58-q.va*7)*D;q.a+=q.va*D},q=>go&&Math.abs(n-q.a)<.003&&Math.abs(q.va)<.03),[[day,side(1)],[dusk,side(-1)]],T={a:n,va:0})},
  grab=()=>{if(pull){A={...pull.now()};pull.stop();pull=null}Object.assign(hang.style,hangAt(A))},letgo=()=>{A.vy=A.vw=0;const s={...A};pull=play(run(s,free,still),[[hang,hangAt]],A={...REST})},
  quiet=()=>{n++;T={a:n,va:0};A={...REST};put();light(n%2===1)},
  // a tap or a key: pulled down and let go for you
  tap=()=>{if(calm)return quiet();const t0=performance.now();if(t0<wait){if(!pull)letgo();return}grab();let held=true,at=0;const s={...A,vw:A.vw+(Math.random()<.5?-7:7)},L=run(s,(q,t)=>{if(!held)return free(q);q.vy+=((CLICK+16-q.y)*300-q.vy*26)*D;q.y+=q.vy*D;swing(q);if(!at&&q.y>=CLICK)at=t;if(q.y>CLICK+8)held=false},q=>!held&&still(q));
   pull=play(L,[[hang,hangAt]],A={...REST});n++;spin(2.400,at,n-1);wait=t0+at*1000+260;const on=night=n%2===1;setTimeout(()=>light(on),at*1000)};
 put();c.setAttribute('aria-pressed',n%2===1);
 c.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!calm&&!hold&&performance.now()>wait)spin(2.400)});
 c.addEventListener('pointerdown',e=>{if(e.button||hold&&hold.id!==e.pointerId)return;c.setPointerCapture(e.pointerId);if(!calm)grab();hold={id:e.pointerId,my:0,x:e.clientX,y:e.clientY,far:0,y0:Math.max(0,A.y),w0:A.w};armed=A.y<CLICK*.4});
 c.addEventListener('pointermove',e=>{if(!hold||e.pointerId!==hold.id)return;const dx=e.clientX-hold.x,my=hold.my=e.clientY-hold.y,dy=Math.max(0,hold.y0+my);hold.far=Math.max(hold.far,Math.hypot(dx,my));if(hold.far<5||calm)return;A.y=dy<46?dy:46+(1-Math.exp(-(dy-46)/60))*34;A.w=clamp(-11,hold.w0-dx*.32,11);Object.assign(hang.style,hangAt(A));if(A.y>=CLICK&&armed){armed=false;n++;spin(2.400);light(n%2===1)}if(A.y<CLICK*.4)armed=true});
 const leave=e=>{if(!hold||e.pointerId!==hold.id)return;const h=hold;hold=null;up=performance.now();if(e.type==='pointerup'&&(h.far<5||calm&&h.my>=CLICK))tap();else if(!calm)letgo()};
 for(const t of['pointerup','pointercancel','lostpointercapture'])c.addEventListener(t,leave);c.addEventListener('click',()=>{if(performance.now()-up>600)tap()})}
// the light goes with the click of the cord. For a moment a sheet lies over the page, dark for the night or golden for the morning, while all under it takes its new
// colours. There are two of them: a second pull soon after the first lets one go and brings the other, with no jump between
let dark=0,night=null;   // night: where it is going, while it changes
function light(on){night=on;const go=()=>{night=null;root.classList.toggle('nt',on);el('#cord').setAttribute('aria-pressed',on)};if(calm)return go();clearTimeout(dark);
 const fade=(v,a,b,duration,easing)=>{v.getAnimations().forEach(x=>x.cancel());v.animate([{opacity:a},{opacity:b}],{duration,easing,fill:'forwards'})},[come,leave]=on?[el('#dim'),el('#gold')]:[el('#gold'),el('#dim')],now=[come,leave].map(v=>+getComputedStyle(v).opacity);
 fade(come,now[0],.94,170,'ease-out');if(now[1])fade(leave,now[1],0,170,'ease-out');dark=setTimeout(()=>{go();fade(come,.94,0,560,'cubic-bezier(.4,0,.4,1)')},170)}
function wire(){pullcord();
 // the sardines: each has its own water, at its own place on the page. Nothing here follows the window or the scroll
 const[a,b]=els('.fish'),old=F.length?F.map(f=>[f.x/f.W,f.f]):[];
 const wh2=CATCH.wh,up=H+(S?46:80),low=H+(S?CATCH.wy-30:CATCH.h-190),bt=H+CATCH.h;
 F=[{e:a,k:1,box:S?[58,up,W-58,low]:[80,up,xl+CATCH.D*.56,low],x:S?W*.78:W*.1,y:H+CATCH.h*(S?.1:.5)},{e:b,k:.8,box:S?[W*.27,H+CATCH.wy+wh2+44,W*.73,bt-120]:[60,bt+16,W-60,bt+TIN.y-58],x:W*.7,y:S?bt-150:bt+50}];
 F.forEach((f,i)=>{f.W=W;f.vx=f.vy=f.a=0;f.f=old[i]?old[i][1]:i?-1:1;f.s=f.f<0?-1:1;if(old[i])f.x=clamp(f.box[0],old[i][0]*W,f.box[2]);f.y=clamp(f.box[1],f.y,f.box[3]);f.till=0;aim(f,0);put(f);f.e.addEventListener('click',()=>dart(f))});
 tins();if(!opened)lid.disconnect(),lid.observe(el('#shelf'))}
/* ---------- fishing ---------- */
let gen=0,busy=0;
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,tween=(ms,f)=>new Promise((ok,no)=>{const g=gen,t0=performance.now(),st=()=>{if(g!==gen)return no();const u=clamp(0,(performance.now()-t0)/ms,1);f(u);u<1?requestAnimationFrame(st):ok()};requestAnimationFrame(st)});
// where the loop of the hook is, from the line and from the top of the deep: at rest, and in front of a game's place in the tin
const rest=()=>({x:0,y:CATCH.ye+.56*CATCH.R,s:1}),spot=()=>{const a=TIN.at;return{x:TIN.x+a.x-xl,y:CATCH.h+TIN.y+a.y,s:a.k/CATCH.R}},mix=(a,b,u,v=u)=>({x:a.x+(b.x-a.x)*v,y:a.y+(b.y-a.y)*u,s:a.s+(b.s-a.s)*u});
function pose(q,tilt=0){const{ye,R}=CATCH,y=q.y-ye-.56*R*q.s;el('#go').style.transform=`translate(${q.x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${tilt.toFixed(2)}deg) scale(${q.s.toFixed(4)})`;el('#ext').style.transform=`translate(${q.x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${Math.atan2(-q.x,Math.max(1,y)).toFixed(4)}rad)`;look(q)}
// the sardine in the open tin keeps its eye on the hook
function look(q){const p=TIN,k=p.fk,a=Math.atan2(q.y-(CATCH.h+p.y+p.fish[1]-5*k),q.x-(p.x+p.fish[0]-xl-41*k)),u=el('.tiny .pu',els('.can')[cur]);u&&u.setAttribute('transform',`translate(${(-Math.cos(a)*3.400).toFixed(1)} ${(Math.sin(a)*3.200).toFixed(1)})`)}
// a hop of that sardine: a kick with the tail, up, and it settles again. It is added to its slow floating and begins and ends at rest, so nothing jumps, however often it is tapped
const HOP=1300,hill=(u,a,b)=>u<=a||u>=b?0:Math.sin(PI*Math.pow((u-a)/(b-a),.82))**2,
 hops=[u=>`translateY(${(3.600*hill(u,.4,1)-17*hill(u,0,.56)).toFixed(2)}px) rotate(${(6.500*hill(u,0,.46)-4*hill(u,.3,.84)+hill(u,.7,1)).toFixed(2)}deg)`,u=>`skewY(${(20*Math.sin(u*PI*7)*hill(u,0,.8)).toFixed(2)}deg)`].map(f=>Array.from({length:47},(_,i)=>({transform:f(i/46)})));
function hop(t){const e=t.firstChild.firstChild;if(e.getAnimations().some(a=>a.currentTime<HOP*.35))return;[e,el('.tl',t)].forEach((q,i)=>q.animate(hops[i],{duration:HOP,composite:'add'}))}
function puff(x,y,n,sp=40){for(let i=0;i<n;i++){const b=document.createElement('i'),q=5+Math.random()*9;b.style.cssText=`position:absolute;z-index:3;left:${x-sp/2+Math.random()*sp}px;top:${y-8+Math.random()*16}px;width:${q}px;height:${q}px;border-radius:50%;border:1.5px solid #f3fffb;background:#dff3ee55;pointer-events:none`;el('#sea').append(b);b.animate([{transform:'translateY(0)',opacity:1},{transform:`translateY(${-60-Math.random()*70}px)`,opacity:0}],{duration:900+Math.random()*700,easing:'ease-out'}).onfinish=()=>b.remove()}}
// the lid of the tin in front rolls up by itself when the tins come into the window
function front(){const c=els('.can')[cur];if(!opened||!c||c.classList.contains('open'))return;c.classList.add('open','go');setTimeout(()=>c.classList.remove('go'),1050);look(rest());const p=TIN;if(!calm)puff(p.x+p.w/2,H+CATCH.h+p.y+p.h*.4,10,p.w*.8)}
function unroll(){if(opened)return;opened=true;lid.disconnect();front()}
/* ---------- the row of tins ---------- */
// how far a tin is from the one in front. From three games on, the row goes round
const from=(i,c=cur)=>{const n=GAMES.length;if(n<3)return i-c;const d=((i-c)%n+n)%n;return d>n/2?d-n:d};
function put1(c,d){const p=TIN,a=Math.abs(d),q=Math.min(1,a),s=c.style;c.d=d;s.transform=`translateX(${N(Math.sign(d)*(q+Math.max(0,a-1)*.55)*p.step)}px) scale(${(1-(1-p.side)*q).toFixed(3)})`;s.opacity=a>1?Math.max(.004,1-(a-1)*1.600).toFixed(3):1;s.zIndex=a<.5?2:1;s.visibility=a>2.400?'hidden':'';const f=el('.far',c);if(f)f.style.opacity=(q*.2).toFixed(2)}
const fill=c=>{if(c&&!c.firstChild)c.innerHTML=can(els('.can').indexOf(c))};
// all of them in their places; by: how far a finger has pushed the row, in tins
function row(by=0){const n=GAMES.length;els('.can').forEach((c,i)=>{let d=from(i)+by;if(n>2){if(d>n/2)d-=n;if(d<-n/2)d+=n}if(Math.abs(d)<1.600)fill(c);put1(c,d);c.inert=i!==cur})}
let turn=0,walk=0;
// on to one tin, step by step, until it is there or something else is asked
function towards(i){clearTimeout(walk);const d=from(i);if(busy||!d)return;step(Math.sign(d),1);if(from(i))walk=setTimeout(()=>towards(i),170)}
function step(s,w){if(!w)clearTimeout(walk);const n=GAMES.length,C=els('.can'),to=n<3?clamp(0,cur+s,n-1):(cur+s+n)%n;if(busy||n<2)return;if(to===cur){row();return front()}
 clearTimeout(turn);C[cur].classList.remove('open','go');cur=to;
 C.forEach((c,i)=>{const b=from(i),a=c.d;c.inert=i!==cur;if(Math.abs(b)<1.600)fill(c);
  if(calm||Math.abs(a-b)<1.300)put1(c,b);
  // the one that goes round leaves on one side and comes in on the other
  else{put1(c,a-s);setTimeout(()=>{if(!c.isConnected||from(i)!==b)return;c.classList.add('still');put1(c,Math.abs(b)>1.600?b:b+s);void c.offsetWidth;c.classList.remove('still');put1(c,b)},230)}});
 told();turn=setTimeout(front,calm?0:380);spare(1500)}
// the tins that come next, one at a time. They wait beside the row, too faint to be seen but already drawn
let late=0;function spare(ms){clearTimeout(late);late=setTimeout(()=>{const c=els('.can').find((c,i)=>!c.firstChild&&Math.abs(from(i))<2.400);if(c){busy||fill(c);put1(c,c.d);spare(250)}},ms)}
function told(){const q=el('#nav');if(!q)return;const n=GAMES.length;els('i',q).forEach((e,i)=>e.classList.toggle('on',i===cur));const b=el('b',q);if(b)b.textContent=`${cur+1} / ${n}`;if(n<3)els('button',q).forEach(e=>e.disabled=(+e.dataset.s<0?cur===0:cur===n-1));el('p',q).textContent=`${GAMES[cur].name}, tin ${cur+1} of ${n}`}
// a tap on the game takes it; a tap beside the open tin, a push with the finger or the mouse, the arrows on the page or on the keyboard turn the row
function tins(){const s=el('#shelf'),p=TIN;clearTimeout(walk);row();told();if(p.many)spare(1800);if(opened){els('.can')[cur].classList.add('open')}look(rest());
 let x0=null,dx=0,t0=0,far=false;const end=()=>{x0=null;s.classList.remove('drag')};
 s.addEventListener('focusin',unroll);
 s.addEventListener('click',e=>{if(far){far=false;return}if(e.target.closest('.card'))return haul();const f=e.target.closest('.tiny');if(f){if(busy||calm)return;hop(f);puff(p.x+p.fish[0]-68*p.fk,H+CATCH.h+p.y+p.fish[1]+7*p.fk,4,14);return}if(!p.many)return;const x=e.clientX-s.getBoundingClientRect().left;if(x<p.x)step(-1);else if(x>p.x+p.w)step(1)});
 if(!p.many)return;
 s.addEventListener('pointerdown',e=>{if(busy||e.button||!e.isPrimary)return;x0=e.clientX;dx=0;far=false;t0=performance.now()});
 s.addEventListener('pointermove',e=>{if(x0===null||!e.isPrimary)return;if(!e.buttons)return end();dx=e.clientX-x0;if(!far){if(Math.abs(dx)<9)return;far=true;clearTimeout(walk);s.setPointerCapture(e.pointerId);s.classList.add('drag')}row(clamp(-1,GAMES.length<3&&(cur?dx<0:dx>0)?dx/p.step*.25:dx/p.step,1))});
 s.addEventListener('pointerup',e=>{if(x0===null||!e.isPrimary)return;end();if(!far)return;const v=Math.abs(dx)/(performance.now()-t0);if(Math.abs(dx)>p.w*.2||(v>.4&&Math.abs(dx)>24))step(dx<0?1:-1);else row()});
 s.addEventListener('pointercancel',e=>{if(x0===null||!e.isPrimary)return;end();far=false;row()});
 const keys=e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key],here=s.contains(document.activeElement);if(k){e.preventDefault();unroll();step(k);if(here)el('.card',els('.can')[cur]).focus({preventScroll:true})}};s.addEventListener('keydown',keys);
 const q=el('#nav');q.addEventListener('keydown',keys);els('button',q).forEach(b=>b.addEventListener('click',()=>{unroll();step(+b.dataset.s)}));
 els('i',q).forEach((e,i)=>e.addEventListener('click',()=>towards(i)))}
const lid=new IntersectionObserver(E=>{const e=E[E.length-1];if(e.intersectionRatio>.62||e.intersectionRect.height>innerHeight*.34)setTimeout(unroll,240)},{threshold:[.1,.2,.3,.4,.5,.63,.75,.9]});
// the line comes down, takes the game of the tin in front and pulls it up. If that is the one it already has, it puts it in its place first. The page goes up
// with it, until the visitor scrolls
async function haul(){if(busy)return;busy=1;unroll();const i=cur,again=i===on,K=els('.can'),c1=el('.card',K[i]),w=el('#words'),go=el('#go'),cargo=el('#cargo'),g=GAMES[i],R=CATCH.R;on=i;w.classList.add('away');
 const mark=()=>K.forEach((k,j)=>{const c=el('.card',k);if(c){c.classList.remove('in');c.classList.toggle('out',j===i);c.setAttribute('aria-label',label(j))}}),
  tell=()=>{w.innerHTML=say(g);CATCH.wh=w.offsetHeight;if(!S)CATCH.wy=CATCH.cy-CATCH.wh/2;w.style.top=N(CATCH.wy)+'px';links()},hold=()=>{cargo.innerHTML=piece(g,R)};
 let mine=true;const let0=e=>{if(e.type==='pointerdown'?e.target.closest('#gauge'):e.type!=='keydown'||/^(Arrow(Up|Down)|Page|Home|End)/.test(e.key))mine=false},ev=['wheel','touchmove','keydown','pointerdown'];ev.forEach(e=>addEventListener(e,let0,{passive:true}));
 try{if(calm){mark();tell();hold();w.classList.remove('away');scrollTo(0,goal())}
  else{const a=rest(),b=spot(),far=clamp(.3,(b.y-a.y)/1000,1.300),ty=el('.tiny',K[i]),bx=b.x+xl,by=H+b.y+b.s*R*1.500;
   // the game that hung there goes back to its own closed tin, and the hook comes down empty
   if(!again){cargo.style.transition='opacity .18s';cargo.style.opacity=0;await tween(180,()=>{});go.classList.add('bare');cargo.style.transition=''}
   await tween(520+420*far,u=>pose(mix(a,b,ease(u),1-Math.pow(1-u,2)),Math.sin(u*9)*(1-u)*6));
   if(again){c1.classList.remove('out');c1.classList.add('in');cargo.style.opacity=0;puff(bx,by,5)}
   hop(ty);await tween(again?620:160,()=>{});
   if(!again){hold();tell();go.classList.remove('bare')}cargo.style.opacity=1;mark();puff(bx,by,4);
   const s0=scrollY,s1=goal();let last=s0;
   await tween(860+480*far,u=>{const e=ease(u);pose(mix(b,a,e),-Math.sin(u*8)*(1-u)*4);if(mine&&Math.abs(scrollY-last)>2)mine=false;if(mine){scrollTo(0,s0+(s1-s0)*e);last=scrollY}if(u>.62)w.classList.remove('away')});pose(a)}
  el('h2',w).focus({preventScroll:true})}catch(e){}finally{ev.forEach(e=>removeEventListener(e,let0));go.classList.remove('bare');busy=0}}
const links=()=>els('#words .all').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();el('#bed').scrollIntoView({behavior:calm?'auto':'smooth',block:'end'});el('.can:not([inert]) .card').focus({preventScroll:true})}));

/* ---------- the sardines that swim ---------- */
let F=[],T=0,seen=false,again;
const aim=(f,t)=>{const[x0,y0,x1,y1]=f.box;for(let i=0;i<8;i++){f.tx=x0+Math.random()*(x1-x0);f.ty=y0+Math.random()*(y1-y0);if(Math.abs(f.tx-f.x)>Math.min(170,(x1-x0)*.3))break}f.till=t+5200+Math.random()*4000;f.v=(34+Math.random()*30)*f.k};
const put=f=>f.e.style.transform=`translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px) scaleX(${f.f.toFixed(3)}) rotate(${f.a.toFixed(3)}rad)`;
function dart(f){const s=f.x>(f.box[0]+f.box[2])/2?-1:1;puff(f.x,f.y,5);
 if(calm){f.x=s>0?f.box[2]-20:f.box[0]+20;f.f=f.s=s;put(f);return}
 f.tx=s>0?f.box[2]-Math.random()*60:f.box[0]+Math.random()*60;f.ty=f.box[1]+Math.random()*(f.box[3]-f.box[1]);f.v=430;f.fast=1;f.till=T+2600}
function swim(t){const dt=Math.min(.05,(t-T)/1000||0);T=t;
 for(const f of F){const dx=f.tx-f.x,dy=f.ty-f.y,d=Math.hypot(dx,dy)||1;if(d<34||t>f.till){f.fast=0;aim(f,t)}if(f.fast&&d<150){f.fast=0;f.v=60*f.k}
  const q=1-Math.exp(-dt*(f.fast?5:1.3));f.vx+=(dx/d*f.v-f.vx)*q;f.vy+=(dy/d*f.v*.6+Math.sin(t/900+f.k*9)*5-f.vy)*q;f.x=clamp(f.box[0]-10,f.x+f.vx*dt,f.box[2]+10);f.y=clamp(f.box[1]-10,f.y+f.vy*dt,f.box[3]+10);
  if(f.vx>6)f.s=1;else if(f.vx<-6)f.s=-1;f.f+=(f.s-f.f)*(1-Math.exp(-dt*7));f.a+=(Math.atan2(f.vy,Math.abs(f.vx)+30)*.7-f.a)*(1-Math.exp(-dt*4));put(f)}
 if(seen)requestAnimationFrame(swim)}
build();
if(!calm){const io=new IntersectionObserver(E=>{const on=E[E.length-1].isIntersecting;if(on&&!seen){seen=true;T=performance.now();requestAnimationFrame(swim)}seen=on},{rootMargin:'80px'}),watch=()=>{io.disconnect();const m=document.createElement('i');m.style.cssText=`position:absolute;left:0;width:1px;top:${H}px;height:${CATCH.h+BED.h}px;pointer-events:none`;el('#sea').append(m);io.observe(m)};watch();again=watch}
// the letters may come after the first cut: if they change the height of the words, cut again
document.fonts.ready.then(()=>{if(Math.abs(el('#words').offsetHeight-CATCH.wh)>3){build();again&&again()}});
let rt,lw=W,lh=innerHeight;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const near=matchMedia('(hover:hover)').matches?2:140;if(root.clientWidth!==lw||Math.abs(innerHeight-lh)>near){lw=root.clientWidth;lh=innerHeight;build();again&&again()}},120)});
}
