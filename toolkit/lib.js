/* Lulu's Little Pond - shared drawing library (1280x720 stage, ground line y=520, caption bar y=606..698) */
const svg=document.getElementById('s');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,u)=>a+(b-a)*u;
const prog=(t,a,b)=>clamp((t-a)/(b-a));
const eio=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
const eout=u=>1-Math.pow(1-u,3);
const back=u=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(u-1,3)+c1*Math.pow(u-1,2);};
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
const mix=(a,b,u)=>{const A=hex(a),B=hex(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*u)).join(',')+')';};
const blink=(t,off)=>((t+off)%3.4)<.13?.12:1;

function jump(lt,t0,dur,h){
  const u=(lt-t0)/dur;
  if(u<=0||u>=1.25) return null;
  if(u<1){const a=4*u*(1-u);return {y:-h*a,sx:1-.08*a,sy:1+.12*a};}
  const s=Math.sin(Math.PI*(u-1)/.25)*.14;return {y:0,sx:1+s,sy:1-s};
}
function jumps(lt,times,dur,h){
  for(const t0 of times){const j=jump(lt,t0,dur,h);if(j)return j;}
  return {y:0,sx:1,sy:1};
}
function place(x,y,inner,o={}){
  const s=o.s||1;
  return `<g transform="translate(${x},${y}) rotate(${o.rot||0}) scale(${s*(o.sx||1)*(o.flip?-1:1)},${s*(o.sy||1)})">${inner}</g>`;
}
function shadow(x,y,w,lift=0){
  const k=1-clamp(lift/260)*.5;
  return `<ellipse cx="${x}" cy="${y}" rx="${w*k}" ry="${w*.2*k}" fill="#1c4d1c" opacity="${.22*k}"/>`;
}

/* ---------- characters (origin at feet) ---------- */
// duck({wing,eye,asleep,body,belly,wingCol,tail,quack}): Lulu by default. tail = tail wiggle in degrees,
// quack = 0..1 opens the beak (episode 154). body/belly/wingCol = optional colours
// (episode 87 draws a white Mummy Duck with body '#FFFFFF', belly '#F1F4F8', wingCol '#DDE3EC').
function duck(o={}){
  const wing=o.wing||0, e=o.eye==null?1:o.eye, B=o.body||'#FFD23F', BL=o.belly||'#FFE785', W=o.wingCol||'#F5B301';
  const eye=o.asleep
    ?`<path d="M47,-119 Q56,-110 65,-119" stroke="#3a2a1a" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(56,-120) scale(1,${e})"><circle r="8.5" fill="#2b1d12"/><circle cx="2.8" cy="-3" r="3" fill="#fff"/></g>`;
  return `
  <ellipse cx="-16" cy="-5" rx="17" ry="8" fill="#FF8C1A"/><ellipse cx="18" cy="-5" rx="17" ry="8" fill="#FF8C1A"/>
  <g transform="rotate(${o.tail||0} -50 -70)"><path d="M-48,-82 Q-98,-108 -74,-50 Z" fill="${B}"/></g>
  <ellipse cx="0" cy="-56" rx="62" ry="50" fill="${B}"/>
  <ellipse cx="8" cy="-40" rx="40" ry="28" fill="${BL}" opacity=".75"/>
  <path d="M34,-150 Q28,-174 45,-160 Q52,-178 56,-152 Z" fill="${B}"/>
  <circle cx="42" cy="-114" r="40" fill="${B}"/>
  <g transform="rotate(${wing} 14 -66)"><ellipse cx="-10" cy="-56" rx="30" ry="21" fill="${W}"/></g>
  ${o.quack>0
    ?`<ellipse cx="84" cy="-104" rx="17" ry="${(3+8*o.quack).toFixed(1)}" fill="#8A2E1A"/><ellipse cx="88" cy="${(-107-5*o.quack).toFixed(1)}" rx="21" ry="7" fill="#FF8C1A"/><ellipse cx="85" cy="${(-100+5*o.quack).toFixed(1)}" rx="18" ry="6" fill="#F07D0E"/>`
    :`<ellipse cx="88" cy="-104" rx="21" ry="10" fill="#FF8C1A"/>
  <path d="M70,-104 Q88,-98 107,-104" stroke="#D96B00" stroke-width="2.5" fill="none" stroke-linecap="round"/>`}
  <circle cx="38" cy="-95" r="9" fill="#FF9AA2" opacity=".75"/>
  ${eye}`;
}
function frog(o={}){
  const e=o.eye==null?1:o.eye;
  const eye=x=>`<g transform="translate(${x},-85) scale(1,${e})"><circle r="7.5" fill="#1f2d1f"/><circle cx="2" cy="-2.5" r="2.6" fill="#fff"/></g>`;
  return `
  <ellipse cx="-48" cy="-10" rx="26" ry="13" fill="#3FA34D"/><ellipse cx="48" cy="-10" rx="26" ry="13" fill="#3FA34D"/>
  <ellipse cx="0" cy="-44" rx="60" ry="44" fill="#5CC85C"/>
  <ellipse cx="0" cy="-25" rx="36" ry="21" fill="#C9F2A6"/>
  <circle cx="-28" cy="-86" r="21" fill="#5CC85C"/><circle cx="28" cy="-86" r="21" fill="#5CC85C"/>
  <circle cx="-28" cy="-86" r="14" fill="#fff"/><circle cx="28" cy="-86" r="14" fill="#fff"/>
  ${eye(-30)}${eye(26)}
  <path d="M-24,-64 Q0,-45 24,-64" stroke="#1f5d2a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <circle cx="-42" cy="-58" r="8" fill="#FF9AA2" opacity=".7"/><circle cx="42" cy="-58" r="8" fill="#FF9AA2" opacity=".7"/>`;
}
function bunny(o={}){
  const e=o.eye==null?1:o.eye, ear=o.ear||0, turn=o.turn||0;   // turn (episode 92): both ears lean left (<0) or right (>0), degrees
  const eye=x=>`<g transform="translate(${x},-118) scale(1,${e})"><circle r="6.5" fill="#3a2a3a"/><circle cx="2" cy="-2.2" r="2.3" fill="#fff"/></g>`;
  const earG=(x,r)=>`<g transform="rotate(${r} ${x} -140)"><ellipse cx="${x}" cy="-184" rx="15" ry="46" fill="#fff"/><ellipse cx="${x}" cy="-182" rx="7" ry="32" fill="#FFB3C7"/></g>`;
  return `
  <circle cx="46" cy="-30" r="15" fill="#fff"/>
  <ellipse cx="-22" cy="-5" rx="21" ry="9" fill="#E9DDF5"/><ellipse cx="22" cy="-5" rx="21" ry="9" fill="#E9DDF5"/>
  ${earG(-17,-8-ear+turn)}${earG(17,8+ear+turn)}
  <ellipse cx="0" cy="-48" rx="46" ry="48" fill="#fff"/>
  <ellipse cx="0" cy="-38" rx="26" ry="27" fill="#FFE3EC"/>
  <circle cx="0" cy="-112" r="40" fill="#fff"/>
  ${eye(-15)}${eye(15)}
  <ellipse cx="0" cy="-104" rx="6" ry="4.5" fill="#FF7FA5"/>
  <path d="M0,-100 Q-6,-92 -12,-97 M0,-100 Q6,-92 12,-97" stroke="#8a6a8a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="-27" cy="-102" r="8" fill="#FF9AA2" opacity=".7"/><circle cx="27" cy="-102" r="8" fill="#FF9AA2" opacity=".7"/>`;
}
function bee(o={}){
  const f=o.flap||0;
  const wing=(x,r)=>`<g transform="translate(${x},-26) rotate(${r})"><ellipse cx="0" cy="-22" rx="17" ry="27" fill="#fff" opacity=".9" stroke="#BFE3F5" stroke-width="2"/></g>`;
  return `
  ${wing(2,-22+f*26)}${wing(18,22-f*26)}
  <path d="M43,-4 L64,-2 L44,10 Z" fill="#3a2a1a"/>
  <ellipse rx="46" ry="34" fill="#FFC928"/>
  <g clip-path="url(#beeclip)"><rect x="-6" y="-40" width="14" height="80" fill="#3a2a1a"/><rect x="21" y="-40" width="13" height="80" fill="#3a2a1a"/></g>
  <path d="M-30,-26 Q-36,-50 -48,-50 M-18,-31 Q-18,-54 -30,-58" stroke="#3a2a1a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <circle cx="-48" cy="-50" r="4.5" fill="#3a2a1a"/><circle cx="-30" cy="-58" r="4.5" fill="#3a2a1a"/>
  <circle cx="-26" cy="-6" r="6.5" fill="#2b1d12"/><circle cx="-24" cy="-8.5" r="2.3" fill="#fff"/>
  <path d="M-38,8 Q-30,17 -21,9" stroke="#3a2a1a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <circle cx="-13" cy="8" r="7" fill="#FF9AA2" opacity=".8"/>${o.pollen?`<circle cx="-6" cy="36" r="${10*o.pollen}" fill="#FF8F00"/><circle cx="20" cy="34" r="${10*o.pollen}" fill="#FF8F00"/>`:''}`;
}
function butterfly(x,y,f){
  const w=.25+.75*f;
  return `<g transform="translate(${x},${y}) rotate(-15)"><g transform="scale(${w},1)">
  <ellipse cx="-14" cy="-8" rx="14" ry="12" fill="#FF7FB0"/><ellipse cx="14" cy="-8" rx="14" ry="12" fill="#FF7FB0"/>
  <ellipse cx="-10" cy="10" rx="10" ry="9" fill="#FFB347"/><ellipse cx="10" cy="10" rx="10" ry="9" fill="#FFB347"/></g>
  <ellipse rx="3" ry="14" fill="#5a3b2a"/></g>`;
}
function heart(x,y,s,c,o){
  return `<path transform="translate(${x},${y}) scale(${s*2.2})" d="M0,7 C-14,-5 -7,-17 0,-8 C7,-17 14,-5 0,7Z" fill="${c}" opacity="${o}"/>`;
}
function flower(x,y,h,col,t,i,s=1,center='#FFB703'){
  let p='';
  for(let k=0;k<6;k++){const a=k*Math.PI/3;p+=`<circle cx="${Math.cos(a)*22}" cy="${-h+Math.sin(a)*22}" r="17" fill="${col}"/>`;}
  return `<g transform="translate(${x},${y}) scale(${s}) rotate(${Math.sin(t*1.4+i*1.9)*3.5})">
  <path d="M0,0 Q10,${-h/2} 0,${-h}" stroke="#2F9E44" stroke-width="8" fill="none" stroke-linecap="round"/>
  <ellipse cx="18" cy="${-h*.38}" rx="18" ry="8" fill="#2F9E44" transform="rotate(-25 18 ${-h*.38})"/>
  ${p}<circle cx="0" cy="${-h}" r="15" fill="${center}"/></g>`;
}
function carrot(x,y,s){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="-12" cy="-78" rx="8" ry="20" fill="#3FA34D" transform="rotate(-25 -12 -78)"/>
  <ellipse cx="0" cy="-84" rx="8" ry="22" fill="#4CB85A"/>
  <ellipse cx="12" cy="-78" rx="8" ry="20" fill="#3FA34D" transform="rotate(25 12 -78)"/>
  <path d="M-18,-62 Q0,-74 18,-62 L5,-6 Q0,2 -5,-6 Z" fill="#FF8C1A"/>
  <path d="M-8,-46 L4,-46 M-4,-30 L6,-30" stroke="#D96B00" stroke-width="3" stroke-linecap="round"/></g>`;
}

// bird({eye,wing,col,dark,belly}): small round bird facing right (blue unless colours are given)
function bird(o={}){
  const e=o.eye==null?1:o.eye, wing=o.wing||0, c=o.col||'#2979E8', d=o.dark||'#1B5FC4', b=o.belly||'#CFE6FF';
  return `
  <rect x="-19" y="-30" width="7" height="27" rx="3" fill="#FF8C1A"/><rect x="11" y="-30" width="7" height="27" rx="3" fill="#FF8C1A"/>
  <ellipse cx="-11" cy="-4" rx="15" ry="6.5" fill="#FF8C1A"/><ellipse cx="19" cy="-4" rx="15" ry="6.5" fill="#FF8C1A"/>
  <path d="M-44,-94 Q-106,-114 -98,-62 Q-74,-52 -48,-56 Z" fill="${d}"/>
  <ellipse cx="0" cy="-72" rx="58" ry="50" fill="${c}"/>
  <ellipse cx="10" cy="-56" rx="36" ry="27" fill="${b}"/>
  <path d="M26,-158 Q20,-184 37,-170 Q44,-188 48,-160 Z" fill="${c}"/>
  <circle cx="34" cy="-126" r="38" fill="${c}"/>
  <g transform="rotate(${wing} 12 -80)"><ellipse cx="-14" cy="-72" rx="30" ry="20" fill="${d}"/></g>
  <path d="M68,-133 Q100,-124 100,-120 Q100,-116 68,-107 Z" fill="#FF9F1C"/>
  <circle cx="34" cy="-106" r="8.5" fill="#FFA3B1" opacity=".95"/>
  <g transform="translate(50,-132) scale(1,${e})"><circle r="8" fill="#14213d"/><circle cx="2.6" cy="-2.8" r="2.8" fill="#fff"/></g>`;
}
// apple(x,y,s): red apple standing on the ground (about 150 tall with its stalk)
function apple(x,y,s){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M2,-108 Q4,-134 18,-146" stroke="#7A4B21" stroke-width="8" fill="none" stroke-linecap="round"/>
  <ellipse cx="38" cy="-134" rx="24" ry="11" fill="#3FA34D" transform="rotate(-22 38 -134)"/>
  <ellipse cx="-25" cy="-62" rx="50" ry="58" fill="#E63946"/><ellipse cx="25" cy="-62" rx="50" ry="58" fill="#E63946"/>
  <ellipse cx="-42" cy="-84" rx="10" ry="19" fill="#fff" opacity=".35" transform="rotate(22 -42 -84)"/></g>`;
}

/* ---------- background ---------- */
const STARS=[];(function(){let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<46;i++)STARS.push([r()*1280,r()*350+12,1.6+r()*2.8,r()*6.28]);})();
function sun(t,x,y){
  let r='';for(let i=0;i<12;i++)r+=`<line x1="0" y1="-70" x2="0" y2="-88" stroke="#FFC400" stroke-width="9" stroke-linecap="round" transform="rotate(${i*30+t*12})"/>`;
  return `<g transform="translate(${x},${y})">${r}<circle r="58" fill="#FFD93B"/>
  <circle cx="-20" cy="-8" r="6" fill="#7a4b00"/><circle cx="20" cy="-8" r="6" fill="#7a4b00"/>
  <path d="M-20,14 Q0,34 20,14" stroke="#7a4b00" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="-36" cy="12" r="9" fill="#FF9A6B" opacity=".7"/><circle cx="36" cy="12" r="9" fill="#FF9A6B" opacity=".7"/></g>`;
}
function moon(x,y){
  return `<g transform="translate(${x},${y})"><circle r="84" fill="#FFF3B8" opacity=".14"/><circle r="54" fill="#FFF3B8"/>
  <circle cx="-22" cy="-24" r="9" fill="#F0DD8E"/><circle cx="26" cy="-30" r="6" fill="#F0DD8E"/><circle cx="30" cy="26" r="8" fill="#F0DD8E"/>
  <path d="M-24,-2 Q-16,6 -8,-2 M8,-2 Q16,6 24,-2" stroke="#8a7430" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M-10,16 Q0,24 10,16" stroke="#8a7430" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
}
// cloud(x,y,s,opacity,col): col = optional fill colour (default white; episode 43 uses greys for a cloudy sky)
function cloud(x,y,s,o,col='#fff'){
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}" fill="${col}"><ellipse cx="0" cy="10" rx="70" ry="24"/><circle cx="-30" cy="-2" r="26"/><circle cx="6" cy="-16" r="34"/><circle cx="40" cy="0" r="24"/></g>`;
}
// bg(t, night 0..1, extra drawn behind the hills, {noSun, noFlowers, noClouds, noMoon})
function bg(t,n,behind='',o={}){
  let s=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix('#5EC2FF','#14153F',n)}"/><stop offset="1" stop-color="${mix('#DDF5FF','#4A4FA3',n)}"/></linearGradient><clipPath id="beeclip"><ellipse rx="46" ry="34"/></clipPath></defs>`;
  s+=`<rect width="1280" height="720" fill="url(#sky)"/>`;
  if(n>0) STARS.forEach((p,i)=>{s+=`<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="#FFF8D6" opacity="${n*(.55+.45*Math.sin(t*3+p[3]))}"/>`;});
  if(!o.noSun)s+=sun(t,1150,100+n*560);
  if(n>0&&!o.noMoon) s+=moon(1150,660-n*560);
  const co=1-n*.75;
  if(!o.noClouds)s+=cloud(((200+t*14)%1500)-110,120,1.1,co)+cloud(((760+t*9)%1500)-110,74,.8,co)+cloud(((1180+t*11)%1500)-110,200,.9,co);
  s+=behind;
  s+=`<path d="M0,440 Q300,330 640,410 T1280,400 L1280,720 L0,720Z" fill="${mix('#9ADB6F','#3E6B5A',n)}"/>`;
  s+=`<path d="M0,500 Q380,440 760,490 T1280,470 L1280,720 L0,720Z" fill="${mix('#6CC24A','#2F5A4C',n)}"/>`;
  if(!o.noFlowers)s+=flower(70,590,90,'#FF7FB0',t,0,.55)+flower(150,570,90,'#FFFFFF',t,1,.45)+flower(1215,585,90,'#FFD23F',t,2,.55,'#FF8C1A')+flower(1160,600,90,'#B58CFF',t,3,.42);
  return s;
}

/* ---------- text ---------- */
// caption(txt,lt,t0,plain): plain = the text without markup (pass it when txt contains <tspan> colours, so the bar fits)
function caption(txt,lt,t0,plain){
  const u=prog(lt,t0,t0+.4);if(u<=0)return '';
  const s=lerp(.7,1,back(u)), w=(plain||txt).length*30+120;
  return `<g transform="translate(640,652) scale(${s})" opacity="${Math.min(1,u*2.5)}"><rect x="${-w/2}" y="-46" width="${w}" height="92" rx="46" fill="#fff" stroke="#FFD23F" stroke-width="6"/><text y="18" text-anchor="middle" font-size="50" fill="#2D2A6E">${txt}</text></g>`;
}
function pop(txt,x,y,size,fill,lt,t0,rot=0,stroke='#fff'){
  const u=prog(lt,t0,t0+.4);if(u<=0)return '';
  const s=back(u)*(1+.03*Math.sin((lt-t0)*5));
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><text text-anchor="middle" font-size="${size}" fill="${fill}" stroke="${stroke}" stroke-width="${size*.17}" stroke-linejoin="round" paint-order="stroke">${txt}</text></g>`;
}


/* ---------- static text + small helpers ---------- */
const CLIP='<clipPath id="beeclip"><ellipse rx="46" ry="34"/></clipPath>';
const skyGrad=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
// label(): text with a thick outline that does not animate (use pop() for animated words)
function label(txt,x,y,size,fill,rot=0,stroke='#fff',sw=.17){
  return `<g transform="translate(${x},${y}) rotate(${rot})"><text text-anchor="middle" font-size="${size}" fill="${fill}" stroke="${stroke}" stroke-width="${size*sw}" stroke-linejoin="round" paint-order="stroke">${txt}</text></g>`;
}
const LULU='<tspan fill="#FF5D8F">L</tspan><tspan fill="#FF9F1C">u</tspan><tspan fill="#19B8A6">l</tspan><tspan fill="#7B5CFF">u</tspan>';
// sceneAt(): which scene is on screen at time t, and the time since that scene started
function sceneAt(t,SC){let i=0;while(i<SC.length-2&&t>=SC[i+1])i++;return [i,t-SC[i]];}
// fades(): cream flash between scenes, fade-in at the start, fade to night blue at the end
function fades(t,SC,DUR){
  let f=0,fc='#FFF8E7';
  for(let k=1;k<SC.length-1;k++)f=Math.max(f,1-Math.abs(t-SC[k])/.3);
  f=Math.max(f,1-t/.5);
  if(t>DUR-.8){f=(t-(DUR-.8))/.8;fc='#14153F';}
  return f>0?`<rect width="1280" height="720" fill="${fc}" opacity="${clamp(f)}"/>`:'';
}
const nightTint=n=>n>0?`<rect width="1280" height="720" fill="#14153F" opacity="${n*.28}"/>`:'';

/* ---------- snail and bush (episode 5) ---------- */
// snail({eye, look, noHead}): garden snail facing right, origin at its feet (about 170 tall with eye stalks).
// look = small wiggle of the eye stalks (-1..1); noHead = only the shell (for peeking over a bush)
const SNAIL_SPIRAL=(function(){let d='';const N=60,T=4.2*Math.PI;for(let k=0;k<=N;k++){const a=T*k/N, r=4+50*k/N;d+=(k?'L':'M')+(-15+Math.cos(-a-1.2)*r).toFixed(1)+','+(-80+Math.sin(-a-1.2)*r).toFixed(1)+' ';}return d;})();
function snail(o={}){
  const e=o.eye==null?1:o.eye, lk=o.look||0;
  let shell=`<circle cx="-15" cy="-80" r="72" fill="#F4A261"/><circle cx="-26" cy="-92" r="52" fill="#F7B983" opacity=".55"/>
  <path d="${SNAIL_SPIRAL}" stroke="#C8693A" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(o.noHead)return shell;
  if(o.noShell)shell='';
  const stalk=(bx,tx,ty)=>`<path d="M${bx},-92 Q${(bx+tx)/2},-120 ${tx},${ty}" stroke="#EBCB9C" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="11" fill="#EBCB9C"/>
  <g transform="translate(${tx+2},${ty}) scale(1,${e})"><circle r="7" fill="#2b1d12"/><circle cx="2.3" cy="-2.4" r="2.4" fill="#fff"/></g>`;
  return `
  <path d="M-120,0 Q-128,-14 -104,-20 L80,-26 L132,-22 Q150,-10 138,0 Z" fill="#D4AE7C"/>
  ${stalk(94,84+lk*6,-160)}${stalk(114,128+lk*6,-156)}
  <ellipse cx="108" cy="-62" rx="34" ry="44" fill="#EBCB9C"/>
  <path d="M124,-74 Q138,-80 146,-70" stroke="#EBCB9C" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M110,-52 Q121,-42 132,-54" stroke="#7A5230" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="98" cy="-50" r="7" fill="#FF9AA2" opacity=".8"/>
  ${shell}`;
}
// snailPeek(u,o): the snail coming out of (or going back into) its shell. u = 0 hidden inside the
// shell, 1 all the way out (same as snail(o)). Same size and origin as snail(); o as snail() (plus noShell).
// Uses the clip id 'snailpeek', so draw only one per frame. (episode 72)
function snailPeek(u,o={}){
  u=clamp(u);const dx=-130*(1-u), dy=30*(1-u), cx=lerp(-90,-130,u);
  return `<defs><clipPath id="snailpeek"><rect x="${cx}" y="-300" width="500" height="302"/></clipPath></defs><g clip-path="url(#snailpeek)"><g transform="translate(${dx},${dy})">${snail({...o,noShell:true})}</g></g>${snail({noHead:true})}`;
}
// bush(x,y,s): round green bush standing on the ground, about 320 wide and 150 tall
function bush(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <circle cx="-110" cy="-50" r="52" fill="#3E9E3E"/><circle cx="110" cy="-50" r="52" fill="#3E9E3E"/>
  <circle cx="-55" cy="-78" r="64" fill="#47AD47"/><circle cx="55" cy="-78" r="64" fill="#47AD47"/>
  <circle cx="0" cy="-80" r="70" fill="#52BA52"/>
  <rect x="-150" y="-50" width="300" height="50" rx="20" fill="#3E9E3E"/>
  <circle cx="-60" cy="-96" r="14" fill="#6FCF6F" opacity=".7"/><circle cx="40" cy="-118" r="12" fill="#6FCF6F" opacity=".7"/></g>`;
}
// sparkle(x,y,s,opacity): small four-point twinkle
function sparkle(x,y,s,o=1){
  return `<path transform="translate(${x},${y}) scale(${s})" d="M0,-14 Q2,-2 14,0 Q2,2 0,14 Q-2,2 -14,0 Q-2,-2 0,-14Z" fill="#FFFFFF" opacity="${o}"/>`;
}

/* ---------- kitten, ball and pond (episode 6) ---------- */
// kitten({eye, tail, asleep, tilt}): little orange kitten facing the viewer, origin at its feet (about 200 tall).
// tail = sway of the tail (-1..1), tilt = head tilt in degrees, asleep = closed eyes
function kitten(o={}){
  const e=o.eye==null?1:o.eye, tl=o.tail||0, tilt=o.tilt||0;
  const C='#FFA552', D='#E9822F', L='#FFE2C2';
  const eye=x=>o.asleep
    ?`<path d="M${x-8},-122 Q${x},-114 ${x+8},-122" stroke="#3a2a1a" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(${x},-122) scale(1,${e})"><circle r="7.5" fill="#2b1d12"/><circle cx="2.4" cy="-2.6" r="2.6" fill="#fff"/></g>`;
  return `
  <g transform="rotate(${tl*14} 34 -26)"><path d="M34,-26 Q84,-34 80,-84 Q78,-112 96,-120" stroke="${C}" stroke-width="16" fill="none" stroke-linecap="round"/>
  <circle cx="96" cy="-120" r="9" fill="${D}"/></g>
  <ellipse cx="-22" cy="-6" rx="20" ry="10" fill="${C}"/><ellipse cx="22" cy="-6" rx="20" ry="10" fill="${C}"/>
  <ellipse cx="0" cy="-46" rx="46" ry="44" fill="${C}"/>
  <ellipse cx="0" cy="-36" rx="27" ry="27" fill="${L}"/>
  <g transform="rotate(${tilt} 0 -80)">
  <path d="M-46,-136 L-40,-190 L-6,-156 Z" fill="${C}"/><path d="M46,-136 L40,-190 L6,-156 Z" fill="${C}"/>
  <path d="M-38,-148 L-36,-176 L-17,-157 Z" fill="#FFB3C7"/><path d="M38,-148 L36,-176 L17,-157 Z" fill="#FFB3C7"/>
  <ellipse cx="0" cy="-116" rx="50" ry="44" fill="${C}"/>
  <path d="M-10,-158 L-7,-142 M0,-160 L0,-143 M10,-158 L7,-142" stroke="${D}" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="0" cy="-100" rx="24" ry="16" fill="${L}"/>
  ${eye(-19)}${eye(19)}
  <path d="M-6,-108 L6,-108 L0,-101 Z" fill="#FF7FA5"/>
  <path d="M0,-101 Q-5,-94 -10,-97 M0,-101 Q5,-94 10,-97" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M-28,-104 L-52,-108 M-28,-98 L-52,-94 M28,-104 L52,-108 M28,-98 L52,-94" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>
  <circle cx="-31" cy="-106" r="8" fill="#FF9AA2" opacity=".75"/><circle cx="31" cy="-106" r="8" fill="#FF9AA2" opacity=".75"/>
  </g>`;
}
// ball(x,y,r,rot): red ball with a yellow stripe resting on the ground at (x,y); rot = rolling angle in degrees
function ball(x,y,r=34,rot=0){
  return `<g transform="translate(${x},${y-r}) rotate(${rot})">
  <circle r="${r}" fill="#E63946"/>
  <path d="M${-r*.97},${-r*.22} Q0,${r*.32} ${r*.97},${-r*.22}" stroke="#FFD23F" stroke-width="${r*.3}" fill="none"/>
  <circle cx="${-r*.36}" cy="${-r*.42}" r="${r*.2}" fill="#fff" opacity=".55"/></g>`;
}
// pond(x,y,w): flat blue pond centred at (x,y), w = half width
function pond(x,y,w=230){
  return `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w*.165}" fill="#4DB8F0"/><ellipse cx="${x}" cy="${y-3}" rx="${w*.89}" ry="${w*.126}" fill="#7DD3FA"/>`;
}
// lilyPad(x,y): green lily pad lying on the water
function lilyPad(x,y){
  return `<ellipse cx="${x}" cy="${y+3}" rx="90" ry="17" fill="#3FA34D"/><ellipse cx="${x}" cy="${y}" rx="90" ry="15" fill="#58C063"/>
  <path d="M${x},${y} L${x+70},${y-6} L${x+80},${y+6} Z" fill="#7DD3FA"/>`;
}

/* ---------- sing-along (nursery rhymes, see toolkit/rhymes.js) ---------- */
// rhymeTimes(RHYMES.twinkle, start, repeat, gapBeats, bpm) -> lines [{t0,t1,verse,index,words:[{txt,t0,t1}]}]
// Uses exactly the same timing as audio.py, so the lit-up words follow the music.
function rhymeTimes(r,start,repeat=1,gap=4,bpm){
  const spb=60/(bpm||r.bpm);let t=start;const out=[];
  for(let k=0;k<repeat;k++){
    r.lines.forEach((line,li)=>{const L={t0:t,words:[],verse:k,index:li};
      line.forEach(([txt,note,b])=>{L.words.push({txt,t0:t,t1:t+b*spb});t+=b*spb;});
      L.t1=t;out.push(L);});
    if(k<repeat-1)t+=gap*spb;
  }
  return out;
}
const rhymeEnd=lines=>lines[lines.length-1].t1;
// index of the line being sung at time t (-1 before the first one)
function currentLine(lines,t){let i=-1;lines.forEach((L,k)=>{if(t>=L.t0-.15)i=k;});return i;}
// 1 right when a syllable starts, fading to 0: use it to make things bounce with the music
function beatPulse(lines,t){let last=-1e9;for(const L of lines)for(const w of L.words)if(w.t0<=t)last=w.t0;return Math.exp(-(t-last)*6);}
// karaoke(lines,t): the current line in the caption bar, sung syllables turn colour
function karaoke(lines,t,col='#FF5D8F'){
  let L=null;for(const l of lines)if(t>=l.t0-.6)L=l;
  if(!L||t>L.t1+1.2)return '';
  let spans='',plain='';
  L.words.forEach((w,k)=>{const join=w.txt.endsWith('-'), txt=join?w.txt.slice(0,-1):w.txt, sp=(join||k===L.words.length-1)?'':' ';
    spans+=`<tspan fill="${t>=w.t0?col:'#2D2A6E'}">${txt}${sp}</tspan>`;plain+=txt+sp;});
  const u=prog(t,L.t0-.6,L.t0-.3), s=lerp(.85,1,back(u)), w=plain.length*30+120;
  return `<g transform="translate(640,652) scale(${s})" opacity="${u}"><rect x="${-w/2}" y="-46" width="${w}" height="92" rx="46" fill="#fff" stroke="#FFD23F" stroke-width="6"/><text y="18" text-anchor="middle" font-size="50" xml:space="preserve">${spans}</text></g>`;
}
// bigStar(x,y,r,colour,rot,face,eye): rounded five-point star, optionally with a sleepy smile
function bigStar(x,y,r,col='#FFD93B',rot=0,face=false,e=1){
  let d='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.5:r;d+=(k?'L':'M')+(Math.cos(a)*rr).toFixed(1)+','+(Math.sin(a)*rr).toFixed(1);}
  const f=face?`<g transform="translate(${-r*.19},${r*.04}) scale(1,${e})"><circle r="${r*.075}" fill="#7a4b00"/></g><g transform="translate(${r*.19},${r*.04}) scale(1,${e})"><circle r="${r*.075}" fill="#7a4b00"/></g>
    <path d="M${-r*.15},${r*.2} Q0,${r*.34} ${r*.15},${r*.2}" stroke="#7a4b00" stroke-width="${r*.055}" fill="none" stroke-linecap="round"/>
    <circle cx="${-r*.34}" cy="${r*.2}" r="${r*.085}" fill="#FF9A6B" opacity=".6"/><circle cx="${r*.34}" cy="${r*.2}" r="${r*.085}" fill="#FF9A6B" opacity=".6"/>`:'';
  return `<g transform="translate(${x},${y}) rotate(${rot})"><path d="${d}Z" fill="${col}" stroke="${col}" stroke-width="${r*.16}" stroke-linejoin="round"/>${f}</g>`;
}

/* ---------- ladybird (episode 8) ---------- */
// ladybird({eye, wiggle}): small red ladybird seen from the side, facing right, origin at its feet
// (about 130 wide and 90 tall, 110 with antennae). wiggle = antenna sway (-1..1)
// fly = 0..1 (episode 96): when given, two thin see-through wings flutter up behind the shell (use .5+.5*Math.sin(t*k));
// asleep = closed eye
function ladybird(o={}){
  const e=o.asleep?.12:(o.eye==null?1:o.eye), w=o.wiggle||0, D='#2b2b3a';
  const leg=x=>`<path d="M${x},-16 L${x+6},-1" stroke="${D}" stroke-width="6" stroke-linecap="round"/>`;
  const wg=o.fly==null?'':[-14,10].map((x,k)=>`<ellipse cx="${x}" cy="-118" rx="22" ry="54" fill="#E8F4FF" opacity=".75" transform="rotate(${(-38+k*22-o.fly*26).toFixed(1)} ${x} -78)"/>`).join('');
  return `${wg}
  ${leg(-34)}${leg(-6)}${leg(22)}
  <path d="M58,-56 Q${64+w*4},-82 ${78+w*6},-88" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${78+w*6}" cy="${-88}" r="5" fill="${D}"/>
  <path d="M66,-52 Q${78+w*4},-72 ${92+w*6},-74" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${92+w*6}" cy="-74" r="5" fill="${D}"/>
  <circle cx="58" cy="-34" r="27" fill="${D}"/>
  <ellipse cx="0" cy="-44" rx="64" ry="46" fill="#E63946"/>
  <circle cx="-34" cy="-56" r="10" fill="${D}"/><circle cx="-4" cy="-72" r="9" fill="${D}"/><circle cx="24" cy="-50" r="10" fill="${D}"/>
  <circle cx="-30" cy="-26" r="8" fill="${D}"/><circle cx="2" cy="-30" r="8" fill="${D}"/>
  <ellipse cx="-24" cy="-74" rx="16" ry="7" fill="#fff" opacity=".35" transform="rotate(-20 -24 -74)"/>
  <circle cx="69" cy="-40" r="9" fill="#fff"/>
  <g transform="translate(71,-40) scale(1,${e})"><circle r="5" fill="#14141f"/><circle cx="1.8" cy="-1.8" r="1.8" fill="#fff"/></g>
  <circle cx="76" cy="-24" r="5.5" fill="#FF9AA2" opacity=".9"/>
  <path d="M64,-22 Q72,-15 80,-21" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
}

/* ---------- tadpole and bubbles (episode 9) ---------- */
// tadpole({eye, wig, legs, tail}): little tadpole facing right, origin at the centre of its body
// (about 150 wide, 70 tall). wig = tail wiggle (-1..1), legs = 0..1 shows two back legs, tail = 0..1 tail length
function tadpole(o={}){
  const e=o.eye==null?1:o.eye, w=o.wig||0, lg=o.legs||0, tl=o.tail==null?1:o.tail;
  const C='#5E8C3A', L='#A9CF7A';
  const tail=tl>0?`<g transform="translate(-26,0) scale(${tl},1)"><path d="M4,-16 Q-40,${-14+w*16} -84,${w*24} Q-40,${14+w*16} 4,16 Z" fill="${C}"/><path d="M0,-6 Q-36,${-4+w*12} -70,${w*20}" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/></g>`:'';
  const legs=lg>0?`<g opacity="${lg}"><path d="M-16,20 Q-26,40 -6,46" stroke="${C}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M10,22 Q4,42 22,46" stroke="${C}" stroke-width="10" fill="none" stroke-linecap="round"/></g>`:'';
  return `${tail}${legs}
  <ellipse cx="0" cy="0" rx="40" ry="32" fill="${C}"/>
  <ellipse cx="6" cy="10" rx="24" ry="14" fill="${L}"/>
  <circle cx="20" cy="-12" r="11" fill="#fff"/>
  <g transform="translate(22,-12) scale(1,${e})"><circle r="6.5" fill="#1f2d1f"/><circle cx="2" cy="-2.3" r="2.3" fill="#fff"/></g>
  <circle cx="26" cy="8" r="6.5" fill="#FF9AA2" opacity=".8"/>
  <path d="M30,0 Q35,5 39,0" stroke="#2c4a1c" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
// bubble(x,y,r,opacity): round water bubble with a small highlight
function bubble(x,y,r,o=1){
  return `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".35" stroke="#fff" stroke-width="2.5"/><circle cx="${x-r*.35}" cy="${y-r*.35}" r="${r*.25}" fill="#fff"/></g>`;
}

/* ---------- tree (episode 10) ---------- */
// tree(x,y,s,face): round leafy tree standing on the ground, origin at the foot of the trunk
// (about 300 wide and 410 tall at s=1). Draw small apples on it with apple(x,y,.3): the canopy
// covers roughly x-150..x+150, y-410..y-190. face = true adds a sleepy smiling face to the trunk.
function tree(x,y,s=1,face=false){
  const f=face?`<path d="M-16,-120 Q-10,-114 -4,-120 M4,-120 Q10,-114 16,-120" stroke="#5a3418" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M-8,-104 Q0,-97 8,-104" stroke="#5a3418" stroke-width="4" fill="none" stroke-linecap="round"/>`:'';
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-30,0 Q-22,-110 -24,-230 L24,-230 Q22,-110 30,0 Z" fill="#9C6B3F"/>
  <path d="M-30,0 Q-40,-6 -48,0 M30,0 Q40,-6 48,0" stroke="#9C6B3F" stroke-width="12" stroke-linecap="round"/>
  <ellipse cx="-8" cy="-150" rx="7" ry="12" fill="#7E5230"/>${f}
  <circle cx="-95" cy="-260" r="72" fill="#3E9E3E"/><circle cx="95" cy="-260" r="72" fill="#3E9E3E"/>
  <circle cx="-60" cy="-330" r="80" fill="#47AD47"/><circle cx="60" cy="-330" r="80" fill="#47AD47"/>
  <circle cx="0" cy="-300" r="92" fill="#52BA52"/>
  <circle cx="-70" cy="-352" r="16" fill="#6FCF6F" opacity=".7"/><circle cx="40" cy="-380" r="13" fill="#6FCF6F" opacity=".7"/></g>`;
}

/* ---------- boat, fish, reeds and water (episode 12) ---------- */
// boatBack(x,y) and boatFront(x,y): little rowing boat seen from the side, origin at the waterline
// centre (about 420 wide, 70 tall above the water). Draw boatBack, then the passengers (their feet
// at y-28, they are hidden below the rim), then boatFront.
function boatBack(x,y){
  return `<path d="M${x-196},${y-66} Q${x},${y-80} ${x+196},${y-66} L${x+180},${y-56} L${x-180},${y-56} Z" fill="#B5723C"/>`;
}
function boatFront(x,y){
  return `<g transform="translate(${x},${y})">
  <path d="M-212,-70 L212,-70 Q190,6 120,12 L-120,12 Q-190,6 -212,-70 Z" fill="#E76F51"/>
  <rect x="-214" y="-76" width="428" height="16" rx="8" fill="#F4A261"/>
  <path d="M-192,-34 L192,-34" stroke="#F7C59F" stroke-width="8" stroke-linecap="round" opacity=".8"/>
  <circle cx="-150" cy="-12" r="9" fill="#FFF3D6" opacity=".9"/><circle cx="150" cy="-12" r="9" fill="#FFF3D6" opacity=".9"/></g>`;
}
// oar(px,py,angle): wooden oar turning about the pivot (px,py) on the rim; angle in degrees from
// straight down (positive = blade forward to the right). About 190 long; blade centre 100 from the pivot.
function oar(px,py,a){
  return `<g transform="translate(${px},${py}) rotate(${-a})">
  <rect x="-5" y="-62" width="10" height="170" rx="5" fill="#8A5A2B"/>
  <ellipse cx="0" cy="100" rx="14" ry="28" fill="#A8743F"/><circle cx="0" cy="-62" r="9" fill="#6E4520"/></g>`;
}
// fish({eye, col, tail, gill}): round little fish facing right, origin at its centre (about 130 wide, 80 tall)
// gill = 0..1 opacity of a curved gill line behind the eye (episode 81).
function fish(o={}){
  const e=o.eye==null?1:o.eye, c=o.col||'#FF9F1C', w=o.tail||0;
  return `
  <path d="M-40,0 L${-78},${-30+w*8} Q-70,0 ${-78},${30+w*8} Z" fill="${c}"/>
  <path d="M-12,-34 Q6,-56 26,-34 Z" fill="${c}"/>
  <ellipse cx="0" cy="0" rx="50" ry="38" fill="${c}"/>
  <ellipse cx="6" cy="14" rx="30" ry="16" fill="#FFE2B0" opacity=".8"/>
  <path d="M-6,4 Q-18,18 -4,22" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
  <g transform="translate(24,-8) scale(1,${e})"><circle r="7" fill="#1d2433"/><circle cx="2.3" cy="-2.4" r="2.4" fill="#fff"/></g>
  <circle cx="22" cy="12" r="6" fill="#FF9AA2" opacity=".9"/>${o.gill?`<path d="M2,-22 Q14,0 2,22" stroke="#B5530A" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="${o.gill}"/>`:''}
  <path d="M38,6 Q44,11 48,5" stroke="#7a3d00" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
// reed(x,y,h,t,i): cattail reed at the water's edge, sways gently
function reed(x,y,h,t,i){
  return `<g transform="translate(${x},${y}) rotate(${Math.sin(t*1.2+i*2.1)*3})">
  <path d="M0,0 Q4,${-h/2} 0,${-h}" stroke="#4E8F3A" stroke-width="6" fill="none" stroke-linecap="round"/>
  <ellipse cx="2" cy="${-h+26}" rx="8" ry="22" fill="#8A5A2B"/>
  <path d="M-4,0 Q-26,${-h*.4} -30,${-h*.62}" stroke="#5DA544" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
}
// stream(t,y,n,speed): river from y to the bottom of the stage with ripples drifting left
function stream(t,y,n=0,speed=40){
  let s=`<path d="M0,${y} Q320,${y-8} 640,${y} T1280,${y} L1280,720 L0,720Z" fill="${mix('#4DB8F0','#2B4C8C',n)}"/>`;
  s+=`<rect x="0" y="${y+60}" width="1280" height="${720-y-60}" fill="${mix('#3AA6E3','#24407A',n)}" opacity=".6"/>`;
  for(let k=0;k<14;k++){const x=((k*197+40-t*speed*(1+(k%3)*.25))%1400+1400)%1400-60, yy=y+18+(k*37)%170;
    s+=`<path d="M${x.toFixed(1)},${yy} q18,-8 36,0 q18,8 36,0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity="${(.45-.25*n).toFixed(2)}"/>`;}
  return s;
}

/* ---------- seed, soil, growing flower and rain cloud (episode 13) ---------- */
// seed(x,y,s): small brown seed (about 22 wide, 30 tall) centred at (x,y)
function seed(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})"><ellipse rx="11" ry="15" fill="#8A5A2B"/><ellipse cx="-3" cy="-5" rx="3" ry="5" fill="#B98A5A"/></g>`;
}
// hole(x,y): small dark planting hole in the ground; soil(x,y,u): little brown mound, u = 0..1 how heaped
function hole(x,y){return `<ellipse cx="${x}" cy="${y}" rx="36" ry="9" fill="#5a3418"/>`;}
function soil(x,y,u=1){
  return `<path d="M${x-48},${y+4} Q${x},${y-4-22*u} ${x+48},${y+4} Z" fill="#8A5A2B"/><ellipse cx="${x-10}" cy="${y-6*u}" rx="12" ry="${1.5+2.5*u}" fill="#A8743F" opacity=".8"/>`;
}
// growFlower(x,y,h,open,col,t,o): flower growing from the ground at (x,y). h = stem height (0 = nothing,
// small h = sprout with two leaves), open = 0..1 petals opening (0 shows a green bud once h > 60).
// o = {s, face, asleep}: face adds a smile to the centre, asleep closes its eyes. Head centre at y-h*s.
function growFlower(x,y,h,open,col,t,o={}){
  if(h<=0)return '';
  const s=o.s||1, sw=Math.sin(t*1.3)*2.5, lf=clamp(h/40);
  let head='';
  if(open>0){
    for(let k=0;k<6;k++){const a=k*Math.PI/3+.26, d=12+18*open;
      head+=`<circle cx="${(Math.cos(a)*d).toFixed(1)}" cy="${(-h+Math.sin(a)*d).toFixed(1)}" r="${(8+14*open).toFixed(1)}" fill="${col}"/>`;}
    head+=`<circle cx="0" cy="${-h}" r="${10+9*open}" fill="#FFB703"/>`;
    if(o.face&&open>.5){
      const e=o.asleep?`<path d="M-9,${-h-3} Q-6,${-h} -3,${-h-3} M3,${-h-3} Q6,${-h} 9,${-h-3}" stroke="#7a4b00" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
        :`<circle cx="-6" cy="${-h-3}" r="2.8" fill="#7a4b00"/><circle cx="6" cy="${-h-3}" r="2.8" fill="#7a4b00"/>`;
      head+=e+`<path d="M-6,${-h+5} Q0,${-h+10} 6,${-h+5}" stroke="#7a4b00" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    }
  }else if(h>60){
    const b=clamp((h-60)/40);
    head=`<g transform="translate(0,${-h}) scale(${b})"><ellipse cx="0" cy="-4" rx="13" ry="20" fill="${col}"/><path d="M-15,0 Q-14,18 0,20 Q14,18 15,0 Q8,-8 0,4 Q-8,-8 -15,0Z" fill="#3FA34D"/></g>`;
  }
  return `<g transform="translate(${x},${y}) scale(${s}) rotate(${sw})">
  <path d="M0,0 Q8,${-h/2} 0,${-h}" stroke="#2F9E44" stroke-width="8" fill="none" stroke-linecap="round"/>
  <g transform="translate(0,${-Math.min(h*.45,60)}) scale(${lf})"><ellipse cx="17" cy="-6" rx="18" ry="8" fill="#3FA34D" transform="rotate(-28 17 -6)"/><ellipse cx="-17" cy="-6" rx="18" ry="8" fill="#47AD47" transform="rotate(28 -17 -6)"/></g>
  ${head}</g>`;
}
// rainCloud(x,y,s,eye): soft blue-grey cloud with a kind face (about 200 wide, 110 tall at s=1), centred at (x,y)
function rainCloud(x,y,s=1,e=1){
  return `<g transform="translate(${x},${y}) scale(${s})"><g fill="#C9D6E8"><ellipse cx="0" cy="18" rx="96" ry="32"/><circle cx="-44" cy="0" r="38"/><circle cx="8" cy="-22" r="48"/><circle cx="54" cy="2" r="34"/></g>
  <g transform="translate(-18,4) scale(1,${e})"><circle r="6" fill="#3a4a6a"/><circle cx="2" cy="-2" r="2" fill="#fff"/></g><g transform="translate(18,4) scale(1,${e})"><circle r="6" fill="#3a4a6a"/><circle cx="2" cy="-2" r="2" fill="#fff"/></g>
  <path d="M-9,20 Q0,28 9,20" stroke="#3a4a6a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <circle cx="-34" cy="18" r="7" fill="#FF9AA2" opacity=".7"/><circle cx="34" cy="18" r="7" fill="#FF9AA2" opacity=".7"/></g>`;
}
// raindrop(x,y,s,opacity): little blue drop, point up, centred near (x,y)
function raindrop(x,y,s=1,o=1){
  return `<path transform="translate(${x},${y}) scale(${s})" d="M0,-14 Q9,0 7,6 Q4,12 0,12 Q-4,12 -7,6 Q-9,0 0,-14Z" fill="#5BB8F5" opacity="${o}"/>`;
}

/* ---------- egg and nest (episode 14) ---------- */
// egg(x,y,s,wobble): cream egg with soft speckles sitting in a little straw nest, origin at the bottom of the nest
// (about 150 tall, 210 wide at s=1); wobble = tilt of the egg in degrees
function egg(x,y,s=1,wob=0){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="-34" rx="104" ry="34" fill="#A8743F"/>
  <g transform="rotate(${wob} 0 -40)">
  <path d="M0,-150 C46,-150 66,-92 62,-62 C58,-30 32,-18 0,-18 C-32,-18 -58,-30 -62,-62 C-66,-92 -46,-150 0,-150Z" fill="#FFF4DC"/>
  <ellipse cx="-24" cy="-106" rx="11" ry="20" fill="#fff" opacity=".7" transform="rotate(20 -24 -106)"/>
  <circle cx="22" cy="-112" r="5" fill="#E8D3A8"/><circle cx="34" cy="-80" r="4" fill="#E8D3A8"/><circle cx="-10" cy="-70" r="4.5" fill="#E8D3A8"/><circle cx="8" cy="-132" r="3.5" fill="#E8D3A8"/></g>
  <path d="M-104,-36 Q-100,0 0,0 Q100,0 104,-36 Q60,-20 0,-22 Q-60,-20 -104,-36Z" fill="#C68B4E"/>
  <path d="M-86,-24 Q-40,-8 -6,-16 M-30,-6 Q20,-2 70,-18 M-70,-12 Q-20,4 40,-6" stroke="#8C5A2B" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
}

/* ---------- butterfly life cycle (episode 15) ---------- */
// leaf(x,y,s,rot,col): big flat leaf lying sideways, centred at (x,y), about 420 wide and 170 tall at s=1, with a stalk on the left
function leaf(x,y,s=1,rot=0,col='#4CB85A'){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <path d="M-250,8 Q-232,4 -206,0" stroke="#3B8E3F" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M-210,0 C-140,-96 120,-100 210,0 C120,100 -140,96 -210,0Z" fill="${col}"/>
  <path d="M-205,0 Q0,-8 200,0" stroke="#8FD86E" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M-110,-3 Q-80,-40 -50,-58 M-20,-5 Q10,-44 40,-62 M70,-5 Q100,-36 125,-48 M-110,3 Q-80,40 -50,58 M-20,5 Q10,44 40,62 M70,5 Q100,36 125,48" stroke="#8FD86E" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
}
// tinyEgg(x,y,s,wob): very small pale butterfly egg standing on a leaf, origin at its bottom (about 26 wide, 36 tall at s=1)
function tinyEgg(x,y,s=1,wob=0){
  return `<g transform="translate(${x},${y}) rotate(${wob}) scale(${s})"><ellipse cx="0" cy="-18" rx="13" ry="18" fill="#FFF3B0"/>
  <path d="M-6,-32 Q-8,-18 -6,-4 M0,-35 V-2 M6,-32 Q8,-18 6,-4" stroke="#E9D57A" stroke-width="1.6" fill="none"/>
  <ellipse cx="-4" cy="-25" rx="3" ry="5" fill="#fff" opacity=".8"/></g>`;
}
// caterpillar({eye, wig, munch}): green caterpillar facing right, origin at its feet (about 230 wide, 120 tall
// with antennae). wig = body wave (-1..1, use Math.sin(t*k)), munch = 0..1 mouth open
function caterpillar(o={}){
  const e=o.eye==null?1:o.eye, w=o.wig||0, m=o.munch||0;
  let segs='';
  for(let k=0;k<5;k++){
    const x=-96+k*36, y=-26-Math.max(0,Math.sin(k*1.1+w*2.2))*8;
    segs+=`<ellipse cx="${x}" cy="-3" rx="7" ry="4.5" fill="#2E7D32"/><circle cx="${x}" cy="${y}" r="26" fill="${k%2?'#7ED957':'#66C94A'}"/><circle cx="${x-6}" cy="${y-10}" r="7" fill="#C6F3A6" opacity=".6"/>`;
  }
  const mouth=m>0?`<ellipse cx="96" cy="-34" rx="7" ry="${2+m*6}" fill="#2a3a1a"/>`:`<path d="M88,-36 Q95,-29 102,-36" stroke="#2a3a1a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  return `${segs}
  <path d="M60,-82 Q56,-104 46,-112 M78,-84 Q84,-106 96,-112" stroke="#2a3a1a" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="46" cy="-112" r="5.5" fill="#FF8C1A"/><circle cx="96" cy="-112" r="5.5" fill="#FF8C1A"/>
  <ellipse cx="72" cy="-4" rx="8" ry="4.5" fill="#2E7D32"/>
  <circle cx="74" cy="-50" r="36" fill="#8BE063"/>
  <g transform="translate(84,-58) scale(1,${e})"><circle r="7.5" fill="#1f2d1f"/><circle cx="2.4" cy="-2.6" r="2.6" fill="#fff"/></g>
  <circle cx="64" cy="-40" r="8" fill="#FF9AA2" opacity=".8"/>
  ${mouth}`;
}
// chrysalis(x,y,s,wob,sleepy): green chrysalis hanging from a twig; (x,y) is the point where it hangs.
// About 70 wide and 150 long at s=1. wob = swing in degrees; sleepy = small closed eyes and smile
function chrysalis(x,y,s=1,wob=0,sleepy=true){
  const face=sleepy?`<path d="M-15,62 Q-10,67 -5,62 M5,62 Q10,67 15,62" stroke="#2E6B2E" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-5,76 Q0,80 5,76" stroke="#2E6B2E" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="-20" cy="72" r="5" fill="#FF9AA2" opacity=".7"/><circle cx="20" cy="72" r="5" fill="#FF9AA2" opacity=".7"/>`:'';
  return `<g transform="translate(${x},${y}) rotate(${wob}) scale(${s})">
  <rect x="-5" y="-2" width="10" height="16" rx="4" fill="#3B5E2B"/>
  <path d="M0,10 C30,14 40,52 36,84 C32,120 14,146 0,152 C-14,146 -32,120 -36,84 C-40,52 -30,14 0,10Z" fill="#7FCF6A"/>
  <path d="M-22,40 Q0,30 22,40" stroke="#E7B93A" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="-14" cy="104" r="3.5" fill="#E7B93A"/><circle cx="0" cy="110" r="3.5" fill="#E7B93A"/><circle cx="14" cy="104" r="3.5" fill="#E7B93A"/>
  <ellipse cx="-16" cy="80" rx="6" ry="22" fill="#B9EBA6" opacity=".6"/>
  ${face}</g>`;
}
// twig(x0,x1,y): thin brown branch from x0 to x1 at height y, with two small leaves
function twig(x0,x1,y){
  return `<path d="M${x0},${y} Q${(x0+x1)/2},${y-10} ${x1},${y+4}" stroke="#8B5A2B" stroke-width="14" fill="none" stroke-linecap="round"/>
  <ellipse cx="${x0+40}" cy="${y-18}" rx="26" ry="11" fill="#4CB85A" transform="rotate(-30 ${x0+40} ${y-18})"/>
  <ellipse cx="${x1-50}" cy="${y-16}" rx="26" ry="11" fill="#4CB85A" transform="rotate(25 ${x1-50} ${y-16})"/>`;
}
// bigButterfly({flap, eye, col, col2}): friendly butterfly seen from the front, origin at the centre of its body
// (about 230 wide and 200 tall with antennae at flap 1). flap = 0..1 how open the wings are (0 = closed, edge on).
// The mouth is at (0,-36): draw a sipping tongue from there.
function bigButterfly(o={}){
  const e=o.eye==null?1:o.eye, f=o.flap==null?1:o.flap, w=.12+.88*f, c=o.col||'#FF8C42', c2=o.col2||'#FFC94D';
  const wings=`<g transform="scale(${w},1)">
  <ellipse cx="-52" cy="-18" rx="56" ry="44" fill="${c}" transform="rotate(-18 -52 -18)"/><ellipse cx="52" cy="-18" rx="56" ry="44" fill="${c}" transform="rotate(18 52 -18)"/>
  <ellipse cx="-40" cy="36" rx="36" ry="32" fill="${c2}"/><ellipse cx="40" cy="36" rx="36" ry="32" fill="${c2}"/>
  <circle cx="-62" cy="-24" r="16" fill="#fff" opacity=".55"/><circle cx="62" cy="-24" r="16" fill="#fff" opacity=".55"/>
  <circle cx="-44" cy="40" r="10" fill="#fff" opacity=".5"/><circle cx="44" cy="40" r="10" fill="#fff" opacity=".5"/></g>`;
  return `${wings}
  <path d="M-8,-64 Q-16,-92 -30,-100 M8,-64 Q16,-92 30,-100" stroke="#4a3328" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="-30" cy="-100" r="6" fill="#4a3328"/><circle cx="30" cy="-100" r="6" fill="#4a3328"/>
  <ellipse cx="0" cy="12" rx="13" ry="52" fill="#6B4A3A"/>
  <circle cx="0" cy="-48" r="24" fill="#7A5644"/>
  <g transform="translate(-9,-52) scale(1,${e})"><circle r="5.5" fill="#1a1010"/><circle cx="1.8" cy="-1.9" r="1.9" fill="#fff"/></g>
  <g transform="translate(9,-52) scale(1,${e})"><circle r="5.5" fill="#1a1010"/><circle cx="1.8" cy="-1.9" r="1.9" fill="#fff"/></g>
  <circle cx="-15" cy="-40" r="5" fill="#FF9AA2" opacity=".85"/><circle cx="15" cy="-40" r="5" fill="#FF9AA2" opacity=".85"/>
  <path d="M-6,-38 Q0,-33 6,-38" stroke="#2a1a14" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
}

/* ---------- turtle (episode 16) ---------- */
// turtle({eye, step, hide, asleep}): little green turtle facing right, origin at its feet
// (about 120 tall and 190 wide at s=1). step = walking phase in radians (legs shuffle),
// hide = 0..1 head and legs go into the shell, asleep = closed eye.
function turtle(o={}){
  const e=o.eye==null?1:o.eye, h=clamp(o.hide||0), st=o.step||0;
  const leg=(x,ph,col)=>`<ellipse cx="${x+7*Math.sin(st+ph)*(1-h)}" cy="${-9+5*h}" rx="${17*(1-h*.4)}" ry="${13*(1-h*.85)}" fill="${col}"/>`;
  const eye=o.asleep
    ?`<path d="M94,-62 Q101,-55 108,-62" stroke="#1f2d1f" stroke-width="4" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(101,-62) scale(1,${e})"><circle r="7.5" fill="#1f2d1f"/><circle cx="2.4" cy="-2.6" r="2.6" fill="#fff"/></g>`;
  return `${leg(-36,Math.PI,'#5FAE48')}${leg(40,0,'#5FAE48')}
  <path d="M-70,-22 L-92,-14 L-68,-10 Z" fill="#7CCB5E" transform="translate(${18*h},0)"/>
  <g transform="translate(${-52*h},${10*h}) scale(${1-.3*h})">
    <ellipse cx="66" cy="-40" rx="22" ry="15" fill="#7CCB5E"/>
    <circle cx="92" cy="-54" r="28" fill="#7CCB5E"/>
    ${eye}
    <circle cx="86" cy="-42" r="7" fill="#FF9AA2" opacity=".8"/>
    <path d="M102,-44 Q110,-38 117,-46" stroke="#1f2d1f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </g>
  ${leg(-54,0,'#7CCB5E')}${leg(24,Math.PI,'#7CCB5E')}
  <ellipse cx="-4" cy="-16" rx="76" ry="13" fill="#E9C46A"/>
  <path d="M-74,-18 Q-72,-108 -4,-110 Q64,-108 68,-18 Z" fill="#2FA37A"/>
  <ellipse cx="-4" cy="-72" rx="24" ry="20" fill="#6FD3A0"/>
  <ellipse cx="-46" cy="-46" rx="15" ry="14" fill="#6FD3A0"/><ellipse cx="38" cy="-46" rx="15" ry="14" fill="#6FD3A0"/>
  <ellipse cx="-34" cy="-90" rx="16" ry="7" fill="#fff" opacity=".35" transform="rotate(-25 -34 -90)"/>`;
}

/* ---------- letters F to J (episode 17) ---------- */
// grapes(x,y,s): purple bunch of grapes resting on the ground, origin at its bottom tip
// (about 130 wide and 200 tall with stalk and leaf at s=1)
function grapes(x,y,s=1,c1='#7B5CFF',c2='#6A4BE0'){   // c1/c2: optional grape colours (episode 38 passes purple)
  const rows=[[0],[-22,22],[-44,0,44],[-60,-20,20,60]];   // bottom row first
  let g='';
  for(let k=rows.length-1;k>=0;k--)rows[k].forEach((cx,m)=>{   // top rows first, so lower grapes sit in front
    g+=`<circle cx="${cx}" cy="${-24-k*30}" r="24" fill="${(k+m)%2?c2:c1}"/><circle cx="${cx-8}" cy="${-32-k*30}" r="6" fill="#fff" opacity=".4"/>`;});
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M4,-128 Q6,-160 20,-176" stroke="#7A4B21" stroke-width="9" fill="none" stroke-linecap="round"/>
  <ellipse cx="46" cy="-160" rx="32" ry="15" fill="#3FA34D" transform="rotate(-24 46 -160)"/>
  ${g}</g>`;
}
// hat(x,y,s): round sun hat (coral with a yellow band and a little flower), origin at the centre of the brim.
// About 150 wide and 70 tall at s=1. On Lulu (inside her place()): hat(42,-142,.72) sits on her head.
function hat(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="0" rx="76" ry="16" fill="#E8556F"/>
  <path d="M-46,-2 Q-48,-62 0,-64 Q48,-62 46,-2 Z" fill="#FF7A90"/>
  <path d="M-46,-12 Q0,-2 46,-12 L46,-24 Q0,-14 -46,-24 Z" fill="#FFD23F"/>
  <circle cx="30" cy="-20" r="9" fill="#fff"/><circle cx="30" cy="-20" r="4" fill="#FF9F1C"/>
  <ellipse cx="-22" cy="-46" rx="10" ry="5" fill="#fff" opacity=".35" transform="rotate(-30 -22 -46)"/></g>`;
}
// juice(x,y,s): glass of orange juice with a striped straw and an orange slice, standing on the ground
// (origin at the bottom of the glass, about 120 wide and 230 tall with the straw at s=1)
function juice(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M10,-120 L34,-224 L46,-222 L22,-118 Z" fill="#fff"/>
  <path d="M15,-140 L19,-158 L31,-156 L27,-138 Z M24,-180 L28,-198 L40,-196 L36,-178 Z" fill="#FF5D8F"/>
  <path d="M-52,-170 L52,-170 L42,-4 Q41,0 36,0 L-36,0 Q-41,0 -42,-4 Z" fill="#DFF4FF" opacity=".75"/>
  <path d="M-49,-130 L49,-130 L42,-6 Q41,-2 36,-2 L-36,-2 Q-41,-2 -42,-6 Z" fill="#FFA62B"/>
  <path d="M-49,-130 L49,-130 L48,-118 L-48,-118 Z" fill="#FFC15E"/>
  <path d="M-34,-110 L-28,-20" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>
  <path d="M-62,-170 A30,30 0 0 1 -2,-170 Z" fill="#FF9F1C"/><path d="M-56,-170 A24,24 0 0 1 -8,-170 Z" fill="#FFD27A"/>
  <path d="M-32,-170 L-32,-190 M-32,-170 L-47,-182 M-32,-170 L-17,-182" stroke="#FF9F1C" stroke-width="2.5"/></g>`;
}

/* ---------- bell (episode 18) ---------- */
// bell(x,y,s,rot,col): little golden bell hanging from a short cord, origin at the top of the cord
// (about 80 wide and 115 long at s=1). rot = swing in degrees about the hanging point.
function bell(x,y,s=1,rot=0,col='#FFC928'){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <path d="M0,0 L0,24" stroke="#8B5A2B" stroke-width="5" stroke-linecap="round"/>
  <circle cx="0" cy="104" r="11" fill="#E39B1A"/>
  <path d="M-12,32 Q-14,24 0,22 Q14,24 12,32 Q36,40 34,74 Q34,90 44,98 L-44,98 Q-34,90 -34,74 Q-36,40 -12,32 Z" fill="${col}"/>
  <path d="M-44,98 L44,98 Q46,106 38,106 L-38,106 Q-46,106 -44,98 Z" fill="#F0A81E"/>
  <path d="M-18,46 Q-24,64 -22,84" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".5"/></g>`;
}

/* ---------- autumn leaves (episode 19) ---------- */
// autumnLeaf(x,y,s,rot,col): small falling leaf centred at (x,y), about 46 wide and 30 tall at s=1,
// with a short stem on the left. Colours used: '#E63946' red, '#F28C28' orange, '#F6C026' yellow.
function autumnLeaf(x,y,s=1,rot=0,col='#F28C28'){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <path d="M-26,2 L-18,0" stroke="#8B5A2B" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M-19,0 C-10,-17 12,-18 23,0 C12,18 -10,17 -19,0Z" fill="${col}"/>
  <path d="M-17,0 Q2,-1 20,0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".45"/></g>`;
}
const AUTUMN=['#E63946','#F28C28','#F6C026'];
// autumnTree(x,y,s): the round tree of episode 10 with orange, red and yellow autumn leaves,
// origin at the foot of the trunk (canopy covers about x-150..x+150, y-410..y-190 at s=1).
function autumnTree(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-30,0 Q-22,-110 -24,-230 L24,-230 Q22,-110 30,0 Z" fill="#9C6B3F"/>
  <path d="M-30,0 Q-40,-6 -48,0 M30,0 Q40,-6 48,0" stroke="#9C6B3F" stroke-width="12" stroke-linecap="round"/>
  <ellipse cx="-8" cy="-150" rx="7" ry="12" fill="#7E5230"/>
  <circle cx="-95" cy="-260" r="72" fill="#E8742A"/><circle cx="95" cy="-260" r="72" fill="#D9482E"/>
  <circle cx="-60" cy="-330" r="80" fill="#F5A623"/><circle cx="60" cy="-330" r="80" fill="#EE8A2A"/>
  <circle cx="0" cy="-300" r="92" fill="#F6B830"/>
  <circle cx="-70" cy="-352" r="16" fill="#FFD66B" opacity=".8"/><circle cx="40" cy="-380" r="13" fill="#FFD66B" opacity=".8"/>
  <circle cx="-110" cy="-250" r="12" fill="#FFC14D" opacity=".7"/><circle cx="100" cy="-230" r="11" fill="#F27E4E" opacity=".8"/></g>`;
}
// leafPile(x,y,u,s): heap of autumn leaves on the ground, origin at the bottom centre.
// u = 0..1 how big it has grown (full size about 300 wide and 110 tall at s=1).
function leafPile(x,y,u=1,s=1){
  if(u<=0)return '';
  let p=`<path d="M-150,0 Q-120,-100 0,-104 Q120,-100 150,0 Z" fill="#E8742A"/>`;
  let k=11;const r=()=>(k=(k*16807)%2147483647)/2147483647;
  for(let i=0;i<34;i++){const a=r()*Math.PI, d=Math.sqrt(r());
    const lx=Math.cos(a)*138*d, ly=-Math.sin(a)*96*d-6;
    p+=autumnLeaf(lx,ly,1.05,r()*360,AUTUMN[i%3]);}
  return `<g transform="translate(${x},${y}) scale(${s*(.3+.7*u)},${s*u})">${p}</g>`;
}

/* ---------- letters K to O (episode 20) ---------- */
// kite(x,y,s,sway): diamond kite in four colours with a wavy tail of little bows, origin at the centre of the kite
// (about 130 wide and 170 tall at s=1, the tail hangs about 150 below). sway = -1..1 waves the tail.
// The string starts at kiteStringPoint (0,85) below the centre (scaled by s).
function kite(x,y,s=1,rot=0,sway=0){
  let tail=`M0,85`;const bows=[];
  for(let k=1;k<=4;k++){const ty=85+k*36, tx=Math.sin(k*1.3+sway*2)*14*k/2;tail+=` Q${tx-12},${ty-18} ${tx},${ty}`;bows.push([tx,ty]);}
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <path d="${tail}" stroke="#2D2A6E" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${bows.map(([bx,by],k)=>`<path d="M${bx},${by} L${bx-12},${by-8} L${bx-12},${by+8} Z M${bx},${by} L${bx+12},${by-8} L${bx+12},${by+8} Z" fill="${['#FF5D8F','#FFD23F','#19B8A6','#7B5CFF'][k]}"/>`).join('')}
  <path d="M0,-85 L-65,-15 L0,0 Z" fill="#FF5D8F"/><path d="M0,-85 L65,-15 L0,0 Z" fill="#FFD23F"/>
  <path d="M-65,-15 L0,85 L0,0 Z" fill="#19B8A6"/><path d="M65,-15 L0,85 L0,0 Z" fill="#7B5CFF"/>
  <path d="M0,-85 L0,85 M-65,-15 L65,-15" stroke="#fff" stroke-width="3" opacity=".6"/>
  <ellipse cx="-24" cy="-40" rx="8" ry="14" fill="#fff" opacity=".35" transform="rotate(40 -24 -40)"/></g>`;
}
// nestBack(x,y,s) / nestFront(x,y,s): a straw nest in two layers, origin at the bottom of the nest
// (about 210 wide and 40 tall at s=1). Draw nestBack, then what sits in the nest, then nestFront.
function nestBack(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="-34" rx="104" ry="30" fill="#8C5A2B"/><ellipse cx="0" cy="-36" rx="88" ry="20" fill="#6E4420"/></g>`;
}
function nestFront(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-106,-36 Q-100,0 0,0 Q100,0 106,-36 Q60,-20 0,-22 Q-60,-20 -106,-36Z" fill="#C68B4E"/>
  <path d="M-88,-24 Q-40,-8 -6,-16 M-30,-6 Q20,-2 70,-18 M-70,-12 Q-20,4 40,-6 M-100,-34 Q-60,-22 -20,-24 M20,-24 Q60,-22 100,-34" stroke="#8C5A2B" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
}
// orange(x,y,s): round orange fruit with a little green leaf, standing on the ground,
// origin at its bottom (about 140 wide and 165 tall with the leaf at s=1)
function orange(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <circle cx="0" cy="-70" r="70" fill="#FF9F1C"/>
  <circle cx="10" cy="-60" r="56" fill="#FFAA33" opacity=".5"/>
  <ellipse cx="-30" cy="-100" rx="13" ry="22" fill="#fff" opacity=".35" transform="rotate(35 -30 -100)"/>
  <circle cx="22" cy="-50" r="2.5" fill="#E8850F"/><circle cx="36" cy="-76" r="2.5" fill="#E8850F"/><circle cx="8" cy="-28" r="2.5" fill="#E8850F"/><circle cx="-20" cy="-40" r="2.5" fill="#E8850F"/>
  <circle cx="0" cy="-138" r="6" fill="#7A4B21"/>
  <ellipse cx="24" cy="-150" rx="24" ry="10" fill="#3FA34D" transform="rotate(-24 24 -150)"/>
  <path d="M6,-142 Q24,-152 42,-158" stroke="#2E8A3C" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
}

/* ---------- beehive and honeycomb (episode 21) ---------- */
// bee({pollen: 0..1}) also draws two little yellow pollen balls under the bee (episode 21).
// hive(x,y,s): round straw beehive (skep) sitting on a tree stump, origin at the foot of the stump
// (about 230 wide and 260 tall at s=1). The dark door is at (x, y-86*s): bees fly in and out there.
function hive(x,y,s=1){
  let bands='';
  const B=[[-80,108],[-118,104],[-154,94],[-188,78],[-218,56],[-240,30]];
  B.forEach(([cy,rx],k)=>{bands+=`<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${26-k*1.5}" fill="${k%2?'#F2B33D':'#F7C559'}"/>`;});
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-62,0 L-56,-62 L56,-62 L62,0 Z" fill="#9C6B3F"/><ellipse cx="0" cy="-62" rx="56" ry="12" fill="#C99A63"/>
  <ellipse cx="0" cy="-62" rx="38" ry="7" fill="none" stroke="#9C6B3F" stroke-width="3"/>
  <ellipse cx="0" cy="-70" rx="112" ry="14" fill="#D9982A"/>
  ${bands}
  <ellipse cx="-50" cy="-150" rx="10" ry="34" fill="#fff" opacity=".18" transform="rotate(25 -50 -150)"/>
  <path d="M-24,-74 Q-24,-102 0,-102 Q24,-102 24,-74 Z" fill="#5a3418"/></g>`;
}
// honeycomb(x,y,s,fill,t): a little patch of seven wax cells centred at (x,y) (about 190 wide at s=1).
// fill = 0..1 how full of honey the cells are (they fill one after another).
function honeycomb(x,y,s=1,fill=1){
  const r=34, hx=(cx,cy)=>{let d='';for(let k=0;k<6;k++){const a=Math.PI/3*k;d+=(k?'L':'M')+(cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1);}return d+'Z';};
  const C=[[0,0],[0,-59],[51,-29.5],[51,29.5],[0,59],[-51,29.5],[-51,-29.5]];
  let g='';
  C.forEach(([cx,cy],k)=>{const u=clamp(fill*7-k);
    g+=`<path d="${hx(cx,cy)}" fill="#FFE8A3" stroke="#E0A526" stroke-width="7" stroke-linejoin="round"/>`;
    if(u>0)g+=`<g transform="translate(${cx},${cy}) scale(${.82*u})"><path d="${hx(0,0)}" fill="#F5A623"/><circle cx="-10" cy="-12" r="7" fill="#fff" opacity=".45"/></g>`;});
  return `<g transform="translate(${x},${y}) scale(${s})">${g}</g>`;
}

/* ---------- owl, branch and stump (episode 22) ---------- */
// owl({eye, wing, asleep, tilt}): little brown owl facing the viewer, origin at its feet (about 175 tall,
// 110 wide, 150 wide with the wings open). wing = 0..60 degrees each wing lifts outwards (flap with
// 30+30*Math.sin(t*k)), tilt = head tilt in degrees, asleep = closed eyes.
// turn = -1..1 turns the head on the still body (episode 47): the face slides to the side and narrows,
// at +-1 only the back of the head shows (the owl looks behind itself). Positive = to the viewer's right.
function owl(o={}){
  const e=o.eye==null?1:o.eye, w=o.wing||0, tilt=o.tilt||0, tn=clamp(o.turn||0,-1,1);
  const fx=Math.sin(tn*Math.PI/2)*30, fs=Math.max(.001,Math.cos(tn*Math.PI/2)), back=Math.pow(Math.abs(Math.sin(tn*Math.PI/2)),6);
  const C='#A9784F', D='#86593A', L='#F3DDB5', F='#FBEFD6';
  const eye=x=>o.asleep
    ?`<path d="M${x-9},-132 Q${x},-124 ${x+9},-132" stroke="#3a2a1a" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(${x},-131) scale(1,${e})"><circle r="9" fill="#2b1d12"/><circle cx="3" cy="-3.2" r="3.2" fill="#fff"/></g>`;
  return `
  <ellipse cx="-17" cy="-5" rx="14" ry="7" fill="#FF9F1C"/><ellipse cx="17" cy="-5" rx="14" ry="7" fill="#FF9F1C"/>
  <g transform="rotate(${w} -44 -98)"><ellipse cx="-50" cy="-60" rx="17" ry="40" fill="${D}"/></g>
  <g transform="rotate(${-w} 44 -98)"><ellipse cx="50" cy="-60" rx="17" ry="40" fill="${D}"/></g>
  <ellipse cx="0" cy="-58" rx="50" ry="56" fill="${C}"/>
  <ellipse cx="0" cy="-46" rx="33" ry="38" fill="${L}"/>
  <path d="M-14,-62 l7,7 l7,-7 M0,-62 l7,7 l7,-7 M-7,-44 l7,7 l7,-7 M-21,-44 l7,7 l7,-7 M7,-44 l7,7 l7,-7" stroke="#D9BC8C" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <g transform="rotate(${tilt} 0 -110)">
  <g transform="translate(${fx*.25},0)"><path d="M-42,-150 L-40,-186 L-14,-164 Z" fill="${C}"/><path d="M42,-150 L40,-186 L14,-164 Z" fill="${C}"/></g>
  <ellipse cx="0" cy="-128" rx="50" ry="44" fill="${C}"/>
  ${back>.01?`<g opacity="${back}" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-9,-154 l9,9 l9,-9 M-9,-136 l9,9 l9,-9 M-9,-118 l9,9 l9,-9"/></g>`:''}
  <g transform="translate(${fx},-128) scale(${fs},1) translate(0,128)">
  <circle cx="-20" cy="-130" r="20" fill="${F}"/><circle cx="20" cy="-130" r="20" fill="${F}"/>
  ${eye(-20)}${eye(20)}
  <path d="M-7,-118 L7,-118 L0,-104 Z" fill="#FF9F1C"/>
  <circle cx="-38" cy="-108" r="7.5" fill="#FF9AA2" opacity=".8"/><circle cx="38" cy="-108" r="7.5" fill="#FF9AA2" opacity=".8"/>
  </g></g>
  `;
}
// branch(x0,y0,x1,y1): thick brown branch from (x0,y0) (put it inside a tree canopy) to (x1,y1),
// with two small leaves near the tip. A character sitting on it stands at about (x, y-6).
function branch(x0,y0,x1,y1){
  const mx=(x0+x1)/2, my=(y0+y1)/2+8;
  return `<path d="M${x0},${y0} Q${mx},${my} ${x1},${y1}" stroke="#8A5A33" stroke-width="18" fill="none" stroke-linecap="round"/>
  <ellipse cx="${x1+14}" cy="${y1-14}" rx="20" ry="9" fill="#3E9E3E" transform="rotate(-35 ${x1+14} ${y1-14})"/>
  <ellipse cx="${x1-30}" cy="${y1+14}" rx="18" ry="8" fill="#47AD47" transform="rotate(25 ${x1-30} ${y1+14})"/>`;
}
// stump(x,y,s): short tree stump standing on the ground, origin at its foot; its flat top is at y-72*s
// (about 130 wide at s=1). A character sitting on it stands at (x, y-72*s).
function stump(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-58,0 Q-70,-4 -76,2 L76,2 Q70,-4 58,0 L52,-72 L-52,-72 Z" fill="#9C6B3F"/>
  <path d="M-30,-10 Q-26,-40 -32,-62 M20,-8 Q26,-36 22,-60" stroke="#7E5230" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="0" cy="-72" rx="52" ry="13" fill="#D9AE78"/>
  <ellipse cx="0" cy="-72" rx="32" ry="7" fill="none" stroke="#B8875A" stroke-width="3"/></g>`;
}

/* ---------- buns and a little table (episode 24) ---------- */
// bun(x,y,s,steam): round golden bun with a white cross on top, origin at the middle of its base
// (about 84 wide and 52 tall at s=1). steam 0..1 draws soft wavy steam above it (t-free: pass a phase in o.ph).
function bun(x,y,s=1,steam=0,ph=0){
  let st='';
  if(steam>0)for(let k=0;k<2;k++){const q=((ph*.55+k*.5)%1), sx=(k?14:-14);
    st+=`<path d="M${sx},${-60-q*40} q-8,-10 0,-20 q8,-10 0,-20" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity="${(steam*Math.sin(Math.PI*q)*.8).toFixed(2)}"/>`;}
  return `<g transform="translate(${x},${y}) scale(${s})">${st}
  <path d="M-42,0 Q-46,-50 0,-52 Q46,-50 42,0 Z" fill="#D9892E"/>
  <path d="M-34,-6 Q-36,-44 0,-46 Q36,-44 34,-6 Z" fill="#E9A447"/>
  <ellipse cx="-16" cy="-36" rx="12" ry="6" fill="#fff" opacity=".35" transform="rotate(-20 -16 -36)"/>
  <path d="M-30,-30 Q0,-24 30,-30 M0,-50 Q4,-26 0,-4" stroke="#FFF6E0" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
}
// table(x,y,w): small wooden table standing on the ground at (x,y) with a pink checked cloth,
// w = half width. The top surface is at y-92 (put things on it there).
function table(x,y,w=170){
  let checks='';for(let i=0;i<Math.floor(w/20);i++)checks+=`<rect x="${-w+12+i*40}" y="-86" width="20" height="40" fill="#FF8FB1"/>`;
  return `<g transform="translate(${x},${y})">
  <rect x="${-w+22}" y="-60" width="16" height="60" rx="5" fill="#9C6B3F"/><rect x="${w-38}" y="-60" width="16" height="60" rx="5" fill="#9C6B3F"/>
  <rect x="${-w}" y="-96" width="${2*w}" height="14" rx="6" fill="#B8875A"/>
  <path d="M${-w+4},-86 L${w-4},-86 L${w-12},-46 Q0,-38 ${-w+12},-46 Z" fill="#FFD1DF"/>
  ${checks}
  <path d="M${-w+4},-46 Q0,-38 ${w-4},-46" stroke="#FFD1DF" stroke-width="6" fill="none"/></g>`;
}
// tray(x,y,w): flat round-ended baking tray lying on a surface at (x,y), w = half width
function tray(x,y,w=130){
  return `<rect x="${x-w}" y="${y-10}" width="${2*w}" height="12" rx="6" fill="#B8C4CC"/><rect x="${x-w+8}" y="${y-12}" width="${2*w-16}" height="5" rx="2.5" fill="#DCE4EA"/>`;
}

/* ---------- firefly (episode 25) ---------- */
// firefly({glow, flap, eye}): friendly little firefly flying to the right, origin at the centre of its body
// (about 90 wide and 60 tall at s=1, the glow halo reaches about 55 around the tail at (-24,8)).
// glow = 0..1 how bright the tail shines, flap = 0..1 wing beat (use .5+.5*Math.sin(t*k)).
// Draw fireflies AFTER nightTint() so their light is not dimmed (keep them away from text).
function firefly(o={}){
  const g=o.glow==null?1:o.glow, f=o.flap==null?.5:o.flap, e=o.eye==null?1:o.eye;
  return `<circle cx="-24" cy="8" r="55" fill="#FFF27A" opacity="${(.14*g).toFixed(3)}"/>
  <circle cx="-24" cy="8" r="36" fill="#FFF27A" opacity="${(.24*g).toFixed(3)}"/>
  <circle cx="-24" cy="8" r="24" fill="#FFF7A8" opacity="${(.40*g).toFixed(3)}"/>
  <path d="M8,14 l-4,12 M16,14 l2,12" stroke="#5B3A29" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="-20" cy="6" rx="22" ry="15" fill="${mix('#C9B458','#FFF27A',g)}"/>
  <ellipse cx="2" cy="0" rx="16" ry="15" fill="#6B4A3A"/>
  <g transform="rotate(${-10-35*f} 0 -10)"><ellipse cx="-14" cy="-20" rx="20" ry="10" fill="#EAF6FF" opacity=".8"/></g>
  <g transform="rotate(${5-25*f} 4 -10)"><ellipse cx="-8" cy="-18" rx="17" ry="8" fill="#FFFFFF" opacity=".75"/></g>
  <path d="M28,-12 Q36,-30 44,-32 M24,-14 Q28,-32 34,-38" stroke="#5B3A29" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <circle cx="44" cy="-32" r="3" fill="#5B3A29"/><circle cx="34" cy="-38" r="3" fill="#5B3A29"/>
  <circle cx="24" cy="0" r="16" fill="#F4A259"/>
  <g transform="translate(29,-3) scale(1,${e})"><circle r="4.5" fill="#2b1d12"/><circle cx="1.5" cy="-1.6" r="1.6" fill="#fff"/></g>
  <circle cx="24" cy="7" r="4.5" fill="#FF9AA2" opacity=".8"/>
  <path d="M30,7 Q34,10 37,6" stroke="#2b1d12" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}

// pear(x,y,s): green-yellow pear standing on the ground with a little stalk and leaf, origin at its bottom
// (about 140 wide and 200 tall with the leaf at s=1)
function pear(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M0,-176 C-26,-176 -34,-150 -38,-120 C-42,-92 -70,-78 -70,-44 C-70,-12 -40,0 0,0 C40,0 70,-12 70,-44 C70,-78 42,-92 38,-120 C34,-150 26,-176 0,-176 Z" fill="#B5D33D"/>
  <path d="M12,-160 C30,-150 28,-118 34,-100 C46,-80 62,-66 60,-40 C58,-18 38,-8 14,-6 C40,-20 46,-50 30,-80 C18,-104 22,-140 12,-160 Z" fill="#9BBF2A" opacity=".6"/>
  <ellipse cx="-36" cy="-56" rx="12" ry="22" fill="#fff" opacity=".35" transform="rotate(20 -36 -56)"/>
  <path d="M0,-172 Q2,-188 10,-198" stroke="#7A4B21" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="30" cy="-192" rx="22" ry="9" fill="#3FA34D" transform="rotate(-20 30 -192)"/></g>`;
}
// rainbow(x,y,r,u,o): soft rainbow arch standing on the ground at (x,y) with outer radius r (bands 18 wide),
// u = 0..1 how much of the arch is drawn (it grows from the left foot over the top), o = opacity.
// Draw it in bg()'s `behind` so its feet go behind the hills.
function rainbow(x,y,r=260,u=1,o=1){
  const C=['#FF5D5D','#FF9F1C','#FFD93B','#5CC85A','#3FA9F5','#7B5CFF'];let s='';
  C.forEach((c,k)=>{const R=r-9-k*18, L=Math.PI*R;if(R<30)return;
    s+=`<path d="M${x-R},${y} A${R},${R} 0 0 1 ${x+R},${y}" stroke="${c}" stroke-width="19" fill="none" stroke-dasharray="${L} ${L}" stroke-dashoffset="${L*(1-clamp(u))}"/>`;});
  return `<g opacity="${o}">${s}</g>`;
}
// speech(x,y,w,h,tx,ty,txt,size,col): white round speech bubble centred at (x,y), w/h = half sizes,
// with a small tail pointing to (tx,ty) and the text txt inside
function speech(x,y,w,h,tx,ty,txt,size=60,col='#2D2A6E'){
  const a=Math.atan2(ty-y,tx-x), bx=x+Math.cos(a)*w*.7, by=y+Math.sin(a)*h*.7, px=-Math.sin(a)*22, py=Math.cos(a)*22;
  return `<path d="M${bx+px},${by+py} L${tx},${ty} L${bx-px},${by-py} Z" fill="#fff"/>
  <ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#fff"/>
  <text x="${x}" y="${y+size*.35}" text-anchor="middle" font-size="${size}" fill="${col}">${txt}</text>`;
}

/* ---------- Mary and her little lamb (episode 27) ---------- */
// mary({eye, wave, sway, asleep}): little girl in a blue dress with brown pigtails, facing the viewer,
// origin at her feet (about 210 tall, 110 wide). wave = 0..1 lifts her right arm (viewer's right) to wave,
// sway = head tilt in degrees, asleep = closed eyes.
function mary(o={}){
  const e=o.eye==null?1:o.eye, wv=clamp(o.wave||0), sw=o.sway||0;
  const SK='#FFD8B5', HR='#8B5A2B', DR='#5B8DEF', DD='#4673D6';
  const eye=x=>o.asleep
    ?`<path d="M${x-7},-152 Q${x},-145 ${x+7},-152" stroke="#3a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(${x},-153) scale(1,${e})"><circle r="6.5" fill="#2b1d12"/><circle cx="2.2" cy="-2.3" r="2.3" fill="#fff"/></g>`;
  const armR=lerp(20,-130,wv);
  return `
  <rect x="-20" y="-44" width="11" height="40" rx="5" fill="${SK}"/><rect x="9" y="-44" width="11" height="40" rx="5" fill="${SK}"/>
  <ellipse cx="-16" cy="-5" rx="15" ry="8" fill="#C2185B"/><ellipse cx="16" cy="-5" rx="15" ry="8" fill="#C2185B"/>
  <g transform="rotate(-20 -26 -108)"><rect x="-33" y="-110" width="13" height="52" rx="6.5" fill="${SK}"/></g>
  <g transform="rotate(${armR} 26 -108)"><rect x="20" y="-110" width="13" height="52" rx="6.5" fill="${SK}"/><circle cx="26.5" cy="-58" r="8" fill="${SK}"/></g>
  <path d="M-24,-118 Q0,-126 24,-118 L50,-44 Q0,-30 -50,-44 Z" fill="${DR}"/>
  <path d="M-48,-48 Q0,-36 48,-48 L50,-44 Q0,-30 -50,-44 Z" fill="${DD}"/>
  <circle cx="-12" cy="-74" r="4" fill="#fff" opacity=".8"/><circle cx="14" cy="-62" r="4" fill="#fff" opacity=".8"/><circle cx="2" cy="-90" r="4" fill="#fff" opacity=".8"/>
  <path d="M-16,-121 Q0,-108 16,-121 Q0,-112 -16,-121 Z" fill="#fff"/><ellipse cx="0" cy="-119" rx="18" ry="6" fill="#fff"/>
  <g transform="rotate(${sw} 0 -125)">
  <circle cx="-46" cy="-150" r="16" fill="${HR}"/><circle cx="46" cy="-150" r="16" fill="${HR}"/>
  <circle cx="-36" cy="-164" r="7" fill="#FF7FB0"/><circle cx="36" cy="-164" r="7" fill="#FF7FB0"/>
  <circle cx="0" cy="-158" r="42" fill="${SK}"/>
  <path d="M-43,-160 Q-44,-206 0,-204 Q44,-206 43,-160 Q30,-186 8,-180 Q-2,-192 -10,-180 Q-30,-186 -43,-160 Z" fill="${HR}"/>
  ${eye(-15)}${eye(15)}
  <path d="M-9,-136 Q0,-128 9,-136" stroke="#B5523B" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <circle cx="-26" cy="-140" r="7.5" fill="#FF9AA2" opacity=".75"/><circle cx="26" cy="-140" r="7.5" fill="#FF9AA2" opacity=".75"/>
  </g>`;
}
// lamb({eye, asleep, fluff, ear}): fluffy white lamb facing right, origin at its feet (about 150 tall,
// 170 wide). fluff = 0..1 puffs the fleece out a little (use it for a happy shake), ear = ear flick in degrees.
function lamb(o={}){
  const e=o.eye==null?1:o.eye, f=1+.06*(o.fluff||0), er=o.ear||0;
  const W='#FFFFFF', S='#EFE9E1', FC='#F4DCC8', LG='#7A6670';
  const puff=[[-50,-70,24],[-26,-92,26],[4,-98,26],[32,-88,24],[48,-64,22],[30,-40,24],[0,-36,26],[-30,-40,24],[-56,-48,20],[-4,-66,34]];
  let fl='';puff.forEach(([x,y,r])=>{fl+=`<circle cx="${x}" cy="${y}" r="${r+3}" fill="${S}"/>`;});
  puff.forEach(([x,y,r])=>{fl+=`<circle cx="${x}" cy="${y-2}" r="${r}" fill="${W}"/>`;});
  const eye=o.asleep
    ?`<path d="M64,-116 Q71,-110 78,-116" stroke="#3a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(71,-117) scale(1,${e})"><circle r="6.5" fill="#2b1d12"/><circle cx="2.2" cy="-2.3" r="2.3" fill="#fff"/></g>`;
  return `
  <rect x="-40" y="-40" width="12" height="40" rx="6" fill="${LG}"/><rect x="-18" y="-40" width="12" height="40" rx="6" fill="${LG}"/>
  <rect x="14" y="-40" width="12" height="40" rx="6" fill="${LG}"/><rect x="34" y="-40" width="12" height="40" rx="6" fill="${LG}"/>
  <circle cx="-72" cy="-74" r="12" fill="${W}"/>
  <g transform="translate(0,-66) scale(${f}) translate(0,66)">${fl}</g>
  <g transform="rotate(${-er} 44 -112)"><ellipse cx="34" cy="-110" rx="22" ry="10" fill="${FC}" transform="rotate(25 34 -110)"/><ellipse cx="34" cy="-110" rx="13" ry="5" fill="#FFB3C7" transform="rotate(25 34 -110)"/></g>
  <ellipse cx="70" cy="-108" rx="32" ry="30" fill="${FC}"/>
  <circle cx="56" cy="-136" r="13" fill="${W}"/><circle cx="72" cy="-140" r="13" fill="${W}"/><circle cx="86" cy="-132" r="11" fill="${W}"/>
  ${eye}
  <ellipse cx="96" cy="-100" rx="5" ry="3.5" fill="#C98A8A"/>
  <path d="M84,-90 Q90,-85 96,-91" stroke="#9a6a6a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="66" cy="-96" r="7" fill="#FF9AA2" opacity=".75"/>`;
}
// snowflake(x,y,s,rot,o): soft six-armed white snowflake centred at (x,y), about 36 wide at s=1
function snowflake(x,y,s=1,rot=0,op=1){
  let d='';for(let k=0;k<6;k++){const a=k*Math.PI/3,c=Math.cos(a),sn=Math.sin(a);
    d+=`M0,0 L${(c*18).toFixed(1)},${(sn*18).toFixed(1)} M${(c*10-sn*5).toFixed(1)},${(sn*10+c*5).toFixed(1)} L${(c*12).toFixed(1)},${(sn*12).toFixed(1)} L${(c*10+sn*5).toFixed(1)},${(sn*10-c*5).toFixed(1)} `;}
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" opacity="${op}"><path d="${d}" stroke="#8CCBF2" stroke-width="7" stroke-linecap="round" fill="none"/><circle r="6" fill="#8CCBF2"/><path d="${d}" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/><circle r="4" fill="#fff"/></g>`;
}

/* ---------- toy blocks (episode 28) ---------- */
// toyBlock(x,y,col,rot,s): wooden toy block, 64 x 64 at s=1, origin at the middle of its bottom edge
// (so a block standing on the ground has y=520). rot turns it around its own centre.
// BLOCKS = six bright block colours.
const BLOCKS=['#FF5D5D','#FF9F1C','#FFD93B','#5CC85A','#3FA9F5','#7B5CFF'];
function toyBlock(x,y,col,rot=0,s=1){
  return `<g transform="translate(${x},${y-32*s}) rotate(${rot}) scale(${s})">
  <rect x="-32" y="-32" width="64" height="64" rx="10" fill="${mix(col,'#000000',.18)}"/>
  <rect x="-32" y="-32" width="64" height="58" rx="10" fill="${col}"/>
  <circle r="15" fill="#fff" opacity=".45"/><circle r="8" fill="#fff" opacity=".7"/>
  <rect x="-24" y="-26" width="18" height="6" rx="3" fill="#fff" opacity=".45"/></g>`;
}

/* ---------- letters U to Z (episode 29) ---------- */
// umbrella(x,y,s,open,rot): red and white striped umbrella, origin at the bottom of its curved handle
// (about 250 wide and 250 tall at s=1, open 1). The canopy top is at y-250*s, its rim at about y-170*s.
// open = 0..1 how far the canopy is spread. rot tilts it in degrees about the handle.
// Held by Lulu (scale .85 at x): umbrella(x+30, 520-62, .95, 1) puts the canopy just over her head.
function umbrella(x,y,s=1,op=1,rot=0){
  const w=lerp(30,125,clamp(op)), cy=-170, top=-250, q=w/2;
  let D=`M${-w},${cy} Q${-w},${top} 0,${top} Q${w},${top} ${w},${cy}`;
  for(let k=0;k<4;k++){const x0=w-k*q;D+=` Q${x0-q/2},${cy-18} ${x0-q},${cy}`;}
  D+=' Z';
  const wedge=(a,b)=>`<path d="M0,${top-10} L${a},${cy+10} L${b},${cy+10} Z" fill="#fff"/>`;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <path d="M0,${cy} L0,-14 Q0,0 -14,0 Q-26,0 -26,-12" stroke="#7A4B21" stroke-width="8" fill="none" stroke-linecap="round"/>
  <clipPath id="umbclip"><path d="${D}"/></clipPath>
  <path d="${D}" fill="#E63946"/>
  <g clip-path="url(#umbclip)">${wedge(-w,-q)}${wedge(0,q)}</g>
  <circle cx="0" cy="${top-6}" r="8" fill="#FFD23F"/>
  <ellipse cx="${-w*.5}" cy="${top+36}" rx="${w*.1+2}" ry="7" fill="#fff" opacity=".35" transform="rotate(-35 ${-w*.5} ${top+36})"/></g>`;
}
// vase(x,y,s,t): round blue vase with three flowers in it, standing on the ground, origin at its bottom
// (about 140 wide and 270 tall with the flowers at s=1; the vase alone is 130 tall)
function vase(x,y,s=1,t=0){
  return `<g transform="translate(${x},${y}) scale(${s})">
  ${flower(-26,-110,120,'#FF7FB0',t,0,.8)}${flower(28,-110,130,'#FFD23F',t,1,.8,'#FF8C1A')}${flower(0,-116,165,'#B58CFF',t,2,.8)}
  <path d="M-28,-130 L28,-130 L24,-104 Q66,-80 64,-42 Q60,0 0,0 Q-60,0 -64,-42 Q-66,-80 -24,-104 Z" fill="#5B8DEF"/>
  <ellipse cx="0" cy="-130" rx="32" ry="8" fill="#4673D6"/>
  <path d="M-58,-54 Q0,-36 58,-54" stroke="#FFD23F" stroke-width="9" fill="none" stroke-linecap="round"/>
  <ellipse cx="-36" cy="-74" rx="9" ry="20" fill="#fff" opacity=".35" transform="rotate(25 -36 -74)"/></g>`;
}
// watermelon(x,y,s): big half-moon slice of watermelon standing on its flat edge, origin at the middle of
// the flat edge (about 260 wide and 135 tall at s=1). Dark seeds, green rind.
function watermelon(x,y,s=1){
  const seeds=[[-62,-40],[-30,-70],[0,-48],[30,-70],[62,-40],[-14,-92],[16,-92]];
  let sd='';seeds.forEach(([a,b])=>{sd+=`<ellipse cx="${a}" cy="${b}" rx="5" ry="9" fill="#2b1d12" transform="rotate(${a*.5} ${a} ${b})"/>`;});
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-130,0 A130,130 0 0 1 130,0 Z" fill="#3FA34D"/>
  <path d="M-118,0 A118,118 0 0 1 118,0 Z" fill="#E8F5C8"/>
  <path d="M-108,0 A108,108 0 0 1 108,0 Z" fill="#FF5D6C"/>
  <rect x="-130" y="-8" width="260" height="8" fill="#E04A5A"/>
  ${sd}<ellipse cx="-56" cy="-76" rx="10" ry="22" fill="#fff" opacity=".3" transform="rotate(-40 -56 -76)"/></g>`;
}
// xylophone(x,y,s,hit,t): toy xylophone with six rainbow bars on a wooden frame, standing on the ground,
// origin at the middle of its bottom (about 330 wide and 110 tall at s=1). hit = index of the bar
// that is bouncing (or -1), t = time since it was hit (seconds). The bar centres are at
// x + (-125 + k*50)*s, y - 72*s. xyloMallet(x,y,s,rot) draws a little mallet whose head is at (x,y).
function xylophone(x,y,s=1,hit=-1,ht=0){
  let b='';
  BLOCKS.forEach((c,k)=>{const h=110-k*12, bx=-125+k*50, d=k===hit?-10*Math.exp(-ht*7)*Math.cos(ht*30):0;
    b+=`<g transform="translate(0,${d})"><rect x="${bx-20}" y="${-72-h/2}" width="40" height="${h}" rx="10" fill="${c}"/>
    <circle cx="${bx}" cy="${-72-h/2+12}" r="4.5" fill="#fff" opacity=".8"/><circle cx="${bx}" cy="${-72+h/2-12}" r="4.5" fill="#fff" opacity=".8"/>
    <rect x="${bx-13}" y="${-72-h/2+22}" width="7" height="${h-44}" rx="3.5" fill="#fff" opacity=".35"/></g>`;});
  return `<g transform="translate(${x},${y}) scale(${s})">
  <rect x="-155" y="-28" width="16" height="28" rx="6" fill="#A8672E"/><rect x="139" y="-28" width="16" height="28" rx="6" fill="#A8672E"/>
  <path d="M-160,-100 L160,-86 L160,-74 L-160,-86 Z" fill="#C98545"/>
  <path d="M-160,-58 L160,-64 L160,-52 L-160,-46 Z" fill="#C98545"/>
  <rect x="-165" y="-40" width="330" height="16" rx="8" fill="#A8672E"/>
  ${b}</g>`;
}
function xyloMallet(x,y,s=1,rot=0){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-5" y="0" width="10" height="110" rx="5" fill="#C98545"/><circle cx="0" cy="0" r="16" fill="#FF5D8F"/><circle cx="-5" cy="-5" r="5" fill="#fff" opacity=".5"/></g>`;
}
// yogurt(x,y,s): pot of pink strawberry yogurt with a spoon and a strawberry on top, standing on the
// ground, origin at the bottom of the pot (about 150 wide and 220 tall with the spoon at s=1)
function yogurt(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M20,-120 L52,-214" stroke="#B8C4D6" stroke-width="10" stroke-linecap="round"/><ellipse cx="56" cy="-222" rx="13" ry="18" fill="#B8C4D6" transform="rotate(20 56 -222)"/>
  <path d="M-62,-130 Q-64,-160 -30,-162 Q0,-178 30,-162 Q64,-160 62,-130 Z" fill="#FFC2D4"/>
  <path d="M-12,-166 Q-24,-150 -4,-140 Q16,-150 6,-166 Z" fill="#E63946"/><path d="M-12,-166 Q-4,-176 6,-166 Q-2,-170 -12,-166Z" fill="#3FA34D"/>
  <circle cx="-6" cy="-156" r="1.8" fill="#FFE785"/><circle cx="2" cy="-150" r="1.8" fill="#FFE785"/>
  <path d="M-66,-132 L66,-132 L52,-6 Q51,0 44,0 L-44,0 Q-51,0 -52,-6 Z" fill="#fff"/>
  <path d="M-70,-140 L70,-140 L68,-126 L-68,-126 Z" fill="#FF7FB0"/>
  <path d="M-60,-76 L60,-76 L57,-44 L-57,-44 Z" fill="#FF7FB0"/>
  <circle cx="-22" cy="-60" r="7" fill="#fff"/><circle cx="0" cy="-60" r="7" fill="#fff"/><circle cx="22" cy="-60" r="7" fill="#fff"/>
  <rect x="-44" y="-118" width="10" height="34" rx="5" fill="#EDE7F0"/></g>`;
}
// stripe patterns for zebra({v}): every zebra has its own stripes, so pass a different v for each zebra on screen
const ZEBRA_STRIPES=[
  '<path d="M-70,-160 Q-80,-120 -64,-74"/><path d="M-40,-160 Q-50,-120 -36,-86"/><path d="M-10,-160 Q-20,-124 -8,-92"/><path d="M20,-160 Q12,-126 22,-96"/><path d="M48,-160 Q40,-130 50,-104"/>',
  '<path d="M-74,-160 Q-62,-118 -76,-76"/><path d="M-46,-160 Q-34,-124 -48,-88"/><path d="M-16,-162 Q-6,-130 -20,-104"/><path d="M-4,-70 Q4,-84 -2,-96"/><path d="M26,-160 Q36,-130 24,-100"/><path d="M54,-158 Q60,-136 52,-112"/>',
  '<path d="M-66,-160 Q-84,-124 -60,-78"/><path d="M-30,-160 Q-44,-124 -28,-84"/><path d="M4,-162 Q-10,-128 6,-90"/><path d="M36,-160 Q28,-134 40,-106"/><path d="M-50,-74 Q-46,-90 -52,-100"/>'
];
// zebra({eye, step, tail, nod, v}): friendly little zebra facing right, origin at its feet (about 210 tall
// to the ears and 200 wide at s=1). step = walking phase in radians (legs swing), tail = -1..1 tail swish,
// nod = head nod in degrees, v = stripe pattern (0, 1 or 2).
function zebra(o={}){
  const e=o.eye==null?1:o.eye, st=o.step||0, tl=o.tail||0, nd=o.nod||0;
  const W='#FFFFFF', K='#2D2A3A';
  const leg=(lx,ph)=>{const a=st?10*Math.sin(st+ph):0;
    return `<g transform="rotate(${a} ${lx} -78)"><rect x="${lx-9}" y="-84" width="18" height="78" rx="8" fill="${W}"/>
    <rect x="${lx-9}" y="-50" width="18" height="7" fill="${K}"/><rect x="${lx-9}" y="-30" width="18" height="6" fill="${K}"/>
    <rect x="${lx-10}" y="-14" width="20" height="14" rx="5" fill="${K}"/></g>`;};
  const eye=`<g transform="translate(104,-176) scale(1,${e})"><circle r="7" fill="#2b1d12"/><circle cx="2.4" cy="-2.5" r="2.5" fill="#fff"/></g>`;
  return `
  ${leg(-52,Math.PI)}${leg(34,0)}
  <g transform="rotate(${tl*14} -82 -112)"><path d="M-82,-112 Q-104,-96 -104,-66" stroke="${W}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="-104" cy="-58" rx="9" ry="15" fill="${K}"/></g>
  <clipPath id="zbody"><ellipse cx="-8" cy="-110" rx="84" ry="46"/></clipPath>
  <ellipse cx="-8" cy="-110" rx="84" ry="46" fill="${W}"/>
  <g clip-path="url(#zbody)" stroke="${K}" stroke-width="11" fill="none" stroke-linecap="round">${ZEBRA_STRIPES[(o.v||0)%ZEBRA_STRIPES.length]}</g>
  ${leg(-34,0)}${leg(52,Math.PI)}
  <g transform="rotate(${nd} 54 -130)">
  <path d="M40,-140 Q50,-196 82,-196 L96,-160 Q74,-136 70,-110 Z" fill="${W}"/>
  <path d="M52,-150 L66,-156 M50,-132 L66,-136 M58,-170 L72,-172" stroke="${K}" stroke-width="9" stroke-linecap="round"/>
  <path d="M44,-150 Q40,-196 76,-210 Q66,-190 64,-176 Q56,-166 52,-140 Z" fill="${K}"/>
  <ellipse cx="78" cy="-222" rx="8" ry="18" fill="${W}" transform="rotate(-20 78 -222)"/><ellipse cx="78" cy="-221" rx="3.5" ry="10" fill="#FFB3C7" transform="rotate(-20 78 -221)"/>
  <ellipse cx="104" cy="-178" rx="34" ry="30" fill="${W}"/>
  <path d="M86,-202 Q96,-196 98,-186 M110,-206 Q114,-200 114,-192" stroke="${K}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="134" cy="-160" rx="22" ry="18" fill="#7A6E86"/>
  <ellipse cx="142" cy="-164" rx="3.5" ry="2.5" fill="#2b1d12"/>
  <path d="M124,-148 Q132,-144 140,-149" stroke="#2b1d12" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${eye}<circle cx="104" cy="-160" r="7" fill="#FF9AA2" opacity=".75"/></g>`;
}

/* ---------- picnic (episode 31) ---------- */
// picnicBlanket(x,y,u): red and white checked blanket lying on the grass, seen in perspective.
// (x,y) = middle of its front edge; back edge 100 higher. About 960 wide at the front, 840 at the back.
// u = 0..1 unfolds it sideways from the middle (1 = fully open). Characters stand on it at y=520.
function picnicBlanket(x,y,u=1){
  if(u<=0)return '';
  const R=4,C=10,fw=480*u,bw=420*u,h=100;let s='';
  const pt=(c,r)=>{const v=r/R, hw=lerp(bw,fw,v);return [x-hw+2*hw*c/C, y-h+h*v];};
  s+=`<path d="M${x-fw},${y} L${x-bw},${y-h} L${x+bw},${y-h} L${x+fw},${y} Z" fill="#FFF6EC"/>`;
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){if((r+c)%2)continue;
    const a=pt(c,r),b=pt(c+1,r),d=pt(c+1,r+1),e=pt(c,r+1);
    s+=`<path d="M${a[0]},${a[1]} L${b[0]},${b[1]} L${d[0]},${d[1]} L${e[0]},${e[1]} Z" fill="#F0535E"/>`;}
  s+=`<path d="M${x-fw},${y} L${x+fw},${y} L${x+fw-4},${y+10} L${x-fw+4},${y+10} Z" fill="#C93C4A"/>`;
  return s;
}
// picnicBasket(x,y,s,lid): woven picnic basket with a handle, origin at the middle of its bottom
// (about 150 wide and 140 tall with the handle at s=1). lid = 0..1 how far the lid is lifted open.
function picnicBasket(x,y,s=1,lid=0){
  let weave='';for(let k=0;k<4;k++)weave+=`<path d="M-66,${-16-k*16} L66,${-16-k*16}" stroke="#B9783A" stroke-width="4"/>`;
  for(let k=-2;k<=2;k++)weave+=`<path d="M${k*26},-4 L${k*28},-68" stroke="#B9783A" stroke-width="3" opacity=".7"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-52,-72 Q0,-150 52,-72" stroke="#A86A30" stroke-width="12" fill="none" stroke-linecap="round"/>
  <path d="M-74,-72 L74,-72 L62,-4 Q60,0 54,0 L-54,0 Q-60,0 -62,-4 Z" fill="#D9984F"/>
  ${weave}
  <g transform="rotate(${-40*lid} -76 -72)"><rect x="-78" y="-84" width="156" height="16" rx="7" fill="#C2803F"/>
  <path d="M-60,-84 L-30,-84 L-30,-68 L-60,-68 Z M0,-84 L30,-84 L30,-68 L0,-68 Z" fill="#F0535E"/></g></g>`;
}

/* ---------- more opposites (episode 32) ---------- */
// glass(x,y,s,f): clear drinking glass, origin at the middle of its bottom (about 105 wide and 170 tall at s=1).
// f = 0..1 how full of orange juice it is (0 = empty, 1 = full).
function glass(x,y,s=1,f=1){
  const top=-4-126*clamp(f), hw=yy=>lerp(42,51,-yy/170);
  const juiceD=f>0?`<path d="M${-hw(top)},${top} L${hw(top)},${top} L42,-6 Q41,-2 36,-2 L-36,-2 Q-41,-2 -42,-6 Z" fill="#FFA62B"/>
  <path d="M${-hw(top)},${top} L${hw(top)},${top} L${hw(top+10)},${top+10} L${-hw(top+10)},${top+10} Z" fill="#FFC15E"/>`:'';
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-52,-170 L52,-170 L42,-4 Q41,0 36,0 L-36,0 Q-41,0 -42,-4 Z" fill="#DFF4FF" opacity=".8"/>
  ${juiceD}
  <ellipse cx="0" cy="-170" rx="52" ry="7" fill="none" stroke="#fff" stroke-width="4" opacity=".9"/>
  <path d="M-36,-150 L-28,-20" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/></g>`;
}
// boxBack(x,y,s) and boxFront(x,y,s): open cardboard box, origin at the middle of its bottom
// (about 230 wide and 130 tall at s=1, flaps reach about 40 higher). Draw boxBack, then a character
// standing in it at the same (x,y), then boxFront: the front hides the character's lower 120*s.
function boxBack(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-96,-150 L96,-150 L84,-170 L-84,-170 Z" fill="#B98250"/>
  <path d="M-100,-128 L100,-128 L96,-150 L-96,-150 Z" fill="#8A5A30"/></g>`;
}
function boxFront(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-100,-128 L-140,-160 L-128,-100 Z" fill="#C99360"/><path d="M100,-128 L140,-160 L128,-100 Z" fill="#C99360"/>
  <rect x="-104" y="-128" width="208" height="128" rx="6" fill="#D9A26A"/>
  <rect x="-104" y="-128" width="208" height="14" fill="#C99360"/>
  <rect x="-18" y="-114" width="36" height="114" fill="#E8C08A" opacity=".7"/></g>`;
}

/* ---------- soap bubbles (episode 34) ---------- */
// soapBubble(x,y,r,o,h): shiny soap bubble centred at (x,y), radius r, with a soft pink / blue / yellow
// shimmer on its rim. o = opacity, h = shimmer phase (pass t plus a different offset per bubble so they swirl).
function soapBubble(x,y,r,o=1,h=0){
  const rr=r*.82, a0=h*35;
  const arcP=(a,b)=>{const A=(a0+a)*Math.PI/180,B=(a0+b)*Math.PI/180;
    return `M${(rr*Math.cos(A)).toFixed(1)},${(rr*Math.sin(A)).toFixed(1)} A${rr},${rr} 0 0 1 ${(rr*Math.cos(B)).toFixed(1)},${(rr*Math.sin(B)).toFixed(1)}`;};
  const sw=Math.max(2,r*.1);
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})" opacity="${o}">
  <circle r="${r}" fill="#CFEFFF" opacity=".4"/>
  <circle r="${r+1}" fill="none" stroke="#7CC4EE" stroke-width="${Math.max(1.5,r*.05)}" opacity=".8"/>
  <path d="${arcP(20,110)}" stroke="#FF8FD0" stroke-width="${sw}" fill="none" stroke-linecap="round" opacity=".75"/>
  <path d="${arcP(140,215)}" stroke="#6CC8FF" stroke-width="${sw}" fill="none" stroke-linecap="round" opacity=".75"/>
  <path d="${arcP(250,320)}" stroke="#FFD95A" stroke-width="${sw}" fill="none" stroke-linecap="round" opacity=".8"/>
  <circle r="${r}" fill="none" stroke="#fff" stroke-width="${Math.max(2,r*.06)}" opacity=".95"/>
  <ellipse cx="${-r*.4}" cy="${-r*.42}" rx="${r*.22}" ry="${r*.12}" transform="rotate(-40 ${-r*.4} ${-r*.42})" fill="#fff"/>
  <circle cx="${r*.45}" cy="${r*.42}" r="${r*.07}" fill="#fff" opacity=".8"/></g>`;
}
// bubblePop(x,y,r,u): a bubble of radius r bursting at (x,y); u = 0..1 time since the pop (draw nothing after 1).
// Eight tiny drops fly out and fade, with a soft ring.
function bubblePop(x,y,r,u){
  if(u<=0||u>=1)return '';
  const q=eout(u), o=1-u;let s=`<circle cx="${x}" cy="${y}" r="${r*(1+.5*q)}" fill="none" stroke="#fff" stroke-width="3" opacity="${o*.7}"/>`;
  for(let k=0;k<8;k++){const a=k*Math.PI/4+.3, d=r*(.9+.9*q);
    s+=`<circle cx="${(x+Math.cos(a)*d).toFixed(1)}" cy="${(y+Math.sin(a)*d).toFixed(1)}" r="${(5*(1-.5*u)).toFixed(1)}" fill="${['#FF8FD0','#6CC8FF','#FFD95A','#fff'][k%4]}" opacity="${o}"/>`;}
  return s;
}
// bubbleWand(x,y,s,rot): toy bubble wand, origin at the centre of its ring (ring radius 28 at s=1),
// a purple handle about 120 long hangs below it. rot turns it about the ring centre (positive = clockwise).
function bubbleWand(x,y,s=1,rot=0){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <rect x="-5" y="26" width="10" height="122" rx="5" fill="#7B5CFF"/>
  <rect x="-7" y="112" width="14" height="40" rx="7" fill="#5B3FD9"/>
  <circle r="20" fill="#EAF8FF" opacity=".45"/>
  <circle r="24" fill="none" stroke="#FF5D8F" stroke-width="8"/></g>`;
}

/* ---------- ladybird from above, aphid and plant stem (episode 36) ---------- */
// ladybirdTop({eye, open, flap, walk}): friendly ladybird seen from above, head at the top, origin at the
// centre of its body (about 230 wide with legs, 230 tall with antennae at s=1). Shows all six legs.
// open = 0..1 the two halves of the hard red shell swing up and thin see-through wings unfold;
// flap = 0..1 wing beat (use .5+.5*Math.sin(t*k)); walk = leg wiggle (-1..1, use Math.sin(t*k)).
// leg points [hip x, hip y, knee x, knee y, foot x, foot y] for the left side (mirrored on the right); feet at y -78, 14, 92
const LADYBIRD_LEGS=[[38,-32,80,-48,96,-78],[44,4,88,0,106,14],[40,38,78,60,90,92]];
function ladybirdTop(o={}){
  const e=o.eye==null?1:o.eye, op=o.open||0, fl=o.flap==null?1:o.flap, wk=o.walk||0, D='#2b2b3a';
  let legs='';
  LADYBIRD_LEGS.forEach((L,k)=>{const d=(k%2?-1:1)*wk*7;
    [-1,1].forEach(s=>{const q=s<0?d:-d;
      legs+=`<path d="M${s*L[0]},${L[1]} L${s*L[2]},${L[3]+q} L${s*L[4]},${L[5]+q}" stroke="${D}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;});});
  let wings='';
  if(op>0){const L=op*(.75+.25*fl);
    const w=s=>`<g transform="rotate(${-s*(14*fl-6)} ${s*10} -30) scale(${L})"><path d="M${s*10},-30 C${s*90},-60 ${s*170},-10 ${s*160},60 C${s*150},116 ${s*60},96 ${s*10},-30Z" fill="#CFE6FA" opacity=".92"/><path d="M${s*14},-24 Q${s*100},-6 ${s*148},56 M${s*14},-24 Q${s*70},30 ${s*84},92" stroke="#8DB6D9" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
    wings=w(-1)+w(1);}
  const half=s=>{const sp=s<0?[[-30,-14,11],[-34,34,10],[-14,56,8]]:[[30,-14,11],[34,34,10],[14,56,8]];
    return `<g transform="rotate(${-s*op*40} 0 -42)"><path d="M0,-50 C${s*84},-54 ${s*84},78 0,78 Z" fill="#E63946"/>
    ${sp.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${D}"/>`).join('')}
    ${s<0?'<ellipse cx="-34" cy="-28" rx="14" ry="7" fill="#fff" opacity=".35" transform="rotate(-50 -34 -28)"/>':''}</g>`;};
  const eye=x=>`<g transform="translate(${x},-80) scale(1,${e})"><circle r="8" fill="#fff"/><circle cx="1" cy="1" r="5" fill="#14141f"/><circle cx="2.6" cy="-1" r="1.8" fill="#fff"/></g>`;
  return `${legs}${wings}
  <ellipse cx="0" cy="16" rx="50" ry="58" fill="${D}"/>
  ${half(-1)}${half(1)}
  ${op<.05?`<path d="M0,-48 V76" stroke="${D}" stroke-width="4"/>`:''}
  <path d="M-12,-98 Q-20,-118 -32,-126 M12,-98 Q20,-118 32,-126" stroke="${D}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="-32" cy="-126" r="6" fill="${D}"/><circle cx="32" cy="-126" r="6" fill="${D}"/>
  <ellipse cx="0" cy="-58" rx="40" ry="20" fill="${D}"/><ellipse cx="-24" cy="-56" rx="9" ry="6" fill="#fff"/><ellipse cx="24" cy="-56" rx="9" ry="6" fill="#fff"/>
  <circle cx="0" cy="-80" r="26" fill="${D}"/>
  ${eye(-11)}${eye(11)}
  <circle cx="-17" cy="-67" r="4.5" fill="#FF9AA2" opacity=".9"/><circle cx="17" cy="-67" r="4.5" fill="#FF9AA2" opacity=".9"/>
  <path d="M-7,-68 Q0,-62 7,-68" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
}
// aphid(x,y,s,o): tiny pale green bug sitting on a stem, facing right, origin at its feet (about 30 wide, 20 tall at s=1)
function aphid(x,y,s=1,o=1){
  if(o<=0)return '';
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}">
  <path d="M-8,-3 L-11,1 M0,-3 L0,1 M8,-3 L11,1" stroke="#5E9B3A" stroke-width="2" stroke-linecap="round"/>
  <ellipse cx="-2" cy="-10" rx="13" ry="9" fill="#A6E36B"/><circle cx="11" cy="-11" r="6" fill="#A6E36B"/>
  <circle cx="13" cy="-12" r="2" fill="#1f2d1f"/><ellipse cx="-6" cy="-14" rx="5" ry="2.5" fill="#E2F8C8" opacity=".8"/></g>`;
}
// plantStem(x0,x1,y,t): long green stem that grows up from the ground at x1 and bends over to the left at height y,
// ending at x0, with leaves that sway a little (the top of the stem is at about y-8)
function plantStem(x0,x1,y,t=0){
  let s=`<path d="M${x0},${y} Q${(x0+x1)/2},${y-14} ${x1-60},${y} Q${x1},${y} ${x1},${y+60} L${x1},522" stroke="#4CA64C" stroke-width="16" fill="none" stroke-linecap="round"/>`;
  for(let k=0;k<4;k++){const x=x0+(x1-x0)*(.12+.25*k), up=k%2?1:-1, r=up*(30+4*Math.sin(t*1.5+k));
    s+=`<ellipse cx="${x}" cy="${y+up*24}" rx="34" ry="13" fill="#5CC85A" transform="rotate(${r} ${x} ${y+up*6})"/>`;}
  return s;
}
// pumpkin(x,y,s,rot): big round orange pumpkin (no face) with a green stem, a curly vine and a leaf,
// origin at the middle of its bottom (about 230 wide and 165 tall, 200 with the stem at s=1).
// rot = rocking angle in degrees about the bottom point (use it for a wobble while it is pushed).
function pumpkin(x,y,s=1,rot=0){
  const O='#FF9A2E', D='#EE7A12', L='#FFB95C';
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <ellipse cx="0" cy="-2" rx="104" ry="12" fill="#C9600A" opacity=".35"/>
  <ellipse cx="-62" cy="-80" rx="54" ry="78" fill="${D}"/><ellipse cx="62" cy="-80" rx="54" ry="78" fill="${D}"/>
  <ellipse cx="-34" cy="-82" rx="54" ry="82" fill="${O}"/><ellipse cx="34" cy="-82" rx="54" ry="82" fill="${O}"/>
  <ellipse cx="0" cy="-83" rx="46" ry="83" fill="${L}"/>
  <ellipse cx="-4" cy="-84" rx="16" ry="66" fill="#FFCB7E" opacity=".7"/>
  <path d="M-34,-160 Q-60,-82 -34,-4 M34,-160 Q60,-82 34,-4" stroke="${D}" stroke-width="4" fill="none" opacity=".55"/>
  <path d="M-5,-158 Q-8,-182 4,-198 L16,-194 Q6,-178 9,-158 Z" fill="#5E8C2E"/>
  <path d="M10,-166 Q34,-186 46,-170 Q56,-156 70,-170" stroke="#4CA64C" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M-8,-170 Q-42,-196 -66,-176 Q-44,-160 -8,-170 Z" fill="#5CC85A"/>
  <path d="M-12,-171 Q-38,-178 -58,-176" stroke="#3F9A44" stroke-width="2.5" fill="none"/>
  </g>`;
}

/* ---------- puppy (episode 38) ---------- */
// puppy(o): little brown puppy standing on four legs, facing right, origin at its feet
// (about 200 wide and 170 tall at s=1). o.eye blink, o.tail -1..1 wag, o.ear 0..1 lifts the floppy ear,
// o.asleep closed eye.
function puppy(o={}){
  const e=o.eye==null?1:o.eye, tl=o.tail||0, er=o.ear||0;
  const B='#A86B3C', D='#7A4A26', L='#E8C49A';
  const eye=o.asleep
    ?`<path d="M58,-128 Q66,-121 74,-128" stroke="#2b1d12" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(66,-128) scale(1,${e})"><circle r="8" fill="#2b1d12"/><circle cx="2.6" cy="-2.8" r="2.8" fill="#fff"/></g>`;
  return `
  <g transform="rotate(${tl*18} -56 -78)"><path d="M-56,-78 Q-86,-92 -84,-128" stroke="${B}" stroke-width="15" fill="none" stroke-linecap="round"/>
  <circle cx="-84" cy="-130" r="8" fill="${L}"/></g>
  <rect x="-48" y="-44" width="18" height="44" rx="9" fill="${D}"/><rect x="18" y="-44" width="18" height="44" rx="9" fill="${D}"/>
  <path d="M40,-150 Q30,-176 50,-168 Z" fill="${D}"/>
  <ellipse cx="-6" cy="-64" rx="62" ry="42" fill="${B}"/>
  <ellipse cx="-30" cy="-80" rx="20" ry="14" fill="${D}" opacity=".55"/>
  <ellipse cx="6" cy="-46" rx="38" ry="20" fill="${L}"/>
  <rect x="-30" y="-40" width="18" height="40" rx="9" fill="${B}"/><rect x="34" y="-40" width="18" height="40" rx="9" fill="${B}"/>
  <ellipse cx="-21" cy="-4" rx="13" ry="7" fill="${L}"/><ellipse cx="43" cy="-4" rx="13" ry="7" fill="${L}"/>
  <circle cx="54" cy="-120" r="40" fill="${B}"/>
  <ellipse cx="82" cy="-104" rx="25" ry="18" fill="${L}"/>
  <ellipse cx="102" cy="-112" rx="9" ry="7" fill="#2b1d12"/><circle cx="99" cy="-114.5" r="2.2" fill="#fff" opacity=".7"/>
  <path d="M100,-104 Q96,-94 86,-96 M100,-104 Q102,-95 110,-97" stroke="#5a3418" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="54" cy="-102" r="8" fill="#FF9AA2" opacity=".75"/>
  ${eye}
  <g transform="rotate(${-er*25} 34 -146)"><path d="M34,-152 Q8,-150 10,-112 Q14,-90 30,-96 Q40,-120 46,-146 Z" fill="${D}"/></g>`;
}

/* ---------- puddle and splash (episode 40) ---------- */
// puddle(x,y,w,n,rip,size): flat rain puddle lying on the ground, centred at (x,y), half width w (half height w*.16).
// n = night 0..1 (darkens the water), rip = 0..1 an expanding ripple ring (pass -1 for none),
// size = 0..1 how big it is (it can grow while it rains). Draw it before the characters so their feet stand in it.
function puddle(x,y,w=170,n=0,rip=-1,size=1){
  const W=w*clamp(size);if(W<2)return '';
  let s=`<ellipse cx="${x}" cy="${y+3}" rx="${W}" ry="${W*.16}" fill="${mix('#4F9BD9','#22406A',n)}"/>
  <ellipse cx="${x-W*.04}" cy="${y}" rx="${W*.9}" ry="${W*.12}" fill="${mix('#86CDF7','#3B5F92',n)}"/>
  <ellipse cx="${x-W*.4}" cy="${y-W*.03}" rx="${W*.18}" ry="${W*.025}" fill="#fff" opacity=".55"/>`;
  if(rip>=0&&rip<1)s+=`<ellipse cx="${x}" cy="${y}" rx="${W*.15+W*.7*rip}" ry="${(W*.15+W*.7*rip)*.14}" fill="none" stroke="#fff" stroke-width="4" opacity="${(1-rip)*.8}"/>`;
  return s;
}
// splash(x,y,u,s,half): water drops flying out sideways from a puddle landing at (x,y), u = 0..1 time of the splash.
// Drops start `half` px left and right of x (use the character's half width so drops stay off its body and face)
// and fly out about 100*s px and up 40 to 75*s px. Draw it after the character that lands.
function splash(x,y,u,s=1,half=80){
  if(u<=0||u>=1)return '';let r='';
  const D=[[-1,.15,.75],[-1,.55,1],[-1,1,.6],[1,.15,.7],[1,.55,1],[1,1,.55]];
  D.forEach(([d,f,h],k)=>{const px=x+d*(half+100*s*f*eout(u)+10*s), py=y-Math.sin(Math.PI*u)*75*s*h, op=clamp((1-u)*2.5);
    r+=`<circle cx="${px}" cy="${py}" r="${(12-5*u)*s}" fill="#5BB8F5" opacity="${op}"/><circle cx="${px-3*s}" cy="${py-3*s}" r="${3.5*s}" fill="#fff" opacity="${op}"/>`;});
  return r;
}

/* ---------- elephant (episode 42) ---------- */
// elephant({eye, trunk, ear, step, tail, reach, asleep}): friendly grey elephant facing right, origin at its feet
// (about 210 tall to the top of the head and 300 wide at s=1; the body spans x -130..140).
// trunk = 0 hangs down (tip near the ground at x~160), 1 raised up and curled (tip at about (150,-245)).
// ear = -1..1 ear flap, step = walking phase in radians, tail = -1..1 swish.
// reach = extra trunk length in px when raised (to peek over a bush). The trunk tip is trunkTip(trunk, reach).
// asleep = true closes the eye (added in episode 90).
function trunkTip(u,r=0){
  return [lerp(162,150,u),lerp(-30,-246-r,u)];
}
function elephant(o={}){
  const e=o.eye==null?1:o.eye, u=clamp(o.trunk||0), er=o.ear||0, st=o.step||0, tl=o.tail||0;
  const G='#A3B1C8', D='#8B9AB3', L='#BFCADB', P='#F7B6C8', N='#F1EBDD';
  const leg=(lx,ph,c)=>{const a=st?9*Math.sin(st+ph):0;
    return `<g transform="rotate(${a} ${lx} -80)"><rect x="${lx-19}" y="-86" width="38" height="86" rx="16" fill="${c}"/>
    <ellipse cx="${lx-9}" cy="-5" rx="5" ry="4" fill="${N}"/><ellipse cx="${lx+3}" cy="-5" rx="5" ry="4" fill="${N}"/><ellipse cx="${lx+14}" cy="-5" rx="4" ry="3.5" fill="${N}"/></g>`;};
  const [tx,ty]=trunkTip(u,o.reach||0);
  const c1x=lerp(158,182,u), c1y=lerp(-96,-150-(o.reach||0)*.5,u);
  const tip=`M${tx},${ty} q${lerp(14,-14,u)},${lerp(4,-6,u)} ${lerp(14,-20,u)},${lerp(-10,14,u)}`;
  const eye=o.asleep
    ?`<path d="M97,-166 Q106,-158 115,-166" stroke="#2b1d12" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(106,-166) scale(1,${e})"><circle r="8" fill="#2b1d12"/><circle cx="2.6" cy="-2.8" r="2.8" fill="#fff"/></g>`;
  return `
  ${leg(-80,Math.PI,D)}${leg(30,0,D)}
  <g transform="rotate(${tl*16} -118 -118)"><path d="M-118,-118 Q-138,-100 -134,-70" stroke="${D}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="-134" cy="-64" rx="7" ry="11" fill="#6E7C95"/></g>
  <ellipse cx="-20" cy="-112" rx="104" ry="70" fill="${G}"/>
  <ellipse cx="-12" cy="-74" rx="72" ry="24" fill="${L}" opacity=".7"/>
  ${leg(-52,0,G)}${leg(58,Math.PI,G)}
  <circle cx="88" cy="-150" r="58" fill="${G}"/>
  <path d="M106,-104 Q114,-96 122,-104" stroke="#5d6a80" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M128,-132 Q${c1x},${c1y} ${tx},${ty}" stroke="${G}" stroke-width="30" fill="none" stroke-linecap="round"/>
  <path d="${tip}" stroke="${G}" stroke-width="20" fill="none" stroke-linecap="round"/>
  <path d="M138,-118 l10,3 M142,-100 l11,2" stroke="${D}" stroke-width="3" stroke-linecap="round" opacity="${1-u}"/>
  <circle cx="110" cy="-138" r="8" fill="#FF9AA2" opacity=".75"/>
  ${eye}
  <g transform="rotate(${er*12} 70 -186)"><ellipse cx="46" cy="-146" rx="44" ry="58" fill="${D}"/><ellipse cx="44" cy="-144" rx="30" ry="42" fill="${P}"/></g>`;
}

/* ---------- snowman (episode 43) ---------- */
// snowman({eye, arm, asleep}): friendly little snowman facing the viewer, origin at the bottom of the snow
// (about 250 tall and 210 wide with the stick arms at s=1). arm = 0..1 lifts the right stick arm (viewer's right)
// to wave; eye = blink. Red scarf, orange carrot nose pointing right, three dark buttons.
// o.noNose (episode 189): draw the snowman without his carrot nose (use noseCarrot for a loose one).
function snowman(o={}){
  const e=o.eye==null?1:o.eye, a=-(o.arm||0)*40;
  const eye=x=>o.asleep
    ?`<path d="M${x-7},-224 Q${x},-217 ${x+7},-224" stroke="#2b2b3a" stroke-width="4" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(${x},-224) scale(1,${e})"><circle r="6.5" fill="#2b2b3a"/><circle cx="2" cy="-2.4" r="2.2" fill="#fff"/></g>`;
  return `
  <ellipse cx="0" cy="-4" rx="70" ry="10" fill="#DCE8F2"/>
  <path d="M-40,-148 L-100,-180 M-78,-168 L-92,-190" stroke="#7A4B21" stroke-width="7" fill="none" stroke-linecap="round"/>
  <g transform="rotate(${a} 40 -148)"><path d="M40,-148 L100,-180 M78,-168 L92,-190" stroke="#7A4B21" stroke-width="7" fill="none" stroke-linecap="round"/></g>
  <circle cx="0" cy="-62" r="62" fill="#fff"/><ellipse cx="-18" cy="-80" rx="30" ry="22" fill="#F4F9FF"/>
  <circle cx="0" cy="-152" r="45" fill="#fff"/>
  <circle cx="0" cy="-222" r="34" fill="#fff"/>
  <path d="M-34,-196 Q0,-182 34,-196 L34,-184 Q0,-170 -34,-184 Z" fill="#E63946"/>
  <path d="M14,-186 L30,-140 L44,-146 L26,-186 Z" fill="#E63946"/><path d="M20,-170 L40,-170" stroke="#FFD23F" stroke-width="4"/>
  <circle cx="0" cy="-150" r="5.5" fill="#2b2b3a"/><circle cx="0" cy="-128" r="5.5" fill="#2b2b3a"/><circle cx="0" cy="-80" r="6" fill="#2b2b3a"/><circle cx="0" cy="-54" r="6" fill="#2b2b3a"/>
  ${eye(-12)}${eye(12)}
  ${o.noNose?'':'<path d="M-2,-216 L28,-211 L-2,-206 Z" fill="#FF8C1A"/>'}
  <path d="M-11,-203 Q0,-196 11,-203" stroke="#2b2b3a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <circle cx="-22" cy="-210" r="6" fill="#FF9AA2" opacity=".75"/><circle cx="22" cy="-210" r="6" fill="#FF9AA2" opacity=".75"/>`;
}

/* ---------- little stick for nest building (episode 45) ---------- */
// stick(x,y,s,rot): small brown twig with a little fork and one leaf, centred at (x,y),
// about 80 wide and 26 tall at s=1. rot turns it about its centre. Lying on the ground: y = 514.
function stick(x,y,s=1,rot=0){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <path d="M-40,4 Q0,-6 40,2" stroke="#8B5A2B" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M8,-1 L24,-16" stroke="#8B5A2B" stroke-width="5" fill="none" stroke-linecap="round"/>
  <ellipse cx="30" cy="-19" rx="10" ry="5" fill="#4CB85A" transform="rotate(-30 30 -19)"/></g>`;
}

/* ---------- feather (episode 47) ---------- */
// feather(x,y,s,rot,col): soft owl feather centred at (x,y), about 120 long and 46 wide at s=1, quill
// pointing down-left at rot 0. Use it drifting down slowly (rot swinging) to show soft feathers.
function feather(x,y,s=1,rot=0,col='#C49A6C'){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <path d="M-60,22 Q-30,-6 10,-22 Q46,-34 60,-26 Q52,-6 22,10 Q-14,26 -44,24 Z" fill="${col}"/>
  <path d="M-8,-4 l-8,-10 M10,-10 l-6,-12 M28,-16 l-4,-11 M4,6 l4,10 M22,0 l6,10" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/>
  <path d="M-70,30 Q-20,6 56,-24" stroke="#8A5A33" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
}

/* ---------- farm fence and bell beam (episode 50) ---------- */
// fence(x0,x1,y,gap): low wooden farm fence standing on the ground line y (posts about 86 tall,
// two rails), from x0 to x1 with a post every `gap` px. Draw it after bg() and before the characters.
function fence(x0,x1,y=505,gap=120){
  let s=`<rect x="${x0}" y="${y-66}" width="${x1-x0}" height="14" rx="7" fill="#C68B59"/><rect x="${x0}" y="${y-34}" width="${x1-x0}" height="14" rx="7" fill="#C68B59"/>`;
  for(let x=x0+gap/2;x<x1;x+=gap)s+=`<path d="M${x-11},${y} L${x-11},${y-80} L${x},${y-90} L${x+11},${y-80} L${x+11},${y} Z" fill="#A86F42"/><rect x="${x-5}" y="${y-76}" width="4" height="70" rx="2" fill="#fff" opacity=".18"/>`;
  return s;
}
// bellBeam(x0,x1,top,bottom): two wooden posts and a beam on top (at y=top), for hanging bell()s
// from the beam (hang them at y = top + 8). The posts stand on y=bottom.
function bellBeam(x0,x1,top=50,bottom=505){
  return `<rect x="${x0-9}" y="${top}" width="18" height="${bottom-top}" rx="6" fill="#A86F42"/><rect x="${x1-9}" y="${top}" width="18" height="${bottom-top}" rx="6" fill="#A86F42"/>
  <rect x="${x0-30}" y="${top-12}" width="${x1-x0+60}" height="22" rx="11" fill="#C68B59"/>
  <circle cx="${x0}" cy="${top-1}" r="5" fill="#8B5A2B"/><circle cx="${x1}" cy="${top-1}" r="5" fill="#8B5A2B"/>`;
}

/* ---------- snowball (episode 51) ---------- */
// snowball(x,y,r,rot,n): round rolling snowball resting on the ground at (x,y) (centre at y-r), radius r.
// rot = rolling angle in degrees (little grey-blue flecks turn with it), n = night 0..1 tints it blue.
// Stack: bottom r 62, middle r 45 at y-152+45, head r 34: the same sizes as snowman() at s=1.
function snowball(x,y,r,rot=0,n=0){
  const c=mix('#FFFFFF','#C9D3F0',n*.6), sh=mix('#E3EEF8','#AEB9DE',n*.6);
  let f='';for(let k=0;k<4;k++){const a=(rot+k*90+20)*Math.PI/180, d=r*(.35+.18*(k%2));
    f+=`<circle cx="${(Math.cos(a)*d).toFixed(1)}" cy="${(Math.sin(a)*d).toFixed(1)}" r="${(r*.07+1).toFixed(1)}" fill="#B9CCE0" opacity=".8"/>`;}
  return `<g transform="translate(${x},${y-r})"><circle r="${r}" fill="${c}"/><ellipse cx="${r*.18}" cy="${r*.3}" rx="${r*.75}" ry="${r*.55}" fill="${sh}" opacity=".7"/><ellipse cx="${-r*.32}" cy="${-r*.35}" rx="${r*.3}" ry="${r*.2}" fill="#fff"/>${f}</g>`;
}

/* ---------- penguin, snow drift and snowy hills (episode 53) ---------- */
// penguin({eye, flap, asleep}): little penguin facing right, origin at its feet (about 182 tall and 130 wide at s=1).
// flap = -1..1 swings its flipper (0 = hanging down). Swimming: place(...,{rot:90}) turns it head-right
// with the tummy down; sliding on its tummy: rot 90 and lift it 60*s so the tummy touches the ground.
function penguin(o={}){
  const e=o.eye==null?1:o.eye, f=(o.flap||0)*38;
  const eye=(x,r)=>o.asleep
    ?`<path d="M${x-r},-139 Q${x},${-133} ${x+r},-139" stroke="#1d2433" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(${x},-139) scale(1,${e})"><circle r="${r}" fill="#1d2433"/><circle cx="2" cy="-2.4" r="${r*.36}" fill="#fff"/></g>`;
  return `
  <ellipse cx="-20" cy="-5" rx="21" ry="8" fill="#FF9F1C"/><ellipse cx="24" cy="-5" rx="21" ry="8" fill="#FF9F1C"/>
  <ellipse cx="0" cy="-92" rx="62" ry="90" fill="#2E3550"/>
  <ellipse cx="14" cy="-70" rx="43" ry="64" fill="#FFFFFF"/>
  <ellipse cx="24" cy="-134" rx="31" ry="25" fill="#FFFFFF"/>
  <ellipse cx="-18" cy="-150" rx="16" ry="10" fill="#4A5578" opacity=".7"/>
  <g transform="rotate(${-f} -36 -114)"><path d="M-36,-118 Q-62,-90 -60,-40 Q-44,-52 -28,-96 Z" fill="#232940"/></g>
  ${eye(14,6.5)}${eye(40,7.5)}
  <path d="M44,-129 L72,-122 L44,-114 Z" fill="#FF9F1C"/>
  <circle cx="6" cy="-120" r="7" fill="#FF9AA2" opacity=".75"/><circle cx="44" cy="-108" r="6" fill="#FF9AA2" opacity=".75"/>`;
}
// snowDrift(x,y,s): big round snow mound standing on the ground at (x,y), about 380 wide and 220 tall at s=1
// (spans x-190..x+190, y-220..y). A penguin (s .95) hides fully behind it.
function snowDrift(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-195,4 Q-200,-120 -90,-180 Q10,-236 110,-180 Q200,-120 195,4 Z" fill="#FFFFFF"/>
  <path d="M60,-190 Q170,-130 190,0 L120,4 Q140,-110 60,-190 Z" fill="#DCE9F5"/>
  <ellipse cx="-70" cy="-150" rx="50" ry="22" fill="#F4F9FF"/>
  <ellipse cx="0" cy="2" rx="200" ry="12" fill="#C9DCEE" opacity=".6"/></g>`;
}
// snowHills(u,n): the hills of bg() covered in snow; u = 0..1 how much snow, n = night 0..1. Draw right after bg().
function snowHills(u=1,n=0){
  if(u<=0)return '';
  return `<g opacity="${u}"><path d="M0,440 Q300,330 640,410 T1280,400 L1280,720 L0,720Z" fill="${mix('#EAF3FA','#8E9CC9',n)}"/><path d="M0,500 Q380,440 760,490 T1280,470 L1280,720 L0,720Z" fill="${mix('#FFFFFF','#A7B4DD',n)}"/></g>`;
}

/* ---------- birthday cake, cake slice and balloon (episode 54) ---------- */
// cake(x,y,s): round two-layer birthday cake on a plate, pink icing and a big strawberry on top,
// origin at the middle of the plate bottom (about 190 wide and 150 tall at s=1). No candles.
function cake(x,y,s=1){
  let dots='';for(let k=0;k<6;k++)dots+=`<circle cx="${-60+k*24}" cy="-30" r="5" fill="${['#FF5D8F','#19B8A6','#FFB703','#7B5CFF'][k%4]}"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="-6" rx="96" ry="10" fill="#E8EEF4"/><ellipse cx="0" cy="-9" rx="90" ry="7" fill="#FFFFFF"/>
  <rect x="-76" y="-62" width="152" height="54" rx="12" fill="#F7D9A8"/>
  <path d="M-76,-50 Q-76,-64 -62,-64 L62,-64 Q76,-64 76,-50 L76,-44 Q66,-34 56,-44 Q46,-32 34,-44 Q22,-34 10,-44 Q-2,-32 -14,-44 Q-26,-34 -38,-44 Q-50,-32 -62,-44 Q-70,-36 -76,-44 Z" fill="#FFB3C7"/>
  ${dots}
  <rect x="-52" y="-108" width="104" height="46" rx="10" fill="#F7D9A8"/>
  <path d="M-52,-98 Q-52,-110 -40,-110 L40,-110 Q52,-110 52,-98 L52,-92 Q44,-84 36,-92 Q28,-82 18,-92 Q8,-84 0,-92 Q-10,-82 -18,-92 Q-28,-84 -36,-92 Q-44,-82 -52,-92 Z" fill="#FF8FB1"/>
  <path d="M-4,-128 Q-22,-124 -18,-112 Q-10,-106 0,-108 Q10,-106 18,-112 Q22,-124 4,-128 Z" fill="#E63946"/>
  <path d="M-14,-128 Q-6,-136 0,-128 Q6,-136 14,-128 Q6,-124 0,-126 Q-6,-124 -14,-128 Z" fill="#4CAF50"/>
  <circle cx="-8" cy="-118" r="1.8" fill="#FFE58A"/><circle cx="6" cy="-116" r="1.8" fill="#FFE58A"/><circle cx="-1" cy="-112" r="1.8" fill="#FFE58A"/>
  <ellipse cx="-30" cy="-100" rx="10" ry="4" fill="#fff" opacity=".5"/></g>`;
}
// cakeSlice(x,y,s): one slice of the birthday cake on a small plate, origin at the plate bottom (about 80 wide, 70 tall).
function cakeSlice(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="-4" rx="40" ry="6" fill="#FFFFFF"/>
  <path d="M-28,-8 L28,-8 L28,-44 L-28,-56 Z" fill="#F7D9A8"/>
  <path d="M-28,-34 L28,-26" stroke="#FFB3C7" stroke-width="6"/>
  <path d="M-30,-58 L30,-46 L30,-40 Q22,-36 16,-42 Q8,-34 0,-44 Q-10,-38 -16,-48 Q-24,-42 -30,-50 Z" fill="#FF8FB1"/>
  <circle cx="2" cy="-58" r="7" fill="#E63946"/></g>`;
}
// balloon(x,y,r,col,ax,ay): party balloon with its centre at (x,y), radius r, on a curly string
// tied at (ax,ay). Draw balloons before the characters.
function balloon(x,y,r,col,ax,ay){
  const by=y+r*1.18, mx=(x+ax)/2;
  return `<path d="M${x},${by+4} Q${mx-14},${(by+ay)/2-16} ${mx},${(by+ay)/2} T${ax},${ay}" stroke="#7A7A9A" stroke-width="2.5" fill="none"/>
  <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.18}" fill="${col}"/>
  <path d="M${x-7},${by+6} L${x},${by-3} L${x+7},${by+6} Z" fill="${col}"/>
  <ellipse cx="${x-r*.35}" cy="${y-r*.45}" rx="${r*.22}" ry="${r*.34}" fill="#fff" opacity=".45" transform="rotate(-25 ${x-r*.35} ${y-r*.45})"/>`;
}

/* ---------- fruits (episode 57) ---------- */
// banana(x,y,s): curved yellow banana lying on its side, tips up, origin at the middle of its bottom
// (about 220 wide and 80 tall at s=1).
function banana(x,y,s=1){
  return `<g transform="translate(${x},${y+6*s}) scale(${s})">
  <path d="M-108,-74 Q0,62 108,-74 Q0,-12 -108,-74 Z" fill="#FFD23F"/>
  <path d="M-92,-60 Q0,30 92,-60 Q0,8 -92,-60 Z" fill="#FFE27A" opacity=".8"/>
  <path d="M-100,-62 Q0,42 100,-62" stroke="#F2B90F" stroke-width="5" fill="none" opacity=".7"/>
  <path d="M104,-72 L118,-86" stroke="#7A5A21" stroke-width="10" stroke-linecap="round"/>
  <circle cx="-108" cy="-74" r="6" fill="#5A3E1A"/></g>`;
}
// strawberry(x,y,s): red strawberry with yellow seeds and a green leafy top, origin at its bottom tip
// (about 140 wide and 170 tall at s=1).
function strawberry(x,y,s=1){
  const seeds=[[-34,-104],[0,-112],[34,-104],[-48,-78],[-16,-82],[16,-82],[48,-78],[-32,-54],[0,-56],[32,-54],[-14,-30],[14,-30]];
  let sd='';seeds.forEach(([a,b])=>{sd+=`<ellipse cx="${a}" cy="${b}" rx="3.5" ry="5.5" fill="#FFE27A"/>`;});
  let lv='';[-70,-35,0,35,70].forEach(r=>{lv+=`<ellipse cx="0" cy="-152" rx="11" ry="28" fill="#3FA34D" transform="rotate(${r+180} 0 -138)"/>`;});
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M0,0 C-40,-12 -72,-70 -66,-108 C-62,-138 -30,-146 0,-136 C30,-146 62,-138 66,-108 C72,-70 40,-12 0,0 Z" fill="#E63946"/>
  <path d="M20,-130 C56,-132 66,-92 52,-60 C42,-36 24,-16 8,-8 C34,-30 50,-70 40,-104 C36,-118 30,-126 20,-130 Z" fill="#C92E3B" opacity=".6"/>
  ${sd}<ellipse cx="-38" cy="-104" rx="9" ry="18" fill="#fff" opacity=".35" transform="rotate(25 -38 -104)"/>
  ${lv}<path d="M0,-140 Q2,-158 10,-168" stroke="#2E8A3C" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
}

/* ---------- turtle facts (episode 58) ---------- */
// sandPatch(x,y,w): low sandy mound lying on the grass, centred at (x,y) (its middle line), about w wide and 0.2*w tall.
function sandPatch(x,y,w=360){
  return `<ellipse cx="${x}" cy="${y}" rx="${w/2}" ry="${w*.1}" fill="#E9C98B"/>
  <ellipse cx="${x-w*.08}" cy="${y-w*.025}" rx="${w*.36}" ry="${w*.06}" fill="#F3D9A4"/>
  <circle cx="${x-w*.3}" cy="${y+w*.03}" r="3" fill="#C9A464"/><circle cx="${x+w*.22}" cy="${y-w*.01}" r="3.5" fill="#C9A464"/><circle cx="${x+w*.05}" cy="${y+w*.05}" r="2.5" fill="#C9A464"/>`;
}
// turtleEgg(x,y,s,o): small round white turtle egg, origin at its bottom (about 50 wide, 52 tall at s=1).
// o.wob = rocking angle in degrees, o.crack = 0..1 a zigzag crack appears, o.open = 0..1 the top half lifts off
// and falls away to the side (draw the baby turtle between the two halves: bottom half first, then baby, then turtleEggTop).
function turtleEgg(x,y,s=1,o={}){
  const w=o.wob||0, c=clamp(o.crack||0);
  if(o.open>0) return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-25,-24 L-17,-30 L-9,-22 L0,-30 L9,-22 L17,-30 L25,-24 Q24,0 0,0 Q-24,0 -25,-24Z" fill="#FFFDF4"/>
    <path d="M-25,-24 Q-24,0 0,0 Q-10,-2 -16,-14Z" fill="#EDE6D2" opacity=".7"/></g>`;
  return `<g transform="translate(${x},${y}) rotate(${w}) scale(${s})"><ellipse cx="0" cy="-25" rx="25" ry="26" fill="#FFFDF4"/>
  <ellipse cx="9" cy="-18" rx="12" ry="14" fill="#EDE6D2" opacity=".6"/><ellipse cx="-9" cy="-35" rx="6" ry="8" fill="#fff"/>
  ${c>0?`<path d="M-25,-24 L-17,-30 L-9,-22 L0,-30 L9,-22 L17,-30 L25,-24" stroke="#8C7A5A" stroke-width="2.6" fill="none" stroke-dasharray="${70*c} 80" stroke-linecap="round"/>`:''}</g>`;
}
// turtleEggTop(x,y,s,u): (x,y = the egg's bottom, as for turtleEgg) the top half of an opened turtle egg; u = 0..1 lifts it off and tips it over to the right.
function turtleEggTop(x,y,s=1,u=1){
  const e=eout(clamp(u));
  return `<g transform="translate(${x+34*s*e},${y-24*s-30*s*Math.sin(Math.PI*clamp(u)*.8)+22*s*e}) rotate(${110*e}) scale(${s})"><path d="M-25,-24 L-17,-30 L-9,-22 L0,-30 L9,-22 L17,-30 L25,-24 Q24,-52 0,-51 Q-24,-52 -25,-24Z" fill="#FFFDF4" transform="translate(0,24)"/></g>`;
}

/* ---------- rock (episode 59) ---------- */
// rock(x,y,s,col): round smooth grey rock resting on the ground, origin at the middle of its bottom
// (about 190 wide and 105 tall at s=1). col = main colour (default grey).
function rock(x,y,s=1,col='#A7A9B4'){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="-4" rx="98" ry="10" fill="#000" opacity=".12"/>
  <path d="M-94,-2 Q-100,-70 -40,-98 Q10,-114 58,-92 Q100,-66 94,-2 Z" fill="${col}"/>
  <path d="M-60,-62 Q-36,-90 2,-94" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".35"/>
  <ellipse cx="34" cy="-36" rx="22" ry="12" fill="#000" opacity=".07"/></g>`;
}

/* ---------- vegetables (episode 60) ---------- */
// peaPod(x,y,s): open green pea pod lying on its side with five round peas, origin at the middle of its
// bottom (about 240 wide and 95 tall at s=1).
function peaPod(x,y,s=1){
  let p='';[-68,-34,0,34,68].forEach(a=>{p+=`<circle cx="${a}" cy="-46" r="19" fill="#6CC24A"/><circle cx="${a-6}" cy="-53" r="5.5" fill="#fff" opacity=".45"/>`;});
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-116,-48 Q-60,-96 0,-92 Q60,-96 116,-52 Q60,4 0,0 Q-60,4 -116,-48 Z" fill="#3E9B45"/>
  <path d="M-100,-48 Q-50,-78 0,-76 Q50,-78 100,-50 Q50,-26 0,-26 Q-50,-26 -100,-48 Z" fill="#CDEB9A"/>
  ${p}
  <path d="M-116,-48 Q0,14 116,-52 Q60,-18 0,-16 Q-60,-18 -116,-48 Z" fill="#4CB85A"/>
  <path d="M-80,-28 Q0,-6 80,-30" stroke="#8ED36A" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M114,-52 Q130,-60 128,-78" stroke="#3E9B45" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
}
// corn(x,y,s): yellow corn on the cob with green husk leaves at the bottom, origin at its bottom
// (about 150 wide and 200 tall at s=1).
function corn(x,y,s=1){
  let k='';
  for(let yy=-176;yy<=-44;yy+=15){const hw=42*Math.sqrt(Math.max(0,1-Math.pow((yy+104)/92,2)))-9;
    for(let xx=-Math.floor(hw/14)*14;xx<=hw;xx+=14)k+=`<ellipse cx="${xx}" cy="${yy}" rx="6" ry="6.5" fill="#FFE066"/>`;}
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="-104" rx="44" ry="94" fill="#F2B90F"/>${k}
  <ellipse cx="-20" cy="-140" rx="7" ry="26" fill="#fff" opacity=".35"/>
  <path d="M0,0 C-70,-14 -80,-100 -62,-150 C-48,-96 -34,-44 4,-6 Z" fill="#5CC85A"/>
  <path d="M0,0 C70,-14 80,-100 62,-150 C48,-96 34,-44 -4,-6 Z" fill="#4CB85A"/>
  <path d="M-8,0 C-30,-30 -24,-70 -10,-92 C-8,-60 -2,-30 8,-2 Z" fill="#7BD66A"/></g>`;
}
// broccoli(x,y,s): green broccoli with a light stalk and a bumpy dark green top, origin at the bottom of
// the stalk (about 210 wide and 240 tall at s=1).
function broccoli(x,y,s=1){
  const B=[[-64,-122,42],[64,-122,42],[-34,-168,46],[34,-168,46],[0,-132,48],[0,-198,38],[-80,-160,30],[80,-160,30]];
  let h='';B.forEach(([a,b,r])=>{h+=`<circle cx="${a}" cy="${b}" r="${r}" fill="#2E8B3C"/>`;});
  B.forEach(([a,b,r])=>{h+=`<circle cx="${a-r*.25}" cy="${b-r*.25}" r="${r*.62}" fill="#3FA34D"/>`;});
  B.forEach(([a,b,r])=>{h+=`<circle cx="${a-r*.4}" cy="${b-r*.42}" r="${r*.18}" fill="#7BD66A" opacity=".8"/>`;});
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-30,0 L-20,-96 L-44,-118 L-8,-104 L0,-124 L8,-104 L44,-118 L20,-96 L30,0 Q0,8 -30,0 Z" fill="#A8D86A"/>
  <path d="M8,-90 L16,-4" stroke="#8CC34F" stroke-width="7" stroke-linecap="round"/>
  ${h}</g>`;
}
// pepper(x,y,s): shiny red bell pepper with a green stalk, origin at its bottom (about 170 wide and 200 tall at s=1).
function pepper(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="-44" cy="-80" rx="44" ry="78" fill="#C92A2A"/><ellipse cx="44" cy="-80" rx="44" ry="78" fill="#C92A2A"/>
  <ellipse cx="0" cy="-82" rx="50" ry="82" fill="#E63946"/>
  <ellipse cx="-50" cy="-86" rx="30" ry="64" fill="#E63946"/><ellipse cx="50" cy="-86" rx="30" ry="64" fill="#D93240"/>
  <ellipse cx="-26" cy="-108" rx="10" ry="34" fill="#fff" opacity=".4"/>
  <ellipse cx="0" cy="-158" rx="44" ry="12" fill="#3FA34D"/>
  <path d="M-6,-160 Q-8,-186 10,-198 L18,-190 Q6,-180 8,-160 Z" fill="#2E8A3C"/></g>`;
}

/* ---------- cosy blanket and music notes (episode 63) ---------- */
// cosyBlanket(x,y,w,h,u,col,dot): soft blanket lying over a character who rests on the ground,
// origin at the middle of its bottom (width w, height h at u=1). Draw it AFTER the character so it
// covers the legs and body and the head peeks out. u = 0..1 how far it has been pulled up (it grows
// from the ground). col = main colour, dot = polka-dot colour.
function cosyBlanket(x,y,w=170,h=90,u=1,col='#8FB8FF',dot='#FFFFFF'){
  if(u<=0)return '';
  const H=h*clamp(u), hw=w/2;
  let s=`<path d="M${x-hw-8},${y+4} Q${x-hw-14},${y-H*.55} ${x-hw+18},${y-H} Q${x},${y-H-16} ${x+hw-18},${y-H} Q${x+hw+14},${y-H*.55} ${x+hw+8},${y+4} Z" fill="${col}"/>`;
  s+=`<path d="M${x-hw+18},${y-H+2} Q${x},${y-H-14} ${x+hw-18},${y-H+2}" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>`;
  if(u>.5){const o=clamp((u-.5)*2);
    [[-.55,.35],[-.15,.55],[.25,.32],[.6,.6],[-.38,.75],[.05,.25]].forEach(([dx,dy])=>{
      s+=`<circle cx="${x+dx*hw}" cy="${y-H*dy}" r="7" fill="${dot}" opacity="${.75*o}"/>`;});}
  return s;
}
// musicNote(x,y,s,col,op): a small eighth note, origin at the bottom of its round head (about 40 wide, 70 tall at s=1).
function musicNote(x,y,s=1,col='#FFE58A',op=1){
  return `<g transform="translate(${x},${y}) scale(${s}) rotate(-12)" opacity="${op}"><ellipse cx="0" cy="-10" rx="13" ry="10" fill="${col}"/>
  <rect x="9" y="-66" width="5" height="56" fill="${col}"/><path d="M14,-66 Q34,-56 30,-34 Q26,-48 14,-50 Z" fill="${col}"/></g>`;
}

/* ---------- paint drops (episode 64) ---------- */
// paintDrop(x,y,r,col,o): a round drop of paint with a pointed top and a small happy face, origin at the
// CENTRE of its round part (it reaches 1.9*r above and r below the origin). o = {eye, face:false, op}.
// White paint gets a soft grey shade so it shows on the light sky.
function paintDrop(x,y,r,col,o={}){
  const e=o.eye==null?1:o.eye, op=o.op==null?1:o.op;
  const shade=col.toUpperCase()==='#FFFFFF'?'#DCDDEA':'#000';
  const d=`M0,${-1.9*r} C${.35*r},${-1.3*r} ${r},${-.6*r} ${r},0 A${r},${r} 0 0 1 ${-r},0 C${-r},${-.6*r} ${-.35*r},${-1.3*r} 0,${-1.9*r} Z`;
  let s=`<g transform="translate(${x},${y})" opacity="${op}"><path d="${d}" fill="${col}"/>`;
  s+=`<path d="M${.55*r},${-.55*r} A${r},${r} 0 0 1 ${-.75*r},${.66*r} A${.95*r},${.95*r} 0 0 0 ${.55*r},${-.55*r} Z" fill="${shade}" opacity="${shade==='#000'?.12:.9}"/>`;
  s+=`<ellipse cx="${-.42*r}" cy="${-.45*r}" rx="${.14*r}" ry="${.3*r}" fill="#fff" opacity=".55" transform="rotate(25 ${-.42*r} ${-.45*r})"/>`;
  if(o.face!==false){
    const ey=v=>`<g transform="translate(${v*r},${-.05*r}) scale(${r/50},${e*r/50})"><circle r="6.5" fill="#2b1d12"/><circle cx="2.2" cy="-2.4" r="2.3" fill="#fff"/></g>`;
    s+=ey(-.28)+ey(.28);
    s+=`<path d="M${-.17*r},${.25*r} Q0,${.42*r} ${.17*r},${.25*r}" stroke="#2b1d12" stroke-width="${Math.max(2,r*.07)}" fill="none" stroke-linecap="round"/>`;
    s+=`<circle cx="${-.5*r}" cy="${.2*r}" r="${.12*r}" fill="#FF6F91" opacity=".55"/><circle cx="${.5*r}" cy="${.2*r}" r="${.12*r}" fill="#FF6F91" opacity=".55"/>`;
  }
  return s+'</g>';
}

/* ---------- giraffe and flat-topped tree (episode 65) ---------- */
// giraffe({eye, neck, low, spread, tongue, walk}): tall giraffe seen from the side, facing right, origin at its feet.
// About 460 tall and 330 wide at s=1 (use s .75 to .85). neck = extra forward bend of the neck in degrees
// (0 = up, about 105 = head down at the ground for drinking), low = how far the body is lowered (0..150),
// spread = 0..1 front legs spread wide (drinking), tongue = 0..1 long dark tongue out, walk = leg swing phase.
// giraffeHead(o) returns the head alone (origin where the neck meets the head) for peeking.
function giraffeHead(o={}){
  const e=o.eye==null?1:o.eye, tg=clamp(o.tongue||0);
  const tongue=tg>0?`<path d="M44,10 Q${44+26*tg},${14-10*tg} ${44+40*tg},${-4-22*tg}" stroke="#5B3C8C" stroke-width="11" fill="none" stroke-linecap="round"/>`:'';
  return `${tongue}
  <path d="M-14,-30 L-18,-60" stroke="#D9963E" stroke-width="9" stroke-linecap="round"/><circle cx="-18" cy="-62" r="8" fill="#8A5A33"/>
  <path d="M2,-30 L4,-62" stroke="#E0A548" stroke-width="9" stroke-linecap="round"/><circle cx="4" cy="-64" r="8" fill="#8A5A33"/>
  <ellipse cx="-34" cy="-22" rx="20" ry="9" fill="#F0B84A" transform="rotate(-25 -34 -22)"/><ellipse cx="-34" cy="-22" rx="11" ry="4.5" fill="#FF9AA2" transform="rotate(-25 -34 -22)"/>
  <ellipse cx="4" cy="-8" rx="38" ry="27" fill="#F6C453" transform="rotate(14 4 -8)"/>
  <ellipse cx="34" cy="4" rx="24" ry="19" fill="#F9DC94"/>
  <circle cx="46" cy="-2" r="3" fill="#8A5A33"/>
  <path d="M30,14 Q38,19 46,13" stroke="#6B4226" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <g transform="translate(8,-14) scale(1,${e})"><circle r="7.5" fill="#2b1d12"/><circle cx="2.4" cy="-2.6" r="2.7" fill="#fff"/></g>
  <circle cx="14" cy="6" r="7" fill="#FF9AA2" opacity=".75"/>`;
}
function giraffe(o={}){
  const nk=o.neck||0, lo=o.low||0, sp=clamp(o.spread||0), w=o.walk==null?null:o.walk;
  const C='#F6C453', P='#D98A3D', DL='#E3A63F', H='#7A4A26';
  const by=-205+lo, legTop=-165+lo;
  const sw=k=>w==null?0:Math.sin(w+k)*16;
  const leg=(x,dx,col)=>{const bx=x+dx, L=Math.max(0,-legTop);
    if(L<8)return '';
    return `<path d="M${x},${legTop} L${bx},-6" stroke="${col}" stroke-width="17" stroke-linecap="round"/><rect x="${bx-10}" y="-14" width="20" height="14" rx="5" fill="${H}"/>`;};
  let s='';
  s+=leg(-38,sw(Math.PI),DL)+leg(64,sp*-34+sw(0),DL);                       // far legs
  s+=`<path d="M-88,${by-10} Q-108,${by+30} -104,${by+80}" stroke="${DL}" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="-104" cy="${by+88}" rx="8" ry="14" fill="${H}"/>`;
  s+=leg(-62,sw(0),C)+leg(42,sp*62+sw(Math.PI),C);                          // near legs
  // neck (rotates about its base) with the head at its top
  const px=58, py=by-25, a=nk*Math.PI/180, L=190, base=20*Math.PI/180;
  const hx=px+Math.sin(base+a)*L, hy=py-Math.cos(base+a)*L;
  s+=`<g transform="rotate(${nk} ${px} ${py})">
  <path d="M${px-34},${py+18} Q${px+4},${py-90} ${px+50},${py-182} L${px+84},${py-170} Q${px+40},${py-80} ${px+40},${py+26} Z" fill="${C}"/>
  <path d="M${px-30},${py+4} Q${px+4},${py-96} ${px+48},${py-186}" stroke="#B5652A" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M${px+14},${py-40} q14,-6 18,8 q-4,14 -18,8 q-8,-8 0,-16Z" fill="${P}"/>
  <path d="M${px+34},${py-96} q14,-4 16,9 q-4,12 -17,7 q-6,-8 1,-16Z" fill="${P}"/>
  <path d="M${px+52},${py-146} q11,-3 12,7 q-3,10 -13,6 q-5,-7 1,-13Z" fill="${P}"/></g>`;
  // body
  s+=`<ellipse cx="0" cy="${by}" rx="98" ry="54" fill="${C}"/>
  <path d="M-60,${by-30} q18,-8 26,6 q-2,18 -20,18 q-16,-6 -6,-24Z" fill="${P}"/>
  <path d="M-18,${by-40} q20,-6 26,8 q-4,16 -22,14 q-12,-8 -4,-22Z" fill="${P}"/>
  <path d="M26,${by-34} q18,-4 22,10 q-4,14 -20,12 q-12,-10 -2,-22Z" fill="${P}"/>
  <path d="M-38,${by+4} q16,-6 22,8 q-4,14 -20,12 q-10,-8 -2,-20Z" fill="${P}"/>
  <path d="M8,${by+2} q18,-6 24,8 q-2,16 -20,14 q-14,-8 -4,-22Z" fill="${P}"/>
  <path d="M-80,${by-4} q12,-4 14,8 q-2,12 -14,10 q-6,-8 0,-18Z" fill="${P}"/>`;
  s+=`<g transform="translate(${hx},${hy}) rotate(${nk*.55})">${giraffeHead(o)}</g>`;
  return s;
}
// flatTree(x,y,s): tall savanna tree with a wide flat top, origin at the foot of its trunk.
// The leafy top spans about x-170..x+170 and y-390..y-300 at s=1.
function flatTree(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-20,0 Q-12,-160 -8,-250 Q-60,-290 -110,-310 L-100,-322 Q-50,-300 0,-270 Q40,-300 100,-322 L110,-310 Q50,-290 12,-250 Q14,-160 22,0 Z" fill="#9C6B3F"/>
  <ellipse cx="-90" cy="-330" rx="95" ry="36" fill="#3E9E3E"/><ellipse cx="90" cy="-330" rx="95" ry="36" fill="#3E9E3E"/>
  <ellipse cx="0" cy="-352" rx="150" ry="42" fill="#47AD47"/>
  <ellipse cx="-50" cy="-372" rx="60" ry="20" fill="#52BA52"/><ellipse cx="60" cy="-366" rx="58" ry="18" fill="#52BA52"/></g>`;
}

/* ---------- ice block (episode 68) ---------- */
// iceBlock(x,y,rot,s): pale blue ice brick, 76 wide and 42 tall at s=1, origin at the middle of its
// bottom edge (standing on the ground: y=520). rot turns it about its own centre. Reads well on snow.
function iceBlock(x,y,rot=0,s=1){
  return `<g transform="translate(${x},${y-21*s}) rotate(${rot}) scale(${s})">
  <rect x="-38" y="-21" width="76" height="42" rx="9" fill="#6FB8E8"/>
  <rect x="-38" y="-21" width="76" height="36" rx="9" fill="#A9DDF7"/>
  <rect x="-30" y="-15" width="26" height="6" rx="3" fill="#fff" opacity=".75"/>
  <circle cx="22" cy="-8" r="4" fill="#fff" opacity=".6"/></g>`;
}

/* ---------- things that go (episode 70) ---------- */
// All vehicles face LEFT (they drive in from the right). Use place(...,{flip:true}) to face right.
// wheel(x,y,r,rot): dark wheel with a light hub and one spoke mark that turns with rot (degrees).
function wheel(x,y,r,rot=0){
  return `<g transform="translate(${x},${y}) rotate(${rot})"><circle r="${r}" fill="#2D2A3E"/><circle r="${r*.45}" fill="#D9DCE6"/>
  <rect x="${-r*.1}" y="${-r*.8}" width="${r*.2}" height="${r*.35}" rx="${r*.1}" fill="#6B6880"/></g>`;
}
// car({rot}): little red car, origin at the middle of the ground under it (about 250 wide, 140 tall).
// rot = wheel turn in degrees.
function car(o={}){
  const r=o.rot||0;
  return `<path d="M-62,-82 Q-52,-138 0,-138 L34,-138 Q70,-136 84,-82 Z" fill="#C92A2A"/>
  <path d="M-46,-86 Q-40,-124 -6,-124 L-6,-86 Z" fill="#BDE7FF"/><path d="M6,-86 L6,-124 L30,-124 Q60,-122 70,-86 Z" fill="#BDE7FF"/>
  <rect x="-125" y="-92" width="250" height="66" rx="28" fill="#E63946"/>
  <rect x="-108" y="-70" width="200" height="8" rx="4" fill="#fff" opacity=".35"/>
  <ellipse cx="-116" cy="-64" rx="9" ry="12" fill="#FFE066"/><rect x="112" y="-70" width="12" height="16" rx="5" fill="#FF8C8C"/>
  <rect x="-132" y="-40" width="34" height="12" rx="6" fill="#D9DCE6"/><rect x="100" y="-40" width="32" height="12" rx="6" fill="#D9DCE6"/>
  ${wheel(-72,-26,27,r)}${wheel(72,-26,27,r)}`;
}
// bus({rot}): big yellow bus, origin at the middle of the ground under it (about 350 wide, 180 tall).
function bus(o={}){
  const r=o.rot||0;
  let w='';[-60,0,60,120].forEach(x=>{w+=`<rect x="${x-24}" y="-156" width="48" height="46" rx="10" fill="#BDE7FF"/>`;});
  return `<rect x="-175" y="-178" width="350" height="150" rx="26" fill="#FFC928"/>
  <rect x="-175" y="-60" width="350" height="18" fill="#F28C28"/>
  <path d="M-168,-150 Q-168,-164 -150,-164 L-126,-164 L-126,-96 L-168,-96 Z" fill="#BDE7FF"/>
  <rect x="-112" y="-158" width="40" height="120" rx="8" fill="#FFE58A"/><rect x="-94" y="-156" width="4" height="116" fill="#E0A800"/>
  ${w}
  <rect x="-160" y="-172" width="300" height="8" rx="4" fill="#fff" opacity=".35"/>
  <ellipse cx="-170" cy="-72" rx="8" ry="11" fill="#FFF3B0"/>
  <rect x="-182" y="-40" width="40" height="12" rx="6" fill="#D9DCE6"/><rect x="146" y="-40" width="36" height="12" rx="6" fill="#D9DCE6"/>
  ${wheel(-110,-28,30,r)}${wheel(110,-28,30,r)}`;
}
// trainTrack(x0,x1,y): brown sleepers and two grey rails on the ground (y = ground line).
function trainTrack(x0,x1,y){
  let s='';for(let x=x0+10;x<x1;x+=40)s+=`<rect x="${x}" y="${y-4}" width="18" height="14" rx="3" fill="#9C6B3F"/>`;
  return s+`<rect x="${x0}" y="${y-6}" width="${x1-x0}" height="6" rx="3" fill="#8D8FA0"/>`;
}
// train({rot, puff}): blue engine (front at the left) with two carriages (green, red), origin on the
// ground under the engine's cab; spans about x -230..310 and 215 tall (smoke above that).
// puff = time in seconds (0 = no smoke): three soft smoke puffs rise from the chimney, up to about 290 high.
function train(o={}){
  const r=o.rot||0, p=o.puff||0;
  let smoke='';
  if(p>0)for(let k=0;k<3;k++){const u=((p*.7+k/3)%1), op=Math.sin(u*Math.PI)*.85;
    smoke+=`<circle cx="${-150+u*40}" cy="${-205-u*80}" r="${14+u*20}" fill="#fff" opacity="${op.toFixed(2)}"/>`;}
  const carriage=(x,col,dark)=>`<rect x="${x-62}" y="-150" width="124" height="112" rx="16" fill="${col}"/>
  <rect x="${x-70}" y="-160" width="140" height="18" rx="9" fill="${dark}"/>
  <rect x="${x-46}" y="-132" width="38" height="38" rx="9" fill="#BDE7FF"/><rect x="${x+8}" y="-132" width="38" height="38" rx="9" fill="#BDE7FF"/>
  ${wheel(x-34,-22,20,r)}${wheel(x+34,-22,20,r)}`;
  return `${smoke}
  <rect x="-20" y="-58" width="60" height="10" rx="5" fill="#6B6880"/><rect x="140" y="-58" width="40" height="10" rx="5" fill="#6B6880"/>
  ${carriage(100,'#5CC85A','#3E9B45')}${carriage(240,'#FF7B7B','#E63946')}
  <rect x="-168" y="-196" width="30" height="64" rx="8" fill="#2D2A6E"/><rect x="-176" y="-206" width="46" height="16" rx="8" fill="#2D2A6E"/>
  <rect x="-196" y="-140" width="150" height="96" rx="40" fill="#3FA9F5"/>
  <rect x="-80" y="-200" width="104" height="158" rx="14" fill="#2F8FD8"/>
  <rect x="-90" y="-212" width="124" height="18" rx="9" fill="#2D2A6E"/>
  <rect x="-62" y="-180" width="66" height="54" rx="10" fill="#BDE7FF"/>
  <rect x="-186" y="-122" width="100" height="8" rx="4" fill="#fff" opacity=".35"/>
  <circle cx="-196" cy="-96" r="12" fill="#FFE066"/>
  <path d="M-206,-44 L-170,-44 L-170,-20 L-226,-20 Z" fill="#E63946"/>
  ${wheel(-150,-28,24,r)}${wheel(-92,-28,24,r)}${wheel(-22,-34,30,r)}`;
}
// sailboat({rock,flagFwd}): little blue sailboat with a white sail and a red flag, front at the left.
// flagFwd (episode 221): the flag points to the front, as when the wind blows from behind (sailing with the wind).
// Origin at the waterline middle; the hull reaches 18 below and the mast about 250 above. rock = tilt in degrees.
function sailboat(o={}){
  return `<g transform="rotate(${o.rock||0})">
  <rect x="-4" y="-248" width="8" height="210" rx="4" fill="#8A5A2B"/>
  ${o.flagFwd?'<path d="M-4,-246 L-40,-236 L-4,-224 Z" fill="#E63946"/>':'<path d="M4,-246 L40,-236 L4,-224 Z" fill="#E63946"/>'}
  <path d="M10,-226 Q86,-150 116,-56 L10,-56 Z" fill="#fff"/><path d="M10,-200 Q60,-140 82,-80 L10,-80 Z" fill="#F1F3FA"/>
  <path d="M-10,-214 L-10,-60 L-104,-60 Z" fill="#FFD23F"/>
  <path d="M-150,-46 L150,-46 Q126,16 80,18 L-90,18 Q-136,14 -150,-46 Z" fill="#3FA9F5"/>
  <rect x="-152" y="-52" width="304" height="14" rx="7" fill="#2D7FC9"/>
  <path d="M-124,-18 L124,-18" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>
  <circle cx="-80" cy="-28" r="6" fill="#FFF3D6"/><circle cx="80" cy="-28" r="6" fill="#FFF3D6"/></g>`;
}
// waves(x,y,w,t): little white wave curls on water around x (w = half width), moving gently with t.
function waves(x,y,w,t){
  let s='';for(let k=-2;k<=2;k++){const xx=x+k*w*.4+10*Math.sin(t*1.5+k);
    s+=`<path d="M${xx-22},${y} Q${xx-11},${y-9} ${xx},${y} Q${xx+11},${y-9} ${xx+22},${y}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`;}
  return s;
}
// plane({prop}): friendly little propeller plane, front at the left, origin at the centre of its body
// (about 330 wide, 170 tall). prop = time in seconds (spins the propeller).
function plane(o={}){
  const p=o.prop||0, ry=Math.abs(Math.cos(p*25))*36+4;
  let win='';[-40,-6,28,62].forEach(x=>{win+=`<circle cx="${x}" cy="-10" r="10" fill="#BDE7FF"/>`;});
  return `<path d="M-10,-24 L40,-70 L74,-70 L46,-24 Z" fill="#2F8FD8"/>
  <path d="M110,-12 L150,-78 L178,-78 L166,-6 Z" fill="#E63946"/>
  <ellipse cx="0" cy="0" rx="160" ry="38" fill="#FFFFFF"/>
  <path d="M-150,10 Q0,40 150,8 Q140,30 100,34 L-110,34 Q-146,28 -150,10 Z" fill="#E6E9F5"/>
  <rect x="-130" y="8" width="270" height="9" rx="4.5" fill="#3FA9F5"/>
  <path d="M-128,-14 Q-118,-34 -94,-30 L-94,-6 Z" fill="#BDE7FF"/>
  ${win}
  <path d="M-30,8 L-70,70 L-34,70 L30,8 Z" fill="#3FA9F5"/>
  <path d="M120,4 L164,32 L180,32 L156,2 Z" fill="#E63946"/>
  <circle cx="-162" cy="0" r="12" fill="#FFC928"/>
  <ellipse cx="-168" cy="0" rx="5" ry="${ry.toFixed(1)}" fill="#6B6880" opacity=".8"/>`;
}

/* ---------- squirrel, acorn and oak sapling (episode 71) ---------- */
// squirrel({eye, tail, acorn, dig, teeth, chew, step, asleep}): little red-brown squirrel sitting up, facing right,
// origin at its feet (about 150 wide and 215 tall with the tail at s=1; the head top is at about y-160).
// tail = sway of the bushy tail (-1..1), acorn = holds an acorn in its front paws, dig = 0..1 leans forward
// with the paws down at the ground (about x+70), teeth = shows its two front teeth, chew = 0..1 small head bob,
// step = running phase (legs move when it changes).
function acorn(x,y,s=1,rot=0){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <ellipse cx="0" cy="-17" rx="13" ry="17" fill="#C27A3A"/><ellipse cx="-4" cy="-14" rx="4" ry="8" fill="#DB9A5A" opacity=".8"/>
  <path d="M-16,-28 Q-16,-44 0,-44 Q16,-44 16,-28 Q0,-22 -16,-28Z" fill="#7A4A26"/>
  <path d="M0,-44 Q2,-52 6,-54" stroke="#5a3418" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
}
function squirrel(o={}){
  const e=o.eye==null?1:o.eye, tl=o.tail||0, d=clamp(o.dig||0), ch=o.chew||0, st=o.step||0;
  const F='#C8763A', D='#A65D2A', L='#F3D9B1', T='#D3843F', TL='#E9A866';
  const eye=o.asleep
    ?`<path d="M36,-118 Q43,-111 50,-118" stroke="#2b1d12" stroke-width="4" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(43,-118) scale(1,${e})"><circle r="7.5" fill="#2b1d12"/><circle cx="2.5" cy="-2.6" r="2.6" fill="#fff"/></g>`;
  const teeth=o.teeth?`<rect x="60" y="-95" width="6" height="11" rx="2" fill="#fff"/><rect x="66.5" y="-95" width="6" height="11" rx="2" fill="#fff"/>`:'';
  const paws=d>0||o.acorn
    ?`<ellipse cx="44" cy="-66" rx="9" ry="16" fill="${D}" transform="rotate(${-30+70*d} 44 -66)"/><ellipse cx="54" cy="-62" rx="9" ry="16" fill="${F}" transform="rotate(${-40+70*d} 54 -62)"/>`
    :`<ellipse cx="46" cy="-62" rx="9" ry="16" fill="${F}" transform="rotate(-25 46 -62)"/>`;
  const nut=o.acorn?acorn(60,-50,.9,10):'';
  const lx=6*Math.sin(st);
  return `
  <g transform="rotate(${tl*9} -28 -30)">
    <path d="M-26,-22 C-96,-30 -112,-110 -84,-160 C-66,-196 -14,-208 -2,-176 C8,-150 -26,-138 -40,-150 C-26,-118 -40,-70 -26,-22Z" fill="${T}"/>
    <path d="M-44,-46 C-86,-66 -92,-120 -74,-152 C-60,-176 -30,-186 -20,-172" stroke="${TL}" stroke-width="12" fill="none" stroke-linecap="round" opacity=".8"/>
  </g>
  <g transform="rotate(${22*d} 0 0)">
  <ellipse cx="${-8+lx}" cy="-6" rx="24" ry="8" fill="${D}"/>
  <ellipse cx="0" cy="-52" rx="40" ry="48" fill="${F}"/>
  <ellipse cx="14" cy="-46" rx="22" ry="34" fill="${L}"/>
  <ellipse cx="-14" cy="-24" rx="28" ry="22" fill="${D}"/>
  <ellipse cx="${10-lx}" cy="-5" rx="22" ry="7" fill="${D}"/>
  <g transform="translate(0,${3*Math.sin(ch*Math.PI*2)})">
  <ellipse cx="14" cy="-148" rx="10" ry="19" fill="${F}" transform="rotate(-14 14 -148)"/>
  <ellipse cx="15" cy="-146" rx="5" ry="11" fill="#FFB3BA" transform="rotate(-14 15 -146)"/>
  <path d="M8,-164 Q12,-180 18,-166" stroke="${D}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="30" cy="-112" r="35" fill="${F}"/>
  <ellipse cx="56" cy="-100" rx="20" ry="15" fill="${L}"/>
  <ellipse cx="73" cy="-106" rx="6.5" ry="5" fill="#5a3418"/>
  ${teeth}
  <path d="M64,-96 Q70,-92 74,-97" stroke="#5a3418" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <circle cx="34" cy="-94" r="8" fill="#FF9AA2" opacity=".75"/>
  ${eye}
  </g>
  ${paws}${nut}
  </g>`;
}
// sapling(x,y,h,t): little oak tree growing from the ground at (x,y); h = height 0..160 (small h = a sprout with two leaves)
function sapling(x,y,h,t=0){
  if(h<=0)return '';
  const sw=Math.sin(t*1.3)*2, lf=clamp(h/30), cr=clamp((h-70)/90);
  const lv=(cx,cy,r,c)=>`<ellipse cx="${cx}" cy="${cy}" rx="${16*lf}" ry="${8*lf}" fill="${c}" transform="rotate(${r} ${cx} ${cy})"/>`;
  return `<g transform="translate(${x},${y}) rotate(${sw})">
  <path d="M0,0 Q5,${-h/2} 0,${-h}" stroke="#8A5A33" stroke-width="${6+4*cr}" fill="none" stroke-linecap="round"/>
  ${lv(14,-Math.min(h,40)+8,-25,'#3FA34D')}${lv(-14,-Math.min(h,40)+8,25,'#47AD47')}
  ${cr>0?`<g transform="translate(0,${-h}) scale(${cr})"><circle cx="-34" cy="6" r="30" fill="#3E9E3E"/><circle cx="34" cy="6" r="30" fill="#3E9E3E"/><circle cx="0" cy="-14" r="40" fill="#52BA52"/><circle cx="-14" cy="-26" r="9" fill="#6FCF6F" opacity=".7"/></g>`:''}
  </g>`;
}

/* ---------- warm clothes: woolly hat, scarf, mitten, coat, snow boots (episode 73) ---------- */
// woollyHat(x,y,s,col): knitted bobble hat, origin at the middle of the bottom of its cuff
// (about 150 wide and 165 tall with the pompom at s=1). On Lulu (inside her place()): woollyHat(42,-138,.62).
function woollyHat(x,y,s=1,col='#3FA9F5'){
  const dk=mix(col,'#1d2433',.25);
  let rib='';for(let k=0;k<7;k++)rib+=`<rect x="${-66+k*19}" y="-34" width="9" height="30" rx="4.5" fill="${dk}" opacity=".45"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">
  <circle cx="0" cy="-138" r="27" fill="#FFFFFF"/><circle cx="-8" cy="-146" r="10" fill="#F4F9FF"/>
  <path d="M-64,-26 Q-66,-120 0,-122 Q66,-120 64,-26 Z" fill="${col}"/>
  <path d="M-62,-72 Q0,-84 62,-72 L63,-56 Q0,-68 -63,-56 Z" fill="#FFFFFF" opacity=".9"/>
  <ellipse cx="-30" cy="-100" rx="14" ry="7" fill="#fff" opacity=".3" transform="rotate(-30 -30 -100)"/>
  <rect x="-74" y="-38" width="148" height="38" rx="16" fill="${dk}"/>${rib}</g>`;
}
// scarf(x,y,s,col): long striped scarf tied in a loop with two hanging ends and a fringe,
// origin at the bottom of the fringe (about 190 wide and 250 tall at s=1).
function scarf(x,y,s=1,col='#E63946'){
  const st='#FFFFFF';
  let fr='';for(let k=0;k<5;k++){fr+=`<rect x="${-54+k*9}" y="-14" width="5" height="16" rx="2.5" fill="${col}"/><rect x="${14+k*9}" y="-22" width="5" height="16" rx="2.5" fill="${col}"/>`;}
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-90,-200 Q-96,-250 0,-250 Q96,-250 90,-200 Q90,-160 0,-160 Q-90,-160 -90,-200 Z" fill="${col}"/>
  <path d="M-62,-206 Q0,-190 62,-206 Q60,-222 0,-224 Q-60,-222 -62,-206 Z" fill="${mix(col,'#7a0f1a',.35)}"/>
  <path d="M-58,-176 L-14,-176 L-8,-12 L-56,-12 Z" fill="${col}"/>
  <path d="M8,-176 L52,-176 L62,-20 L14,-20 Z" fill="${mix(col,'#ffffff',.08)}"/>
  <path d="M-57,-120 L-11,-120 L-10,-100 L-56,-100 Z M-56,-62 L-9,-62 L-9,-42 L-56,-42 Z" fill="${st}"/>
  <path d="M10,-128 L55,-128 L57,-108 L11,-108 Z M12,-72 L59,-72 L60,-52 L13,-52 Z" fill="${st}"/>
  <path d="M-30,-196 L30,-196 L34,-162 L-34,-162 Z" fill="${mix(col,'#7a0f1a',.15)}"/>${fr}</g>`;
}
// mitten(x,y,s,col,flip): one knitted mitten, thumb on the viewer's left (flip:true puts it on the right),
// origin at the middle of the bottom of the cuff (about 120 wide and 175 tall at s=1). A small white heart on the back,
// a light ribbed cuff.
function mitten(x,y,s=1,col='#FF5D8F',flip=false){
  const dk=mix(col,'#1d2433',.22);
  return `<g transform="translate(${x},${y}) scale(${s*(flip?-1:1)},${s})">
  <ellipse cx="-44" cy="-96" rx="18" ry="32" fill="${col}" transform="rotate(-28 -44 -96)"/>
  <path d="M-40,-42 Q-46,-172 4,-174 Q52,-172 48,-42 Z" fill="${col}"/>
  <path d="M4,-100 C4,-112 -14,-112 -12,-96 C-11,-86 4,-78 4,-74 C4,-78 19,-86 20,-96 C22,-112 4,-112 4,-100 Z" fill="#fff"/>
  <ellipse cx="22" cy="-148" rx="10" ry="6" fill="#fff" opacity=".3" transform="rotate(30 22 -148)"/>
  <rect x="-50" y="-46" width="104" height="46" rx="14" fill="${mix(col,'#ffffff',.55)}"/>
  ${[-34,-14,6,26].map(rx=>`<rect x="${rx}" y="-40" width="8" height="34" rx="4" fill="${col}" opacity=".35"/>`).join('')}</g>`;
}
// coat(x,y,s,col): warm puffy winter coat with a hood behind the collar, toggle buttons and two pockets,
// origin at the middle of its bottom hem (about 270 wide and 280 tall at s=1).
function coat(x,y,s=1,col='#7B5CFF'){
  const dk=mix(col,'#1d2433',.25), lt=mix(col,'#ffffff',.18);
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-62,-262 Q0,-300 62,-262 L50,-236 Q0,-262 -50,-236 Z" fill="${dk}"/>
  <path d="M-80,-242 Q-130,-232 -134,-160 L-136,-40 Q-114,-26 -96,-40 L-92,-150 Z" fill="${dk}"/>
  <path d="M80,-242 Q130,-232 134,-160 L136,-40 Q114,-26 96,-40 L92,-150 Z" fill="${dk}"/>
  <rect x="-140" y="-50" width="48" height="28" rx="12" fill="#FFFFFF"/><rect x="92" y="-50" width="48" height="28" rx="12" fill="#FFFFFF"/>
  <path d="M-84,-244 Q0,-266 84,-244 L100,-14 Q0,6 -100,-14 Z" fill="${col}"/>
  <path d="M-92,-150 Q0,-136 92,-150 M-96,-80 Q0,-66 96,-80" stroke="${dk}" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>
  <path d="M-46,-252 L0,-200 L46,-252 Q0,-240 -46,-252 Z" fill="#FFFFFF"/>
  <path d="M0,-200 L0,-8" stroke="${dk}" stroke-width="5" opacity=".6"/>
  ${[-170,-120,-70].map(yy=>`<rect x="-16" y="${yy}" width="32" height="12" rx="6" fill="#F6C026"/>`).join('')}
  <rect x="-80" y="-70" width="50" height="40" rx="10" fill="${dk}" opacity=".55"/><rect x="30" y="-70" width="50" height="40" rx="10" fill="${dk}" opacity=".55"/>
  <ellipse cx="-50" cy="-210" rx="16" ry="8" fill="${lt}" opacity=".7" transform="rotate(-20 -50 -210)"/></g>`;
}
// boots(x,y,s,col): a pair of snow boots with white fluffy tops, toes pointing right,
// origin on the ground between them (about 250 wide and 190 tall at s=1).
function boots(x,y,s=1,col='#F28C28'){
  const dk=mix(col,'#1d2433',.3);
  const one=bx=>`<g transform="translate(${bx},0)">
  <path d="M-48,-150 L22,-150 L24,-62 Q74,-62 80,-26 L80,-12 L-50,-12 Z" fill="${col}"/>
  <rect x="-54" y="-16" width="138" height="16" rx="8" fill="${dk}"/>
  <path d="M-46,-110 L22,-110 M-46,-80 L23,-80" stroke="${dk}" stroke-width="5" opacity=".35" stroke-linecap="round"/>
  <ellipse cx="-34" cy="-124" rx="7" ry="16" fill="#fff" opacity=".3"/>
  <rect x="-56" y="-184" width="86" height="40" rx="20" fill="#FFFFFF"/>
  <circle cx="-40" cy="-172" r="9" fill="#F4F9FF"/><circle cx="8" cy="-174" r="10" fill="#F4F9FF"/></g>`;
  return `<g transform="translate(${x},${y}) scale(${s})">${one(-90)}${one(60)}</g>`;
}

/* ---------- footprints in the snow (episode 75) ---------- */
// footprint(x,y,s,rot,o): little three-toed bird / penguin footprint pressed into the snow, centred at (x,y),
// toes pointing right at rot 0 (about 40 wide and 18 tall at s=1, flattened for the ground). o = opacity.
function footprint(x,y,s=1,rot=0,o=1){
  if(o<=0)return '';
  return `<g transform="translate(${x},${y}) scale(${s},${s*.5}) rotate(${rot})" opacity="${o}" fill="#B3C7DE">
  <ellipse cx="-10" cy="0" rx="9" ry="8"/>
  <path d="M-8,-4 L18,-17 Q22,-15 19,-11 L-2,0 Z"/><path d="M-6,-3 L22,-2 Q24,1 21,3 L-6,3 Z"/><path d="M-8,4 L18,17 Q22,15 19,11 L-2,0 Z"/></g>`;
}
// footTrail(x0,x1,y,u,gap,s): a walking trail of footprints from x0 to x1 (toes pointing right), alternating
// a little above and below y. u = 0..1 how far along the trail the prints have appeared (they fade in one by one).
function footTrail(x0,x1,y,u=1,gap=48,s=1){
  let out='';const n=Math.max(1,Math.floor((x1-x0)/gap));
  for(let k=0;k<=n;k++){const q=clamp((u*(n+1)-k)/1);if(q<=0)break;
    out+=footprint(x0+k*gap,y+(k%2?9:-9)*s,s,0,q);}
  return out;
}

/* ---------- burrow (episode 76) ---------- */
// burrowBack(x,y,s) and burrowFront(x,y,s): a bunny's burrow, a soft earth mound with a dark round hole
// in the ground in front of it, origin at the middle of the hole (about 300 wide and 90 tall at s=1).
// Draw burrowBack, then a bunny coming up out of the hole (clip it with burrowClip so the part below the
// ground stays hidden), then burrowFront (the front lip of the hole).
function burrowBack(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-150,6 Q-120,-88 0,-92 Q120,-88 150,6 Z" fill="#A8743F"/>
  <path d="M-110,-30 Q-60,-70 0,-72 Q60,-70 110,-30" stroke="#8A5A2B" stroke-width="6" fill="none" stroke-linecap="round" opacity=".5"/>
  <ellipse cx="-70" cy="-50" rx="9" ry="5" fill="#C99A63"/><ellipse cx="80" cy="-40" rx="7" ry="4" fill="#C99A63"/>
  <ellipse cx="0" cy="0" rx="74" ry="22" fill="#4A2A12"/>
  <ellipse cx="0" cy="4" rx="56" ry="14" fill="#331B0A"/></g>`;
}
function burrowFront(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-74,0 Q0,30 74,0 Q78,12 60,18 Q0,36 -60,18 Q-78,12 -74,0 Z" fill="#8A5A2B"/>
  <path d="M-40,20 Q0,30 40,20" stroke="#6E4420" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
}
// burrowClip(id,x,y,s): clipPath that shows only what is above the hole's middle line (for a bunny inside it)
function burrowClip(id,x,y,s=1){
  return `<clipPath id="${id}"><rect x="${x-400*s}" y="${y-600*s}" width="${800*s}" height="${600*s+8*s}"/></clipPath>`;
}

/* ---------- crayon and mug (episode 80) ---------- */
// crayon(x,y,len,col,dark): a fat crayon lying on the ground, tip pointing right, origin at the middle of
// its bottom edge (stand it on y=520). len = whole length including the tip (about 140 to 480); 56 thick.
// col = crayon colour, dark = a darker shade of it for the wrapper stripes and the tip end.
function crayon(x,y,len,col='#E63946',dark='#B5222D'){
  const L=len/2, tip=Math.min(70,len*.3), h=56, b=L-tip;
  return `<g transform="translate(${x},${y})">
  <path d="M${b},${-h+6} L${L-6},${-h/2-6} Q${L+2},${-h/2} ${L-6},${-h/2+6} L${b},-6 Z" fill="${col}"/>
  <path d="M${b+tip*.62},${-h*.5-h*.19} L${L-6},${-h/2-6} Q${L+2},${-h/2} ${L-6},${-h/2+6} L${b+tip*.62},${-h*.5+h*.19} Z" fill="${dark}"/>
  <rect x="${-L}" y="${-h}" width="${b+L}" height="${h}" rx="14" fill="${col}"/>
  <rect x="${-L+18}" y="${-h+8}" width="${Math.max(20,b+L-48)}" height="9" rx="4.5" fill="#fff" opacity=".35"/>
  <rect x="${-L+22}" y="${-h}" width="10" height="${h}" fill="${dark}"/><rect x="${b-30}" y="${-h}" width="10" height="${h}" fill="${dark}"/></g>`;
}
// mug(x,y,s,t): a pink mug of warm cocoa with three soft steam curls rising from it (t = time, animates
// the steam), origin at the middle of its bottom. About 150 wide with the handle and 110 tall at s=1;
// the steam reaches about 120*s above the rim. steam = 0..1 how much steam shows.
function mug(x,y,s=1,t=0,steam=1){
  let st='';
  if(steam>0)for(let k=0;k<3;k++){const u=((t*.45+k/3)%1), op=Math.sin(u*Math.PI)*.8*steam, sx=-30+k*30, yy=-118-u*90;
    st+=`<path d="M${sx},${yy+40} q-12,-14 0,-26 q12,-12 0,-26" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity="${op.toFixed(2)}"/>`;}
  return `<g transform="translate(${x},${y}) scale(${s})">${st}
  <path d="M50,-82 q44,0 44,32 q0,32 -44,32" stroke="#E64C86" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="M-60,-108 L60,-108 L54,-14 Q52,0 36,0 L-36,0 Q-52,0 -54,-14 Z" fill="#FF7FB0"/>
  <ellipse cx="0" cy="-108" rx="60" ry="13" fill="#E64C86"/>
  <ellipse cx="0" cy="-106" rx="52" ry="9" fill="#8A5A33"/>
  <circle cx="-26" cy="-60" r="9" fill="#fff" opacity=".85"/><circle cx="8" cy="-44" r="7" fill="#fff" opacity=".85"/><circle cx="30" cy="-74" r="8" fill="#fff" opacity=".85"/></g>`;
}


/* ---------- under the water (episode 81) ---------- */
// seaweed(x,y,h,t,i,col): wavy seaweed growing up from the sand at (x,y), h tall, sways gently
function seaweed(x,y,h,t,i=0,col='#3FA34D'){
  const w=10*Math.sin(t*1.4+i*1.7);
  return `<path d="M${x},${y} Q${x-18+w},${y-h*.33} ${x+w*1.4},${y-h*.55} T${x+w*2},${y-h}" stroke="${col}" stroke-width="16" fill="none" stroke-linecap="round"/>
  <ellipse cx="${x+w*.7-12}" cy="${y-h*.4}" rx="16" ry="7" fill="${col}" transform="rotate(-30 ${x+w*.7-12} ${y-h*.4})"/>
  <ellipse cx="${x+w*1.6+12}" cy="${y-h*.72}" rx="16" ry="7" fill="${col}" transform="rotate(30 ${x+w*1.6+12} ${y-h*.72})"/>`;
}
// underwater(t): full-stage underwater background: blue water, soft light rays, sandy floor from about
// y=560, pebbles and swaying seaweed at the left and right edges (keeps x=260..1020 clear for the action).
function underwater(t){
  let s=`<defs><linearGradient id="uw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FD0F7"/><stop offset="1" stop-color="#1D79B8"/></linearGradient></defs>
  <rect width="1280" height="720" fill="url(#uw)"/>`;
  for(let k=0;k<4;k++){const x=180+k*300+20*Math.sin(t*.4+k);s+=`<path d="M${x},0 L${x+90},0 L${x-60},560 L${x-170},560Z" fill="#fff" opacity=".07"/>`;}
  s+=`<path d="M0,575 Q320,545 640,568 T1280,560 L1280,720 L0,720Z" fill="#F2D89B"/><path d="M0,620 Q400,600 800,618 T1280,610 L1280,720 L0,720Z" fill="#E8C985"/>`;
  [[90,598,14],[150,606,9],[1150,596,13],[1210,606,8],[520,580,7]].forEach(([x,y,r])=>{s+=`<ellipse cx="${x}" cy="${y}" rx="${r*1.4}" ry="${r}" fill="#B7A27A"/>`;});
  s+=seaweed(60,590,260,t,0)+seaweed(130,600,180,t,1,'#5CC85C')+seaweed(200,595,120,t,2)+seaweed(1100,592,220,t,3,'#5CC85C')+seaweed(1180,600,280,t,4)+seaweed(1240,596,150,t,5,'#5CC85C');
  return s;
}

/* ---------- webbed foot (episode 87) ---------- */
// webFoot(x,y,s,rot,legLen): big orange duck foot for close-ups: the leg comes down from (x,y) and
// the webbed foot (three toes joined by skin) spreads out below it. About 170 wide and legLen+110 tall
// at s=1. rot = rotation in degrees around the top of the leg (for paddling).
function webFoot(x,y,s=1,rot=0,legLen=70){
  const L=legLen;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <rect x="-11" y="0" width="22" height="${L+8}" rx="11" fill="#F27A12"/>
  <path d="M-10,${L} L-84,${L+86} Q-58,${L+70} -40,${L+92} Q-20,${L+78} 0,${L+106} Q20,${L+78} 40,${L+92} Q58,${L+70} 84,${L+86} L10,${L} Z" fill="#FF8C1A"/>
  <path d="M0,${L+4} L-80,${L+84} M0,${L+4} L0,${L+102} M0,${L+4} L80,${L+84}" stroke="#D96B00" stroke-width="7" stroke-linecap="round" fill="none"/>
  <ellipse cx="-30" cy="${L+52}" rx="14" ry="6" fill="#FFB061" opacity=".7" transform="rotate(-40 -30 ${L+52})"/></g>`;
}

/* ---------- bird feeder and seed bag (episode 88) ---------- */
// birdFeeder(x,y,s,fill): open wooden tray feeder hanging from two ropes, origin at the little ring at the
// top (about 190 wide and 112 tall at s=1). The tray spans x-92..x+92, its top edge at y+90*s and its bottom at
// y+112*s (standing on the ground: y = 408). fill = 0..1 how many seeds lie in the tray.
// A small bird (s .45) perches on the tray at (x +-50, y+92*s).
function birdFeeder(x,y,s=1,fill=0){
  let seeds='';const n=Math.round(clamp(fill)*22);
  for(let k=0;k<n;k++){const sx=-70+((k*37)%141), sy=86-(k%3)*5-(k>11?4:0);
    seeds+=`<ellipse cx="${sx}" cy="${sy}" rx="7" ry="5" fill="${k%2?'#8A5A2B':'#C9A26B'}" transform="rotate(${(k*47)%180} ${sx} ${sy})"/>`;}
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M0,0 L-80,90 M0,0 L80,90" stroke="#B98A5A" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="0" cy="0" r="8" fill="none" stroke="#8A5A2B" stroke-width="4"/>
  ${seeds}
  <rect x="-92" y="88" width="184" height="24" rx="6" fill="#B07A45"/>
  <rect x="-92" y="88" width="184" height="9" rx="4" fill="#C98F55"/>
  <path d="M-12,99 a6,6 0 0 1 12,0 a6,6 0 0 1 12,0 q0,8 -12,14 q-12,-6 -12,-14z" transform="translate(0,-2)" fill="#FF5D8F"/></g>`;
}
// seedBag(x,y,s,rot,open): small round brown sack of seeds, origin at its CENTRE (about 100 wide and 120 tall
// at s=1); its mouth is at (0,-56) before turning. rot turns it about its centre (rot -120 points the mouth
// down and to the left, for pouring). open = true shows the seeds in the open mouth.
function seedBag(x,y,s=1,rot=0,open=true){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <path d="M-30,-40 Q-60,-20 -52,22 Q-46,58 0,58 Q46,58 52,22 Q60,-20 30,-40 Z" fill="#D9A866"/>
  <ellipse cx="-22" cy="4" rx="12" ry="24" fill="#E8C08A" opacity=".8"/>
  <path d="M-30,-40 L-36,-56 L36,-56 L30,-40 Z" fill="#C8955A"/>
  ${open?`<ellipse cx="0" cy="-56" rx="36" ry="9" fill="#8A5A2B"/><circle cx="-12" cy="-58" r="4" fill="#C9A26B"/><circle cx="8" cy="-57" r="4" fill="#C9A26B"/>`:''}
  <rect x="-33" y="-44" width="66" height="7" rx="3" fill="#8A5A2B"/>
  <circle cx="0" cy="18" r="16" fill="#FFF3D6"/><ellipse cx="0" cy="18" rx="6" ry="8" fill="#8A5A2B"/></g>`;
}

/* ---------- thirsty flower (episode 90) ---------- */
// thirstyFlower(x,y,h,col,droop,t,i,o): garden flower standing on the ground at (x,y), stem height h.
// droop = 0 stands up straight and bright, 1 hangs its head down to the right (thirsty), anything between
// animates it perking up. col must be a hex colour. o = {s, face, asleep}: a small face on the centre when
// it stands up (droop < .3). Standing, the head centre is at (x, y-h*s); the petals reach about 40 px further.
function thirstyFlower(x,y,h,col,droop,t,i=0,o={}){
  const d=clamp(droop), s=o.s||1, sw=Math.sin(t*1.3+i*1.7)*2.5*(1-d);
  const hx=d*h*.42, hy=-h*(1-.38*d), c=mix(col,'#B9A88C',d*.4), pk=1-.15*d;
  let head='';
  for(let k=0;k<6;k++){const a=k*Math.PI/3;head+=`<circle cx="${(Math.cos(a)*22).toFixed(1)}" cy="${(Math.sin(a)*22).toFixed(1)}" r="17" fill="${c}"/>`;}
  head+=`<circle r="15" fill="${mix('#FFB703','#C9A04A',d*.5)}"/>`;
  if(o.face&&d<.3){
    head+=o.asleep?`<path d="M-9,-3 Q-6,0 -3,-3 M3,-3 Q6,0 9,-3" stroke="#7a4b00" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
      :`<circle cx="-6" cy="-3" r="2.8" fill="#7a4b00"/><circle cx="6" cy="-3" r="2.8" fill="#7a4b00"/>`;
    head+=`<path d="M-6,5 Q0,10 6,5" stroke="#7a4b00" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${x},${y}) scale(${s}) rotate(${sw})">
  <path d="M0,0 Q${6+d*4},${-h*(1-.05*d)} ${hx.toFixed(1)},${hy.toFixed(1)}" stroke="${mix('#2F9E44','#7C9A3C',d*.5)}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <ellipse cx="17" cy="${-h*.32}" rx="18" ry="8" fill="${mix('#3FA34D','#8FA04A',d*.5)}" transform="rotate(${-28+d*50} 17 ${-h*.32})"/>
  <ellipse cx="-17" cy="${-h*.26}" rx="18" ry="8" fill="${mix('#47AD47','#8FA04A',d*.5)}" transform="rotate(${28-d*50} -17 ${-h*.26})"/>
  <g transform="translate(${hx.toFixed(1)},${hy.toFixed(1)}) rotate(${d*105}) scale(${pk})">${head}</g></g>`;
}

/* ---------- ladybird's flower (episode 96) ---------- */
// bigFlowerTop(x,y,h,s,t,i): the top of the petals of thirstyFlower(x,y,h,col,0,t,i,{s}) standing up straight,
// following its gentle sway: returns [x,y] where a small friend can stand on the flower.
function bigFlowerTop(x,y,h,s,t,i=0){
  const a=Math.sin(t*1.3+i*1.7)*2.5*Math.PI/180, r=(h+36)*s;
  return [x+Math.sin(a)*r, y-Math.cos(a)*r];
}

/* ---------- hedgehog (episode 99) ---------- */
// hedgehog({eye, asleep, yawn, curled}): little brown hedgehog facing right, origin at its feet
// (about 150 wide and 105 tall at s=1). Soft rounded spines on the back, cream face, dark nose.
// yawn = 0..1 opens a small mouth. curled = true draws her curled up in a round ball (about 115 wide,
// 95 tall) with only her sleepy face and nose peeking out at the lower right: for sleeping in a nest of leaves.
const HEDGE_SPINES=(function(){
  const sp=(cx,cy,rx,ry,a0,a1,n,len)=>{let d='';for(let k=0;k<=n;k++){
    const a=(a0+(a1-a0)*k/n)*Math.PI/180, b=(a0+(a1-a0)*(k+.5)/n)*Math.PI/180;
    const x=cx+Math.cos(a)*rx, y=cy-Math.sin(a)*ry;
    d+=(k?'L':'M')+x.toFixed(1)+','+y.toFixed(1)+' ';
    if(k<n)d+='L'+(cx+Math.cos(b)*(rx+len)).toFixed(1)+','+(cy-Math.sin(b)*(ry+len)).toFixed(1)+' ';}
    return d+'Z';};
  return {back:sp(-12,-44,62,42,205,25,14,20), ball:sp(0,-48,50,44,0,360,20,16)};
})();
function hedgehog(o={}){
  const e=o.eye==null?1:o.eye, D='#7A4E2D', M='#9C6A42', F='#F3D6A8', P='#FF9AA2';
  const shut=(x,y)=>`<path d="M${x-7},${y} Q${x},${y+7} ${x+7},${y}" stroke="#3a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if(o.curled) return `
  <path d="${HEDGE_SPINES.ball}" fill="${D}" stroke="${D}" stroke-width="7" stroke-linejoin="round"/>
  <circle cx="0" cy="-48" r="48" fill="${M}"/>
  <circle cx="-18" cy="-70" r="10" fill="#B07C50" opacity=".7"/>
  <ellipse cx="26" cy="-26" rx="27" ry="21" fill="${F}"/>
  ${shut(22,-30)}
  <circle cx="16" cy="-17" r="6" fill="${P}" opacity=".8"/>
  <circle cx="50" cy="-24" r="7" fill="#3a2a1a"/>`;
  const eye=o.asleep?shut(42,-56)
    :`<g transform="translate(42,-56) scale(1,${e})"><circle r="7" fill="#2b1d12"/><circle cx="2.2" cy="-2.4" r="2.4" fill="#fff"/></g>`;
  const y=clamp(o.yawn||0), mouth=y>.05
    ?`<ellipse cx="60" cy="-26" rx="${5+3*y}" ry="${2+8*y}" fill="#B5485D"/>`
    :`<path d="M52,-27 Q58,-22 64,-28" stroke="#5a3418" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `
  <ellipse cx="-36" cy="-5" rx="14" ry="7" fill="${D}"/><ellipse cx="24" cy="-5" rx="14" ry="7" fill="${D}"/>
  <path d="${HEDGE_SPINES.back}" fill="${D}" stroke="${D}" stroke-width="7" stroke-linejoin="round"/>
  <ellipse cx="-12" cy="-44" rx="60" ry="40" fill="${M}"/>
  <circle cx="-40" cy="-62" r="9" fill="#B07C50" opacity=".7"/><circle cx="-6" cy="-72" r="7" fill="#B07C50" opacity=".7"/>
  <path d="M10,-74 Q52,-74 70,-42 Q82,-34 84,-28 Q70,-12 40,-12 Q14,-12 8,-34 Z" fill="${F}"/>
  <ellipse cx="0" cy="-26" rx="26" ry="18" fill="${F}"/>
  <circle cx="20" cy="-74" r="10" fill="${F}"/><circle cx="20" cy="-74" r="5" fill="${P}"/>
  <circle cx="84" cy="-31" r="7" fill="#3a2a1a"/><circle cx="86" cy="-34" r="2" fill="#fff" opacity=".7"/>
  <circle cx="40" cy="-38" r="7.5" fill="${P}" opacity=".8"/>
  ${eye}${mouth}`;
}

/* ---------- bun stall (episode 101) ---------- */
// bunStall(x,y,s): little market stall standing on the ground at (x,y), about 470 wide at s=1.
// The counter top (put things on it) is at y-92*s; the striped awning hangs from y-275*s down to
// about y-212*s (its scallops), on two wooden poles at x-215*s and x+215*s. Its flat roof top is at y-275*s.
function bunStall(x,y,s=1){
  let stripes='',awn='',scal='';
  for(let i=0;i<10;i++){if(i%2===0)stripes+=`<rect x="${-220+i*44}" y="-78" width="44" height="78" fill="#FFD1DF"/>`;}
  for(let i=0;i<10;i++){const x0=-250+i*50;
    awn+=`<path d="M${x0},-275 L${x0+50},-275 L${x0+50},-232 L${x0},-232 Z" fill="${i%2?'#FFF6E0':'#FF5D8F'}"/>`;
    scal+=`<path d="M${x0},-233 Q${x0+25},-200 ${x0+50},-233 Z" fill="${i%2?'#FFF6E0':'#FF5D8F'}"/>`;}
  return `<g transform="translate(${x},${y}) scale(${s})">
  <rect x="-223" y="-240" width="16" height="240" rx="6" fill="#9C6B3F"/><rect x="207" y="-240" width="16" height="240" rx="6" fill="#9C6B3F"/>
  <rect x="-220" y="-78" width="440" height="78" fill="#FFF6E0"/>${stripes}
  <rect x="-234" y="-96" width="468" height="20" rx="8" fill="#B8875A"/><rect x="-226" y="-96" width="452" height="6" rx="3" fill="#D9AE78"/>
  ${awn}${scal}<rect x="-256" y="-281" width="512" height="10" rx="5" fill="#E04A7C"/></g>`;
}

/* ---------- winter tree (episode 103) ---------- */
// winterTree(x,y,s,snow): the round tree of episode 10 in winter: bare branches with soft snow on top,
// origin at the foot of the trunk (branches cover about x-150..x+150, y-420..y-200 at s=1).
// snow = 0..1 how much snow lies on the branches.
function winterTree(x,y,s=1,snow=1){
  const B=[['M0,-215 Q-50,-260 -120,-300',20],['M0,-215 Q55,-255 125,-285',20],['M0,-220 Q-8,-320 4,-420',22],
    ['M-60,-262 Q-60,-320 -100,-370',12],['M60,-252 Q70,-310 110,-350',12],['M-2,-330 Q-40,-360 -50,-400',10],
    ['M2,-310 Q40,-340 60,-395',10],['M-100,-292 Q-135,-300 -150,-330',9],['M100,-275 Q135,-280 150,-310',9]];
  let br='',sn='';
  B.forEach(([d,w])=>{br+=`<path d="${d}" stroke="#9C6B3F" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    if(snow>0)sn+=`<path d="${d}" stroke="#FFFFFF" stroke-width="${(w*.55).toFixed(1)}" fill="none" stroke-linecap="round" transform="translate(0,${-w*.45})" opacity="${snow}"/>`;});
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-30,0 Q-22,-110 -24,-230 L24,-230 Q22,-110 30,0 Z" fill="#9C6B3F"/>
  <path d="M-30,0 Q-40,-6 -48,0 M30,0 Q40,-6 48,0" stroke="#9C6B3F" stroke-width="12" stroke-linecap="round"/>
  <ellipse cx="-8" cy="-150" rx="7" ry="12" fill="#7E5230"/>${br}${sn}</g>`;
}

/* ---------- one long shared scarf (episode 105) ---------- */
// scarfWrap(x,y,w,col): the part of a long red-and-white striped scarf wrapped round a neck, centred at (x,y),
// w wide and 26 tall. Draw it inside the character's place() after the character. Neck centres used:
// duck (Lulu) (32,-78) w 80; bunny (0,-74) w 84; kitten (0,-72) w 88.
function scarfWrap(x,y,w=80,col='#E63946'){
  const h=w/2;
  return `<g transform="translate(${x},${y})"><rect x="${-h}" y="-13" width="${w}" height="26" rx="13" fill="${col}"/>
  <rect x="${-w/4-4}" y="-13" width="8" height="26" fill="#fff"/><rect x="${w/4-4}" y="-13" width="8" height="26" fill="#fff"/>
  <path d="M${-h+12},-6 Q0,-10 ${h-12},-6" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/></g>`;
}
// scarfBand(ax,ay,bx,by,sag,col,loose): a length of the same scarf (22 wide, white stripes across) from (ax,ay)
// to (bx,by), hanging down by sag in the middle. loose = true adds a little fringe at the (bx,by) end.
function scarfBand(ax,ay,bx,by,sag=0,col='#E63946',loose=false){
  const cx=(ax+bx)/2, cy=(ay+by)/2+sag*2, d=`M${ax.toFixed(1)},${ay.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`;
  let s=`<path d="${d}" stroke="${col}" stroke-width="22" fill="none" stroke-linecap="round"/>
  <path d="${d}" stroke="#fff" stroke-width="22" fill="none" stroke-dasharray="8 26" stroke-dashoffset="-18"/>`;
  if(loose){let dx=bx-cx, dy=by-cy; const L=Math.hypot(dx,dy)||1; dx/=L; dy/=L; const px=-dy, py=dx;
    for(let k=-1.5;k<=1.5;k++){const x0=bx+px*k*6+dx*8, y0=by+py*k*6+dy*8;
      s+=`<path d="M${x0.toFixed(1)},${y0.toFixed(1)} l${(dx*16).toFixed(1)},${(dy*16).toFixed(1)}" stroke="${col}" stroke-width="4.5" stroke-linecap="round"/>`;}}
  return s;
}

/* ---------- wooden bridge block (episode 107) ---------- */
// woodBlock(x,y,rot,s,col): flat wooden block, 76 x 42 at s=1 (same size as iceBlock), origin at the
// middle of its bottom edge (a block on the ground has y=520). rot turns it around its centre.
// col = wood colour (default warm honey brown); a darker bottom edge, two grain lines and a knot.
function woodBlock(x,y,rot=0,s=1,col='#D9954A'){
  return `<g transform="translate(${x},${y-21*s}) rotate(${rot}) scale(${s})">
  <rect x="-38" y="-21" width="76" height="42" rx="8" fill="${mix(col,'#000000',.22)}"/>
  <rect x="-38" y="-21" width="76" height="36" rx="8" fill="${col}"/>
  <path d="M-28,-9 Q-6,-13 14,-9 T30,-10" stroke="${mix(col,'#000000',.15)}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M-30,4 Q-10,0 8,4" stroke="${mix(col,'#000000',.15)}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse cx="22" cy="4" rx="5" ry="3.5" fill="${mix(col,'#000000',.2)}"/>
  <rect x="-30" y="-17" width="22" height="5" rx="2.5" fill="#fff" opacity=".35"/></g>`;
}

/* ---------- colour sorting bins (episode 109) ---------- */
// binBack(x,y,col,s) and binFront(x,y,col,word,s): an open plastic toy bin, origin at the middle of its
// bottom (about 300 wide, 120 tall at s=1). Draw binBack, then things inside it (their bottoms near
// y-60*s), then binFront: the front hides the lower part of what is inside. word = still text on the
// front (for example 'red'), in white, or '' for none.
function binBack(x,y,col='#E63946',s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-150,-120 L150,-120 L140,-132 L-140,-132 Z" fill="${mix(col,'#000000',.35)}"/></g>`;
}
function binFront(x,y,col='#E63946',word='',s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-150,-120 L150,-120 L132,-6 Q130,0 122,0 L-122,0 Q-130,0 -132,-6 Z" fill="${col}"/>
  <rect x="-158" y="-128" width="316" height="20" rx="10" fill="${mix(col,'#ffffff',.25)}"/>
  <path d="M-122,-92 L-114,-26" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".3"/>
  ${word?`<text y="-36" text-anchor="middle" font-size="54" fill="#fff">${word}</text>`:''}</g>`;
}

/* ---------- music instruments (episode 110) ---------- */
// drum(x,y,s,ht): red toy drum standing on the ground, origin at the middle of its bottom (about 180 wide
// and 135 tall at s=1). ht = time since it was hit (seconds, or a big number for still): the skin wobbles
// and two soft rings spread out. drumStick(x,y,s,rot): stick whose round cream tip is at (x,y), the stick
// runs 100 down from it (rot turns it about the tip).
function drum(x,y,s=1,ht=9){
  const w=ht<1?Math.exp(-ht*6)*Math.cos(ht*28):0, k=Math.max(0,1-ht/.6);
  let cords='';for(let i=0;i<5;i++){const a=-75+i*30;cords+=`M${a},-112 L${a+15},-18 L${a+30},-112 `;}
  return `<g transform="translate(${x},${y}) scale(${s})">
  ${k>0?`<ellipse cx="0" cy="-122" rx="${84+60*(1-k)}" ry="${24+16*(1-k)}" fill="none" stroke="#fff" stroke-width="5" opacity="${k*.7}"/>`:''}
  <path d="M-82,-118 L82,-118 L82,-14 Q82,0 0,0 Q-82,0 -82,-14 Z" fill="#FF5D5D"/>
  <path d="${cords}" stroke="#FFF3D6" stroke-width="5" fill="none" stroke-linejoin="round"/>
  <rect x="-86" y="-24" width="172" height="16" rx="8" fill="#3FA9F5"/>
  <rect x="-86" y="-124" width="172" height="16" rx="8" fill="#3FA9F5"/>
  <ellipse cx="0" cy="${-124-4*w}" rx="80" ry="${22+4*w}" fill="#FFF3D6"/>
  <ellipse cx="-24" cy="${-128-4*w}" rx="26" ry="6" fill="#fff" opacity=".7"/>
  <rect x="-70" y="-100" width="10" height="60" rx="5" fill="#fff" opacity=".25"/></g>`;
}
function drumStick(x,y,s=1,rot=0){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-4.5" y="0" width="9" height="100" rx="4.5" fill="#C98545"/><circle r="11" fill="#FFF3D6"/><circle cx="-3" cy="-3" r="3.5" fill="#fff"/></g>`;
}
// triangleStand(x,y,top,ht): a little wooden stand (post on the left at x-100, arm along y=top) with a
// silver music triangle hanging from a red string at x (about 125 wide, its bottom at top+150).
// ht = time since it was struck: it swings a little. triangleBeater(x,y,s,rot): thin silver
// rod with its end at (x,y), running 90 down from it.
function triangleStand(x,y,top=300,ht=9){
  const sw=ht<2?6*Math.exp(-ht*2.5)*Math.sin(ht*9):0;
  return `<rect x="${x-108}" y="${top-10}" width="16" height="${y-top+10}" rx="6" fill="#A8672E"/>
  <rect x="${x-130}" y="${y-14}" width="60" height="14" rx="7" fill="#8A5224"/>
  <rect x="${x-110}" y="${top-12}" width="130" height="14" rx="7" fill="#C98545"/>
  <g transform="translate(${x},${top}) rotate(${sw})">
  <line x1="0" y1="0" x2="0" y2="30" stroke="#E63946" stroke-width="4"/>
  <path d="M8,40 L66,146 L-66,146 L-6,42" stroke="#B9C4D3" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M10,48 L56,132" stroke="#fff" stroke-width="3" opacity=".8" stroke-linecap="round"/></g>`;
}
function triangleBeater(x,y,s=1,rot=0){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-3.5" y="0" width="7" height="90" rx="3.5" fill="#B9C4D3"/><rect x="-6" y="60" width="12" height="34" rx="6" fill="#E63946"/></g>`;
}
// shaker(x,y,s,rot): a round toy shaker on a short handle, origin at the bottom of the handle (about 70
// wide and 150 tall at s=1). rot turns it about the bottom of the handle.
function shaker(x,y,s=1,rot=0){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <rect x="-8" y="-70" width="16" height="70" rx="8" fill="#C98545"/>
  <ellipse cx="0" cy="-108" rx="34" ry="42" fill="#FF9F1C"/>
  <path d="M-33,-100 Q0,-84 33,-100" stroke="#FFD93B" stroke-width="9" fill="none"/>
  <circle cx="-12" cy="-126" r="5" fill="#FFD93B"/><circle cx="10" cy="-132" r="5" fill="#FFD93B"/><circle cx="16" cy="-114" r="5" fill="#FFD93B"/>
  <ellipse cx="-16" cy="-124" rx="7" ry="12" fill="#fff" opacity=".35"/></g>`;
}

/* ---------- seaside (episode 113) ---------- */
// crab({eye, claw, step, asleep}): little round red crab seen from the front, origin at its feet (about 190 wide
// with claws and 120 tall at s=1). Eyes on two short stalks. claw = 0..1 claws open and wave up a little,
// step = walking phase in radians (legs shuffle). asleep = eyes closed (episode 218).
function crab(o={}){
  const e=o.eye==null?1:o.eye, c=clamp(o.claw||0), st=o.step||0, R='#F2554A', D='#D63C33';
  const leg=(sx,k)=>{const w=5*Math.sin(st+k*1.3);return `<path d="M${sx*40},${-30+k*10} Q${sx*(66+k*4)},${-40+k*8+w} ${sx*(74+k*6)},${-2+w*.4}" stroke="${D}" stroke-width="9" fill="none" stroke-linecap="round"/>`;};
  const claw=sx=>{const a=sx*(-10-22*c);return `<g transform="translate(${sx*58},-58) rotate(${a})">
    <path d="M0,0 Q${sx*14},-26 ${sx*22},-44" stroke="${R}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <g transform="translate(${sx*24},-58)"><ellipse rx="20" ry="17" fill="${R}"/>
    <path d="M${sx*-2},-6 L${sx*6},-24 L${sx*16},-12 Z" fill="${R}" transform="rotate(${sx*-22*c})"/>
    <path d="M${sx*-4},-4 L${sx*10},-20" stroke="${D}" stroke-width="3.5" stroke-linecap="round"/></g></g>`;};
  const eye=x=>`<path d="M${x},-82 L${x},-108" stroke="${R}" stroke-width="8" stroke-linecap="round"/>
    <g transform="translate(${x},-114)">${o.asleep?`<circle r="13" fill="${R}"/><path d="M-7,0 Q0,6 7,0" stroke="#7a1d18" stroke-width="3.5" fill="none" stroke-linecap="round"/>`:`<circle r="13" fill="#fff"/><g transform="scale(1,${e})"><circle cy="1" r="7.5" fill="#2b1d12"/><circle cx="2.4" cy="-1.6" r="2.6" fill="#fff"/></g>`}</g>`;
  return `${[0,1,2].map(k=>leg(-1,k)+leg(1,k)).join('')}${claw(-1)}${claw(1)}${eye(-20)}${eye(20)}
  <ellipse cx="0" cy="-48" rx="58" ry="40" fill="${R}"/>
  <ellipse cx="-18" cy="-66" rx="16" ry="8" fill="#fff" opacity=".3" transform="rotate(-20 -18 -66)"/>
  <circle cx="-32" cy="-40" r="8" fill="#FF9AA2" opacity=".85"/><circle cx="32" cy="-40" r="8" fill="#FF9AA2" opacity=".85"/>
  <path d="M-12,-36 Q0,-26 12,-36" stroke="#7a1d18" stroke-width="4" fill="none" stroke-linecap="round"/>`;
}
// seashell(x,y,s,col,rot): fan-shaped scallop shell standing on the sand, origin at the middle of its
// bottom (about 120 wide and 110 tall at s=1). col = main colour (default soft pink).
function seashell(x,y,s=1,col='#FFB4C2',rot=0){
  let ribs='';for(let k=-2;k<=2;k++){const a=k*.42;ribs+=`<path d="M0,-14 L${(Math.sin(a)*80).toFixed(1)},${(-14-Math.cos(a)*80).toFixed(1)}" stroke="#fff" stroke-width="4.5" opacity=".55" stroke-linecap="round"/>`;}
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <ellipse cx="0" cy="-2" rx="56" ry="7" fill="#000" opacity=".12"/>
  <path d="M-14,-4 L-26,-24 L26,-24 L14,-4 Z" fill="${col}"/>
  <path d="M0,-14 L-60,-58 Q-62,-102 -26,-106 Q0,-116 26,-106 Q62,-102 60,-58 Z" fill="${col}"/>
  ${ribs}
  <path d="M-60,-58 Q-30,-52 0,-14 Q30,-52 60,-58" fill="none" stroke="#000" stroke-width="3" opacity=".06"/></g>`;
}

/* ---------- bath tub and mud (episode 115) ---------- */
// mudPuddle(x,y,w,rip): flat brown mud puddle on the ground, centred at (x,y), half width w.
// rip = 0..1 an expanding ring (pass -1 for none). Draw it before the characters.
function mudPuddle(x,y,w=150,rip=-1){
  let s=`<ellipse cx="${x}" cy="${y+3}" rx="${w}" ry="${w*.17}" fill="#5E3F24"/>
  <ellipse cx="${x-w*.03}" cy="${y}" rx="${w*.88}" ry="${w*.12}" fill="#8A6440"/>
  <ellipse cx="${x-w*.42}" cy="${y-w*.03}" rx="${w*.16}" ry="${w*.022}" fill="#C9A57E" opacity=".7"/>
  <circle cx="${x+w*.35}" cy="${y-w*.02}" r="${w*.04}" fill="#6E4C2C"/>`;
  if(rip>=0&&rip<1)s+=`<ellipse cx="${x}" cy="${y}" rx="${w*.15+w*.7*rip}" ry="${(w*.15+w*.7*rip)*.14}" fill="none" stroke="#C9A57E" stroke-width="4" opacity="${(1-rip)*.8}"/>`;
  return s;
}
// mudSplash(x,y,u,s,half): like splash() but brown mud drops. Draw it after the character that lands.
function mudSplash(x,y,u,s=1,half=80){
  if(u<=0||u>=1)return '';let r='';
  const D=[[-1,.15,.75],[-1,.55,1],[-1,1,.6],[1,.15,.7],[1,.55,1],[1,1,.55]];
  D.forEach(([d,f,h],k)=>{const px=x+d*(half+100*s*f*eout(u)+10*s), py=y-Math.sin(Math.PI*u)*75*s*h, op=clamp((1-u)*2.5);
    r+=`<circle cx="${px}" cy="${py}" r="${(12-5*u)*s}" fill="#7A5230" opacity="${op}"/>`;});
  return r;
}
// tubBack(x,y,w,n) and tubFront(x,y,w,n): a little round pink bath tub standing on the ground, origin at the
// middle of its bottom (2*w wide, 80 tall). Draw tubBack, then the character standing inside at (x+..,y),
// then tubFront, which covers the character's legs and lower body. n = night 0..1 darkens the water a little.
function tubBack(x,y,w=120,n=0){
  return `<ellipse cx="${x}" cy="${y-80}" rx="${w}" ry="${w*.2}" fill="#FFC2D4"/>
  <ellipse cx="${x}" cy="${y-78}" rx="${w*.9}" ry="${w*.15}" fill="${mix('#8FD3FF','#3B5F92',n)}"/>`;
}
function tubFront(x,y,w=120,n=0){
  const ry=w*.15, wx=w*.9;
  return `<path d="M${x-wx},${y-78} A${wx},${ry} 0 0 0 ${x+wx},${y-78} Z" fill="${mix('#8FD3FF','#3B5F92',n)}" opacity=".85"/>
  <path d="M${x-w},${y-80} Q${x-w},${y-80+w*.22} ${x},${y-80+w*.22} Q${x+w},${y-80+w*.22} ${x+w},${y-80} L${x+w*.86},${y-10} Q${x+w*.84},${y} ${x+w*.7},${y} L${x-w*.7},${y} Q${x-w*.84},${y} ${x-w*.86},${y-10} Z" fill="#FF8FB1"/>
  <path d="M${x-w*.93},${y-44} Q${x},${y-30} ${x+w*.93},${y-44}" stroke="#FFFFFF" stroke-width="8" fill="none" opacity=".7" stroke-linecap="round"/>
  <path d="M${x-w},${y-80} Q${x},${y-80+w*.22+6} ${x+w},${y-80}" stroke="#FFC2D4" stroke-width="10" fill="none" stroke-linecap="round"/>
  <ellipse cx="${x-w*.55}" cy="${y-58}" rx="${w*.1}" ry="6" fill="#fff" opacity=".45"/>`;
}
// foam(x,y,s,o): a little cluster of white soap foam centred at (x,y), opacity o.
function foam(x,y,s=1,o=1){
  if(o<=0)return '';
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}" fill="#fff"><circle cx="-14" cy="2" r="12"/><circle cx="0" cy="-6" r="15"/><circle cx="15" cy="2" r="11"/><circle cx="2" cy="8" r="10"/><circle cx="-4" cy="-10" r="4" fill="#BFE6FF"/></g>`;
}

/* ---------- little brook (episode 121) ---------- */
// brook(x,t,n): a little brook seen from the side, flowing from the far hills (y about 466) towards us across the
// meadow at x. About 100 wide at the ground line y=520 (x-50..x+50) and wider lower down (x-120..x+130 at y=720).
// Little ripples drift towards the viewer. n = night 0..1. Draw it after bg() and before the characters;
// characters stand on either side of it (x-60 or less, x+60 or more) or jump over it.
function brook(x,t,n=0){
  const W=mix('#4DB8F0','#2B4C8C',n), L=mix('#8FD8FF','#45689E',n), E=mix('#4E9E3A','#26493E',n);
  const hw=y=>y<520?lerp(12,50,(y-466)/54):lerp(50,125,(y-520)/200);
  let s=`<path d="M${x-12},466 Q${x-30},494 ${x-50},520 Q${x-84},610 ${x-120},720 L${x+130},720 Q${x+90},610 ${x+50},520 Q${x+30},494 ${x+12},466 Z" fill="${W}"/>`;
  s+=`<path d="M${x-12},466 Q${x-30},494 ${x-50},520 Q${x-84},610 ${x-120},720" stroke="${E}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  s+=`<path d="M${x+12},466 Q${x+30},494 ${x+50},520 Q${x+90},610 ${x+130},720" stroke="${E}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  for(let k=0;k<6;k++){const q=((t*.22+k/6)%1), y=470+q*250, w=hw(y)*.45, dx=(k%2?.25:-.25)*hw(y);
    s+=`<path d="M${(x+dx-w).toFixed(1)},${y.toFixed(1)} q${(w/2).toFixed(1)},${(-3-4*q).toFixed(1)} ${w.toFixed(1)},0" stroke="${L}" stroke-width="${(2.5+3*q).toFixed(1)}" fill="none" stroke-linecap="round" opacity="${(.9*Math.sin(Math.PI*q)).toFixed(2)}"/>`;}
  return s;
}

/* ---------- drawing easel and crayon stroke (episode 124) ---------- */
// easel(x,y,n): a wooden drawing easel standing on the ground at (x,y) with a big sheet of paper.
// The paper covers x-150..x+150, y-290..y-70 (300 x 220); draw the picture on it afterwards with
// crayonLine(). A little ledge under the paper is at y-66. The easel top reaches y-312. n = night 0..1.
function easel(x,y,n=0){
  const W=mix('#B8875A','#5E4A52',n), D=mix('#9C6B3F','#4A3A44',n), P=mix('#FFFDF5','#9FA3C9',n);
  return `<g transform="translate(${x},${y})">
  <path d="M-8,-300 L22,0" stroke="${D}" stroke-width="14" stroke-linecap="round"/>
  <path d="M-110,0 L-20,-312" stroke="${W}" stroke-width="16" stroke-linecap="round"/>
  <path d="M110,0 L20,-312" stroke="${W}" stroke-width="16" stroke-linecap="round"/>
  <rect x="-164" y="-302" width="328" height="242" rx="10" fill="${W}"/>
  <rect x="-150" y="-290" width="300" height="220" rx="6" fill="${P}"/>
  <rect x="-172" y="-70" width="344" height="16" rx="7" fill="${D}"/>
  <circle cx="-120" cy="-284" r="6" fill="${mix('#FF5D8F','#7A4A70',n)}"/><circle cx="120" cy="-284" r="6" fill="${mix('#3FA9F5','#40508A',n)}"/></g>`;
}
// crayonLine(d,u,col,w): an SVG path d drawn like a crayon line, u = 0..1 how much of it is drawn so far.
// Round caps, w = line width (default 9). Use it on the easel paper, step by step.
function crayonLine(d,u,col,w=9){
  if(u<=0)return '';
  return `<path d="${d}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="${(1-clamp(u)).toFixed(4)}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// heldCrayon(x,y,col,ang): a small crayon whose tip is at (x,y), its body pointing down-left by ang degrees
// (default 40), as if held by a character standing to the left. About 100 long.
function heldCrayon(x,y,col='#E63946',ang=40){
  return `<g transform="translate(${x},${y}) rotate(${180-ang})">
  <path d="M0,0 L22,-11 L22,11 Z" fill="${col}"/><path d="M0,0 L9,-4.5 L9,4.5 Z" fill="#3a2a1a" opacity=".35"/>
  <rect x="20" y="-12" width="80" height="24" rx="7" fill="${col}"/>
  <rect x="30" y="-12" width="7" height="24" fill="#000" opacity=".18"/><rect x="82" y="-12" width="7" height="24" fill="#000" opacity=".18"/></g>`;
}

/* ---------- frogspawn (episode 126) ---------- */
// frogspawn(x,y,s,hatch,wob): a floating clump of frog eggs, centred at (x,y) (about 260 wide and 170 tall at s=1):
// clear jelly balls, each with a small dark egg in the middle. hatch = 0..1 fades the dark centres
// (the tadpoles have hatched). wob = little gentle wobble (pass t).
const SPAWN=(function(){const p=[];let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let k=0;k<26;k++){const a=k*2.4, d=14*Math.sqrt(k+.5);p.push([Math.cos(a)*d*1.45,Math.sin(a)*d*.85,15+r()*5,r()*6.28]);}return p;})();
function frogspawn(x,y,s=1,hatch=0,wob=0){
  let o=`<g transform="translate(${x},${y}) scale(${s})">`;
  SPAWN.forEach(([px,py,r,ph])=>{const dx=2*Math.sin(wob*1.3+ph), dy=2*Math.cos(wob+ph);
    o+=`<circle cx="${(px+dx).toFixed(1)}" cy="${(py+dy).toFixed(1)}" r="${r.toFixed(1)}" fill="#E8F7FF" opacity=".55" stroke="#fff" stroke-width="2" stroke-opacity=".8"/>`;});
  SPAWN.forEach(([px,py,r,ph])=>{const dx=2*Math.sin(wob*1.3+ph), dy=2*Math.cos(wob+ph);
    if(hatch<1)o+=`<circle cx="${(px+dx).toFixed(1)}" cy="${(py+dy).toFixed(1)}" r="${(r*.32).toFixed(1)}" fill="#2a3a2a" opacity="${(1-hatch).toFixed(2)}"/>`;
    o+=`<circle cx="${(px+dx-r*.35).toFixed(1)}" cy="${(py+dy-r*.4).toFixed(1)}" r="${(r*.18).toFixed(1)}" fill="#fff" opacity=".9"/>`;});
  return o+'</g>';
}

/* ---------- sandcastle (episode 127) ---------- */
// bucket(o): little purple toy bucket with a yellow rim, origin at the middle of its bottom (about 84 wide,
// 80 tall, the handle reaches 112 at s=1). o.inv = true draws it upside down (rim on the ground, no handle),
// o.water = 0..1 shows water inside (upright only), o.col = body colour.
function bucket(o={}){
  const C=o.col||'#9B6BFF', D='#6A4BAA', R='#FFD23F';
  let body=`<path d="M-42,-80 L42,-80 L32,0 L-32,0 Z" fill="${C}"/>
  <path d="M-20,-72 L-16,-8" stroke="#fff" stroke-width="5" opacity=".35" stroke-linecap="round"/>
  <rect x="-46" y="-86" width="92" height="14" rx="7" fill="${R}"/>`;
  if(o.inv) return `<g transform="translate(0,-86) scale(1,-1)">${body}</g>`;
  const w=clamp(o.water||0);
  return `<path d="M-40,-82 Q0,-140 40,-82" stroke="${D}" stroke-width="5" fill="none"/>${body}`
    +(w>0?`<ellipse cx="0" cy="-80" rx="38" ry="6" fill="#7CC8FF" opacity="${w.toFixed(2)}"/>`:'');
}
// sandTower(x,y,w,h,c,wet): a bucket-shaped sand tower standing on the sand, origin at the middle of its
// bottom (w wide at the bottom, h tall). c = 0..1 crumbles it into a low round mound (dry sand falling down).
// wet = 0..1 turns the sand darker (wet sand). Little bumps on top while it stands.
function sandTower(x,y,w,h,c=0,wet=0){
  c=clamp(c);const col=mix('#F3D9A4','#D9AE68',wet), dk=mix('#E2BF7E','#C0924E',wet);
  const H=lerp(h,h*.3,eio(c)), bw=lerp(w,w*1.55,eio(c)), tw=lerp(w*.78,w*.2,eio(c)), bulge=lerp(0,H*.8,eio(c));
  let s=`<g transform="translate(${x},${y})"><ellipse cx="0" cy="2" rx="${bw*.55}" ry="7" fill="#000" opacity=".1"/>
  <path d="M${-bw/2},0 L${-tw/2},${-H} Q0,${-H-bulge} ${tw/2},${-H} L${bw/2},0 Z" fill="${col}"/>`;
  if(c<.4){const o=1-c/.4;
    s+=`<g opacity="${o.toFixed(2)}"><path d="M${-w*.33},${-h*.18} L${w*.33},${-h*.18}" stroke="${dk}" stroke-width="5" stroke-linecap="round"/>
    <path d="M${-w*.3},${-h*.55} L${w*.3},${-h*.55}" stroke="${dk}" stroke-width="5" stroke-linecap="round"/>
    <rect x="${-tw/2}" y="${-H-14}" width="${tw*.26}" height="18" rx="4" fill="${col}"/>
    <rect x="${-tw*.13}" y="${-H-14}" width="${tw*.26}" height="18" rx="4" fill="${col}"/>
    <rect x="${tw/2-tw*.26}" y="${-H-14}" width="${tw*.26}" height="18" rx="4" fill="${col}"/>
    <rect x="-7" y="${-h*.45}" width="14" height="18" rx="7" fill="${dk}"/></g>`;}
  if(c>0&&c<1){for(let k=0;k<7;k++){const a=(k-3)/3, u=c;
    s+=`<circle cx="${(a*bw*.45).toFixed(1)}" cy="${(-H*(1-u)-h*.5*(1-u)*Math.abs(Math.sin(k*1.7))).toFixed(1)}" r="5" fill="${col}" opacity="${(1-u).toFixed(2)}"/>`;}}
  return s+'</g>';
}
// sandFlag(x,y,col,wave): a little stick with a waving flag, origin at the bottom of the stick (about 66 tall).
function sandFlag(x,y,col='#FF5D8F',wave=0){
  const q=5*Math.sin(wave*4);
  return `<g transform="translate(${x},${y})"><rect x="-2.5" y="-66" width="5" height="66" rx="2.5" fill="#8A5A2B"/>
  <path d="M2,-64 Q20,${-62+q} 38,${-54+q*.6} Q20,${-48+q} 2,-44 Z" fill="${col}"/></g>`;
}

/* ---------- hen and her eggs (episode 128) ---------- */
// hen({eye, wing, peck, asleep, body, wingCol}): round brown hen facing right, origin at her feet
// (about 190 wide and 200 tall at s=1, comb included). wing = wing lift in degrees,
// peck = 0..1 tips the head down towards the ground, asleep = closed eye.
// sit = true hides the legs (episode 130: sitting on a nest; place her about 5 px below the nest bottom).
function hen(o={}){
  const e=o.eye==null?1:o.eye, B=o.body||'#C8743A', W=o.wingCol||'#A85A26', pk=clamp(o.peck||0), wing=o.wing||0;
  const eye=o.asleep
    ?`<path d="M27,-138 Q35,-130 43,-138" stroke="#3a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(35,-140) scale(1,${e})"><circle r="7" fill="#2b1d12"/><circle cx="2.3" cy="-2.5" r="2.5" fill="#fff"/></g>`;
  return (o.sit?'':`
  <path d="M-12,-30 L-14,-4 M14,-30 L16,-4" stroke="#F29A1E" stroke-width="7" stroke-linecap="round"/>
  <path d="M-30,-4 L-14,-4 L-2,0 M0,-4 L16,-4 L28,0" stroke="#F29A1E" stroke-width="6" stroke-linecap="round" fill="none"/>`)+`
  <path d="M-58,-78 Q-108,-140 -82,-150 Q-70,-120 -48,-112 Q-92,-160 -60,-162 Q-50,-128 -34,-108 Z" fill="#8A4A1E"/>
  <ellipse cx="-4" cy="-72" rx="68" ry="50" fill="${B}"/>
  <ellipse cx="10" cy="-54" rx="40" ry="24" fill="#E7A066" opacity=".7"/>
  <g transform="rotate(${-20*pk} 30 -100)">
  <path d="M10,-104 Q8,-150 30,-160 Q56,-160 56,-126 Q52,-100 40,-92 Z" fill="${B}"/>
  <path d="M16,-168 Q18,-184 28,-172 Q32,-188 40,-172 Q48,-184 50,-164 Q40,-158 20,-160 Z" fill="#E63946"/>
  <path d="M54,-138 L74,-131 L54,-124 Z" fill="#F6B21B"/>
  <ellipse cx="55" cy="-115" rx="6" ry="10" fill="#E63946"/>
  <circle cx="28" cy="-123" r="7" fill="#FF9AA2" opacity=".75"/>
  ${eye}</g>
  <g transform="rotate(${wing} 0 -88)"><ellipse cx="-16" cy="-74" rx="36" ry="24" fill="${W}"/></g>`;
}
// henEgg(x,y,s,wob): plain cream hen's egg standing on its bottom, origin at its bottom (about 56 wide, 74 tall at s=1)
function henEgg(x,y,s=1,wob=0){
  return `<g transform="translate(${x},${y}) rotate(${wob}) scale(${s})"><path d="M0,-74 C24,-74 28,-30 28,-24 C28,-8 16,0 0,0 C-16,0 -28,-8 -28,-24 C-28,-30 -24,-74 0,-74 Z" fill="#FFF4DE"/>
  <ellipse cx="-9" cy="-48" rx="6" ry="12" fill="#fff" opacity=".9" transform="rotate(12 -9 -48)"/></g>`;
}

/* ---------- episode 130: a little chick hatching ---------- */
// chick({eye, flap, peep, asleep}): fluffy little yellow chick facing right, origin at its feet
// (about 90 wide and 100 tall at s=1, the head top at about y-92). flap = wing lift in degrees,
// peep = 0..1 opens the beak, asleep = closed eye.
function chick(o={}){
  const e=o.eye==null?1:o.eye, f=o.flap||0, pp=clamp(o.peep||0);
  const eye=o.asleep
    ?`<path d="M14,-70 Q20,-64 26,-70" stroke="#3a2a1a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(20,-71) scale(1,${e})"><circle r="5.5" fill="#2b1d12"/><circle cx="1.8" cy="-2" r="2" fill="#fff"/></g>`;
  return `
  <path d="M-10,-14 L-11,-2 M10,-14 L11,-2" stroke="#F29A1E" stroke-width="5" stroke-linecap="round"/>
  <path d="M-20,-2 L-11,-2 L-3,1 M2,-2 L11,-2 L19,1" stroke="#F29A1E" stroke-width="4.5" stroke-linecap="round" fill="none"/>
  <ellipse cx="-2" cy="-36" rx="36" ry="28" fill="#FFD93B"/>
  <path d="M-36,-40 Q-50,-46 -46,-30 Q-42,-34 -34,-30 Z" fill="#FFD93B"/>
  <circle cx="12" cy="-66" r="24" fill="#FFE14D"/>
  <path d="M4,-88 Q2,-100 10,-94 Q12,-104 18,-92 Q24,-98 22,-86 Z" fill="#FFE14D"/>
  <ellipse cx="4" cy="-28" rx="22" ry="13" fill="#FFEC8A" opacity=".8"/>
  <g transform="rotate(${-f} -4 -44)"><ellipse cx="-12" cy="-36" rx="17" ry="11" fill="#F6C026"/></g>
  <path d="M33,${-69-4*pp} L47,-65 L33,-62 Z" fill="#F29A1E"/><path d="M33,-62 L45,${-62+3*pp} L33,${-58+4*pp} Z" fill="#E07C0C"/>
  <circle cx="13" cy="-56" r="5" fill="#FF9AA2" opacity=".75"/>
  ${eye}`;
}
// hatchEgg(x,y,s,o): a hen's egg (same shape and size as henEgg) that cracks open, origin at its bottom.
// o.wob = rocking angle in degrees, o.crack = 0..1 a zigzag crack spreads across its middle.
// hatchEggBottom(x,y,s) = the bottom half alone (zigzag top edge at y-36*s): draw it AFTER a chick standing at (x,y)
// so it covers the chick's feet. hatchEggTop(x,y,s,rot) = the top half alone, its centre at (x,y).
const EGG_ZZ='L-18,-43 L-9,-33 L0,-43 L9,-33 L18,-43 L27,-36';
function hatchEgg(x,y,s=1,o={}){
  const c=clamp(o.crack||0);
  return `<g transform="translate(${x},${y}) rotate(${o.wob||0}) scale(${s})"><path d="M0,-74 C24,-74 28,-30 28,-24 C28,-8 16,0 0,0 C-16,0 -28,-8 -28,-24 C-28,-30 -24,-74 0,-74 Z" fill="#FFF4DE"/>
  <ellipse cx="-9" cy="-48" rx="6" ry="12" fill="#fff" opacity=".9" transform="rotate(12 -9 -48)"/>
  ${c>0?`<path d="M-27,-36 ${EGG_ZZ}" stroke="#8C6A45" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${(120*c).toFixed(1)} 200"/>`:''}</g>`;
}
function hatchEggBottom(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-27,-36 ${EGG_ZZ} L28,-24 C28,-8 16,0 0,0 C-16,0 -28,-8 -28,-24 Z" fill="#FFF4DE"/>
  <path d="M-27,-36 ${EGG_ZZ}" stroke="#E8D6B4" stroke-width="3" fill="none" stroke-linejoin="round"/></g>`;
}
function hatchEggTop(x,y,s=1,rot=0){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><g transform="translate(0,52)"><path d="M-27,-36 ${EGG_ZZ} C27,-50 22,-74 0,-74 C-22,-74 -27,-50 -27,-36 Z" fill="#FFF4DE"/>
  <ellipse cx="-9" cy="-54" rx="5" ry="9" fill="#fff" opacity=".9"/></g></g>`;
}

/* ---------- episode 133: a little mouse ---------- */
// mouse({eye, asleep, ear, tail}): small grey mouse seen from the side, facing right, origin at its feet
// (about 175 wide incl. tail and 146 tall at s=1; use s .75 to .85 so it looks small next to Lulu).
// ear = extra ear wiggle in degrees, tail = tail sway (-1..1), asleep = closed eye.
function mouse(o={}){
  const e=o.eye==null?1:o.eye, ea=o.ear||0, tl=o.tail||0, G='#B7B2C8', D='#A29CB8', L='#E8E4F1', P='#F7A8BE';
  const eye=o.asleep
    ?`<path d="M43,-92 Q50,-85 57,-92" stroke="#3a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(50,-92) scale(1,${e})"><circle r="7" fill="#2b1d12"/><circle cx="2.3" cy="-2.5" r="2.5" fill="#fff"/></g>`;
  const ear=(x,y,r,a)=>`<g transform="rotate(${a} ${x} ${y+r})"><circle cx="${x}" cy="${y}" r="${r}" fill="${G}"/><circle cx="${x+2}" cy="${y+1}" r="${r*.58}" fill="${P}"/></g>`;
  return `
  <path d="M-42,-18 Q-88,${-8+tl*10} -92,${-40+tl*8} Q-96,${-66+tl*6} -74,-64" stroke="${P}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="-16" cy="-4" rx="14" ry="6" fill="${P}"/><ellipse cx="22" cy="-4" rx="14" ry="6" fill="${P}"/>
  ${ear(8,-120,22,-12-ea)}
  <ellipse cx="-4" cy="-42" rx="48" ry="40" fill="${G}"/>
  <ellipse cx="8" cy="-32" rx="28" ry="22" fill="${L}"/>
  <circle cx="34" cy="-84" r="33" fill="${G}"/>
  <ellipse cx="62" cy="-76" rx="20" ry="15" fill="${G}"/>
  ${ear(38,-122,24,10+ea)}
  <circle cx="81" cy="-79" r="7" fill="#FF7FA5"/>
  <path d="M70,-70 L96,-64 M70,-72 L96,-76" stroke="${D}" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="40" cy="-70" r="8" fill="#FF9AA2" opacity=".75"/>
  <path d="M58,-64 Q64,-59 70,-64" stroke="#7a5a6a" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${eye}`;
}

/* ---------- camping lantern (episode 143) ---------- */
// lantern(x,y,g,s): a small battery camping lantern standing on the ground, origin at its feet,
// about 96 tall at s=1. g = 0..1 how brightly it glows (0 = off). Draw it after nightTint() so it glows.
function lantern(x,y,g=1,s=1){
  g=clamp(g);
  return `<g transform="translate(${x},${y}) scale(${s})">
  <defs><radialGradient id="lanternGlow"><stop offset="0" stop-color="#FFE9A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFE9A0" stop-opacity="0"/></radialGradient></defs>
  <circle cx="0" cy="-36" r="70" fill="url(#lanternGlow)" opacity="${g}"/>
  <path d="M-12,-72 Q0,-98 12,-72" stroke="#5a3418" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <rect x="-24" y="-10" width="48" height="10" rx="4" fill="#E2563F"/>
  <rect x="-19" y="-62" width="38" height="54" rx="11" fill="${mix('#B9AE86','#FFE680',g)}"/>
  <rect x="-11" y="-54" width="8" height="36" rx="4" fill="#fff" opacity=".55"/>
  <path d="M-25,-60 Q0,-82 25,-60 Z" fill="#E2563F"/></g>`;
}

/* ---------- tree swing (episode 144) ---------- */
// swing(px,py,L,ang,rider): wooden swing seen from the side, hanging from a branch at (px,py) on ropes
// L long. ang = swing angle in degrees (positive swings the seat to the LEFT). rider = SVG of a
// character placed with its feet at (0,8) (e.g. place(0,8,duck(...),{s:.9})); it moves with the seat.
// The seat top is at py+L when ang = 0. The back rope is drawn behind the rider, the front rope in front.
function swing(px,py,L,ang=0,rider=''){
  return `<g transform="rotate(${ang.toFixed(2)} ${px} ${py})"><g transform="translate(${px},${py+L})">
  <path d="M-4,${-L} L-4,0" stroke="#A9834F" stroke-width="7" stroke-linecap="round"/>
  ${rider}
  <rect x="-66" y="0" width="132" height="18" rx="7" fill="#E2563F"/>
  <rect x="-60" y="2" width="120" height="5" rx="2.5" fill="#FF8A6E" opacity=".8"/>
  <path d="M5,${-L} L5,2" stroke="#D2AC72" stroke-width="7" stroke-linecap="round"/>
  <circle cx="5" cy="${-L}" r="7" fill="#8A5A33"/></g></g>`;
}

/* ---------- 3D shapes (episode 145) ---------- */
// solid(name,x,y,r,col,g,rot): a flat-shaded 3D shape centred at (x,y), about 2r wide and 2r tall.
// name = 'sphere' | 'cube' | 'cone' | 'cylinder'. g = grow 0..1, rot = tilt in degrees.
// The lit side is the top left; the darker side is the right / bottom.
function solid(name,x,y,r,col,g=1,rot=0){
  if(g<=0)return '';
  const D=mix(col,'#000000',.2), L=mix(col,'#FFFFFF',.35);
  let a='';
  if(name==='sphere'){
    a=`<circle r="${r}" fill="${col}"/>
    <path d="M${r*.94},${-r*.34} A${r},${r} 0 0 1 ${-r*.7},${r*.71} A${r*1.05},${r*1.05} 0 0 0 ${r*.94},${-r*.34} Z" fill="${D}"/>
    <ellipse cx="${-r*.36}" cy="${-r*.4}" rx="${r*.26}" ry="${r*.17}" fill="#fff" opacity=".55" transform="rotate(-35 ${-r*.36} ${-r*.4})"/>`;
  }else if(name==='cube'){
    const s=r*1.25, d=r*.42, x0=-r*.85, y0=-r*.55;
    a=`<path d="M${x0},${y0} L${x0+d},${y0-d} L${x0+s+d},${y0-d} L${x0+s},${y0} Z" fill="${L}"/>
    <path d="M${x0+s},${y0} L${x0+s+d},${y0-d} L${x0+s+d},${y0+s-d} L${x0+s},${y0+s} Z" fill="${D}"/>
    <rect x="${x0}" y="${y0}" width="${s}" height="${s}" fill="${col}"/>
    <rect x="${x0+s*.12}" y="${y0+s*.12}" width="${s*.28}" height="${s*.1}" rx="${s*.05}" fill="#fff" opacity=".4"/>`;
  }else if(name==='cone'){
    const w=r*.8, by=r*.72, ry=r*.24;
    a=`<path d="M0,${-r} L${w},${by} A${w},${ry} 0 0 1 ${-w},${by} Z" fill="${col}"/>
    <path d="M0,${-r} L${w},${by} A${w},${ry} 0 0 1 ${w*.25},${by+ry*.97} Z" fill="${D}"/>
    <path d="M-4,${-r*.7} L${-w*.42},${by*.55} L${-w*.3},${by*.6} Z" fill="#fff" opacity=".4"/>`;
  }else{
    const w=r*.72, top=-r*.78, bot=r*.78, ry=r*.24;
    a=`<path d="M${-w},${top} L${-w},${bot} A${w},${ry} 0 0 0 ${w},${bot} L${w},${top} Z" fill="${col}"/>
    <path d="M${w*.35},${top} L${w*.35},${bot+ry*.94} A${w},${ry} 0 0 0 ${w},${bot} L${w},${top} Z" fill="${D}"/>
    <ellipse cx="0" cy="${top}" rx="${w}" ry="${ry}" fill="${L}"/>
    <rect x="${-w*.7}" y="${top+ry*1.6}" width="${w*.18}" height="${(bot-top)*.55}" rx="${w*.09}" fill="#fff" opacity=".35"/>`;
  }
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${g})">${a}</g>`;
}
// giftBox(x,y,s,col,rib): a cube-shaped present seen a little from above and the right, standing on the
// ground (origin at the bottom centre of its front face, about 190 wide and 200 tall at s=1, bow included).
function giftBox(x,y,s=1,col='#3FA9F5',rib='#FFD23F'){
  const w=150, d=40, D=mix(col,'#000000',.2), L=mix(col,'#FFFFFF',.3);
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M${-w/2},${-w} L${-w/2+d},${-w-d} L${w/2+d},${-w-d} L${w/2},${-w} Z" fill="${L}"/>
  <path d="M${w/2},${-w} L${w/2+d},${-w-d} L${w/2+d},${-d} L${w/2},0 Z" fill="${D}"/>
  <rect x="${-w/2}" y="${-w}" width="${w}" height="${w}" fill="${col}"/>
  <rect x="-12" y="${-w}" width="24" height="${w}" fill="${rib}"/>
  <path d="M${d/2-12},${-w-d/2} L${d/2+12},${-w-d/2} L${12},${-w} L${-12},${-w} Z" fill="${mix(rib,'#000000',.1)}"/>
  <path d="M${-w/2+d/2},${-w-d/2} L${w/2+d/2},${-w-d/2} L${w/2+d/2},${-w-d/2+10} L${-w/2+d/2},${-w-d/2+10} Z" fill="${rib}" opacity=".9"/>
  <ellipse cx="${d/2-24}" cy="${-w-d/2-14}" rx="26" ry="15" fill="${rib}" transform="rotate(-20 ${d/2-24} ${-w-d/2-14})"/>
  <ellipse cx="${d/2+24}" cy="${-w-d/2-14}" rx="26" ry="15" fill="${rib}" transform="rotate(20 ${d/2+24} ${-w-d/2-14})"/>
  <circle cx="${d/2}" cy="${-w-d/2-10}" r="11" fill="${mix(rib,'#000000',.12)}"/>
  <rect x="${-w/2+12}" y="${-w+12}" width="40" height="12" rx="6" fill="#fff" opacity=".35"/></g>`;
}
// partyHat(x,y,s,col): a cone-shaped party hat with dots and a pompom, origin at the middle of its
// round bottom edge (about 110 wide and 170 tall at s=1). On Lulu: inside place(), partyHat(42,-146,.42)
// sits it on her head.
function partyHat(x,y,s=1,col='#7B5CFF'){
  const w=55, h=150, D=mix(col,'#000000',.2);
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M0,${-h} L${w},0 A${w},16 0 0 1 ${-w},0 Z" fill="${col}"/>
  <path d="M0,${-h} L${w},0 A${w},16 0 0 1 ${w*.25},15.5 Z" fill="${D}"/>
  <circle cx="-12" cy="-40" r="8" fill="#FFD23F"/><circle cx="14" cy="-78" r="7" fill="#FF5D8F"/>
  <circle cx="-4" cy="-110" r="5.5" fill="#19B8A6"/><circle cx="22" cy="-20" r="7" fill="#19B8A6"/>
  <path d="M${-w},0 A${w},16 0 0 0 ${w},0" stroke="#FFD23F" stroke-width="8" fill="none"/>
  <circle cx="0" cy="${-h-8}" r="16" fill="#FF9F1C"/><circle cx="-5" cy="${-h-13}" r="5" fill="#fff" opacity=".6"/></g>`;
}

/* ---------- episode 146: a kangaroo and her joey ---------- */
// kangaroo({eye, ear, joey, tuck, arm}): friendly tan kangaroo standing upright, facing right, origin at
// its feet (about 270 tall to the ear tips at s=1; the tail reaches back to x-165 on the ground, the
// snout to x+110). ear = ear wiggle in degrees, joey = 0..1 a baby joey's head rises out of the pouch,
// tuck = 0..1 lifts the tail off the ground and tips the body forward (use it at the top of a hop),
// arm = little arm wave in degrees.
function kangaroo(o={}){
  const e=o.eye==null?1:o.eye, ea=o.ear||0, jy=clamp(o.joey||0), tk=clamp(o.tuck||0), am=o.arm||0;
  const C='#D9935A', D='#B87440', L='#F4D2A6', P='#F7A8BE';
  const eye=`<g transform="translate(66,-206) scale(1,${e})"><circle r="7" fill="#2b1d12"/><circle cx="2.3" cy="-2.5" r="2.5" fill="#fff"/></g>`;
  const ear=(x,y,a)=>`<g transform="rotate(${a} ${x} ${y+26})"><ellipse cx="${x}" cy="${y}" rx="12" ry="30" fill="${C}"/><ellipse cx="${x+1}" cy="${y+3}" rx="6" ry="20" fill="${P}"/></g>`;
  // the joey's little head, drawn behind the front lip of the pouch
  const jh=jy>0?`<g transform="translate(34,${-74-34*jy})">
    <ellipse cx="-6" cy="-24" rx="6" ry="13" fill="${C}" transform="rotate(-12 -6 -24)"/><ellipse cx="6" cy="-25" rx="6" ry="13" fill="${C}" transform="rotate(14 6 -25)"/>
    <circle cx="0" cy="0" r="19" fill="${C}"/><ellipse cx="16" cy="5" rx="11" ry="8" fill="${C}"/>
    <ellipse cx="25" cy="3" rx="3.5" ry="2.5" fill="#2b1d12"/>
    <circle cx="6" cy="-4" r="4.5" fill="#2b1d12"/><circle cx="7.5" cy="-5.5" r="1.6" fill="#fff"/>
    <circle cx="4" cy="8" r="4.5" fill="#FF9AA2" opacity=".75"/></g>`:'';
  return `
  <g transform="rotate(${-14*tk} -20 -60)"><path d="M-24,-88 Q-92,-40 -162,-10 Q-170,0 -156,2 Q-84,-8 -6,-46 Z" fill="${D}"/></g>
  <ellipse cx="34" cy="-9" rx="52" ry="10" fill="${D}"/>
  <g transform="rotate(${10*tk} 0 -40)">
  <ellipse cx="-6" cy="-58" rx="50" ry="52" fill="${C}"/>
  <ellipse cx="22" cy="-9" rx="54" ry="11" fill="${C}"/>
  <ellipse cx="14" cy="-112" rx="48" ry="74" fill="${C}" transform="rotate(14 14 -112)"/>
  <ellipse cx="30" cy="-104" rx="28" ry="52" fill="${L}" transform="rotate(14 30 -104)"/>
  ${jh}
  <path d="M6,-90 Q30,-98 56,-92 Q58,-60 32,-52 Q8,-56 6,-90 Z" fill="${L}"/>
  <path d="M6,-90 Q30,-98 56,-92" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <g transform="rotate(${-am} 46 -140)"><path d="M46,-140 Q66,-128 70,-110" stroke="${C}" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="71" cy="-108" r="8" fill="${D}"/></g>
  ${ear(42,-244,-14-ea)}${ear(64,-246,12+ea)}
  <ellipse cx="56" cy="-200" rx="36" ry="30" fill="${C}"/>
  <ellipse cx="88" cy="-190" rx="26" ry="17" fill="${C}"/>
  <ellipse cx="110" cy="-194" rx="6" ry="4.5" fill="#2b1d12"/>
  <path d="M92,-180 Q99,-175 106,-181" stroke="#6B4226" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="68" cy="-186" r="8" fill="#FF9AA2" opacity=".75"/>
  ${eye}</g>`;
}

/* ---------- episode 147: a little fox ---------- */
// fox({eye, tail, asleep, tilt, ear}): little orange fox facing the viewer, origin at its feet
// (about 200 tall to the ear tips at s=1; the bushy tail reaches out to about x+130 on its right).
// tail = sway of the tail (-1..1), tilt = head tilt in degrees, ear = ears fold back a little (0..1, shy),
// asleep = closed eyes.
function fox(o={}){
  const e=o.eye==null?1:o.eye, tl=o.tail||0, tilt=o.tilt||0, ea=clamp(o.ear||0)*14;
  const C='#F27A2E', D='#D9601C', W='#FFF6EC', K='#5a3418';
  const eye=x=>o.asleep
    ?`<path d="M${x-8},-122 Q${x},-114 ${x+8},-122" stroke="#2b1d12" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(${x},-122) scale(1,${e})"><circle r="7.5" fill="#2b1d12"/><circle cx="2.4" cy="-2.6" r="2.6" fill="#fff"/></g>`;
  const ear=(sx,r)=>`<g transform="rotate(${r} ${sx*30} -140)"><path d="M${sx*48},-130 L${sx*46},-196 L${sx*8},-150 Z" fill="${C}"/>
    <path d="M${sx*40},-142 L${sx*42},-180 L${sx*18},-153 Z" fill="${W}"/><path d="M${sx*46.6},-176 L${sx*46},-196 L${sx*30},-178 Z" fill="${K}"/></g>`;
  return `
  <g transform="rotate(${tl*12} 30 -30)">
    <ellipse cx="74" cy="-68" rx="30" ry="66" fill="${C}" transform="rotate(34 74 -68)"/>
    <ellipse cx="102" cy="-112" rx="20" ry="24" fill="${W}" transform="rotate(34 102 -112)"/>
  </g>
  <ellipse cx="-22" cy="-6" rx="19" ry="10" fill="${K}"/><ellipse cx="22" cy="-6" rx="19" ry="10" fill="${K}"/>
  <ellipse cx="0" cy="-46" rx="44" ry="44" fill="${C}"/>
  <ellipse cx="0" cy="-40" rx="25" ry="30" fill="${W}"/>
  <g transform="rotate(${tilt} 0 -80)">
  ${ear(-1,-ea)}${ear(1,ea)}
  <ellipse cx="0" cy="-116" rx="52" ry="42" fill="${C}"/>
  <path d="M-52,-112 Q-30,-112 -14,-100 Q0,-88 14,-100 Q30,-112 52,-112 Q46,-80 0,-76 Q-46,-80 -52,-112Z" fill="${W}"/>
  ${eye(-20)}${eye(20)}
  <ellipse cx="0" cy="-102" rx="8" ry="6" fill="#2b1d12"/><ellipse cx="-2" cy="-104" rx="2.4" ry="1.6" fill="#fff" opacity=".8"/>
  <path d="M0,-96 Q-6,-88 -11,-92 M0,-96 Q6,-88 11,-92" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="-33" cy="-100" r="8" fill="#FF9AA2" opacity=".75"/><circle cx="33" cy="-100" r="8" fill="#FF9AA2" opacity=".75"/>
  </g>`;
}

/* ---------- episode 148: cupcake ---------- */
// cupcake(x,y,s,icing,cup): a cupcake in a striped paper cup with a round swirl of icing, sprinkles and
// a cherry on top, origin at the middle of the cup bottom (about 100 wide and 130 tall at s=1).
function cupcake(x,y,s=1,icing='#FFB3C7',cup='#7EC8F5'){
  const D=mix(cup,'#000000',.15), I=mix(icing,'#FFFFFF',.35), M=mix(icing,'#000000',.08);
  let st='';for(let k=-2;k<=2;k++)st+=`<path d="M${k*14-4},0 L${k*17-5},-52 L${k*17+5},-52 L${k*14+4},0 Z" fill="${D}"/>`;
  const sp=[[-26,-78,'#FFD23F',20],[-6,-96,'#19B8A6',-30],[18,-80,'#7B5CFF',40],[30,-64,'#FF5D8F',-10],[-34,-62,'#19B8A6',60],[4,-70,'#FF9F1C',0]];
  let sprinkles='';sp.forEach(p=>sprinkles+=`<rect x="${p[0]-5}" y="${p[1]-2}" width="10" height="4" rx="2" fill="${p[2]}" transform="rotate(${p[3]} ${p[0]} ${p[1]})"/>`);
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-36,0 L-44,-52 L44,-52 L36,0 Z" fill="${cup}"/>${st}
  <ellipse cx="0" cy="-56" rx="52" ry="14" fill="${M}"/>
  <ellipse cx="0" cy="-72" rx="48" ry="24" fill="${icing}"/>
  <ellipse cx="0" cy="-92" rx="34" ry="20" fill="${icing}"/>
  <ellipse cx="0" cy="-106" rx="18" ry="12" fill="${I}"/>
  <ellipse cx="-18" cy="-80" rx="12" ry="6" fill="#fff" opacity=".35"/>
  ${sprinkles}
  <path d="M2,-120 Q6,-134 16,-138" stroke="#4CAF50" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="0" cy="-118" r="10" fill="#E63946"/><circle cx="-3" cy="-121" r="3" fill="#fff" opacity=".6"/></g>`;
}

/* ---------- episode 155: moon phases ---------- */
// moonPhase(x,y,r,f,o): a plain moon disc (no face) showing how much of it is lit, centre at (x,y).
// f = 0..1 lit part (0 = all dark, .5 = half moon, 1 = full moon). o.wane = true lights the LEFT side
// (waning) instead of the right (waxing). o.dark = colour of the unlit part (default soft night blue,
// pass 'none' to hide it), o.lit = colour of the lit part, o.glow = 0..1 soft halo, o.op = opacity.
// o.id = unique clip id when several are drawn in one frame (craters are clipped to the lit part).
function moonPhase(x,y,r,f,o={}){
  f=clamp(f);const lit=o.lit||'#FFF3B8', dark=o.dark||'#3B3F7A', id=o.id||'mp', rx=(r*Math.abs(1-2*f)).toFixed(1);
  const d=f>=.999?`M0,${-r} A${r},${r} 0 1 1 0,${r} A${r},${r} 0 1 1 0,${-r}Z`
    :`M0,${-r} A${r},${r} 0 0 1 0,${r} A${rx},${r} 0 0 ${f>.5?1:0} 0,${-r}Z`;
  const cr=[[-.35,-.3,.16],[.3,-.42,.1],[.42,.3,.14],[-.15,.4,.1],[.05,-.02,.08]].map(([a,b,c])=>`<circle cx="${(a*r).toFixed(1)}" cy="${(b*r).toFixed(1)}" r="${(c*r).toFixed(1)}" fill="#F0DD8E"/>`).join('');
  return `<g transform="translate(${x},${y})" opacity="${o.op==null?1:o.op}">
  ${o.glow?`<circle r="${r*1.5}" fill="${lit}" opacity="${(.15*o.glow*f).toFixed(2)}"/>`:''}
  ${dark!=='none'?`<circle r="${r}" fill="${dark}"/>`:''}
  <g transform="scale(${o.wane?-1:1},1)"><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>
  <path d="${d}" fill="${lit}"/><g clip-path="url(#${id})">${cr}</g></g></g>`;
}

/* ---------- episode 157: at the table (plate, bowl, spoon, cup, jug) ---------- */
// plate(x,y,s,col): round plate seen a little from above, origin at the middle of its bottom
// (about 210 wide, 30 tall at s=1). Food put on it stands at (x, y-18*s).
function plate(x,y,s=1,col='#7FC8F8'){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <rect x="-52" y="-9" width="104" height="9" rx="4.5" fill="${mix(col,'#000000',.2)}"/>
  <ellipse cx="0" cy="-17" rx="104" ry="22" fill="${col}"/>
  <ellipse cx="0" cy="-19" rx="74" ry="14" fill="#FFFFFF"/>
  <ellipse cx="-58" cy="-24" rx="16" ry="4" fill="#fff" opacity=".55"/></g>`;
}
// bowlBack(x,y,s,col) and bowlFront(x,y,s,col): a round bowl, origin at the middle of its bottom
// (about 200 wide, 100 tall at s=1). Draw bowlBack, then what is in the bowl (standing near y-92*s),
// then bowlFront, which hides the lower part of the contents.
function bowlBack(x,y,s=1,col='#FF5D8F'){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="-96" rx="96" ry="20" fill="${mix(col,'#FFFFFF',.55)}"/>
  <ellipse cx="0" cy="-94" rx="86" ry="14" fill="${mix(col,'#7A2040',.45)}"/></g>`;
}
function bowlFront(x,y,s=1,col='#FF5D8F'){
  let dots='';[-56,-20,20,56].forEach((dx,k)=>{dots+=`<circle cx="${dx}" cy="${-56+Math.abs(dx)*.12}" r="9" fill="#fff" opacity=".8"/>`;});
  return `<g transform="translate(${x},${y}) scale(${s})">
  <rect x="-36" y="-12" width="72" height="12" rx="5" fill="${mix(col,'#000000',.22)}"/>
  <path d="M-96,-96 A96,20 0 0 0 96,-96 Q92,-16 28,-10 L-28,-10 Q-92,-16 -96,-96 Z" fill="${col}"/>
  <path d="M-96,-96 A96,20 0 0 0 96,-96" stroke="${mix(col,'#FFFFFF',.55)}" stroke-width="6" fill="none"/>
  ${dots}
  <path d="M-80,-76 Q-74,-40 -48,-26" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".45"/></g>`;
}
// spoon(x,y,s,rot,col): a child's plastic spoon; origin at the middle of the spoon's bowl (the round end),
// the handle points up (rot in degrees turns it about the origin). Handle reaches 150*s from the origin.
function spoon(x,y,s=1,rot=0,col='#FF8C1A'){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <rect x="-6" y="-150" width="12" height="128" rx="6" fill="${col}"/>
  <ellipse cx="0" cy="-140" rx="10" ry="16" fill="${mix(col,'#FFFFFF',.25)}"/>
  <ellipse cx="0" cy="0" rx="22" ry="30" fill="${col}"/>
  <ellipse cx="0" cy="2" rx="15" ry="22" fill="${mix(col,'#FFFFFF',.35)}"/></g>`;
}
// cup(x,y,s,col,fill): a cup with a handle on the right, origin at the middle of its bottom
// (about 190 wide with the handle, 128 tall at s=1). fill 0..1 shows juice at the top (0 = empty).
function cup(x,y,s=1,col='#7B5CFF',fill=0){
  const f=clamp(fill);
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M54,-98 Q100,-100 94,-62 Q88,-30 50,-32" stroke="${mix(col,'#000000',.15)}" stroke-width="15" fill="none" stroke-linecap="round"/>
  <path d="M-60,-120 L60,-120 L52,-12 Q50,0 38,0 L-38,0 Q-50,0 -52,-12 Z" fill="${col}"/>
  <circle cx="-26" cy="-70" r="10" fill="#fff" opacity=".8"/><circle cx="8" cy="-50" r="8" fill="#fff" opacity=".8"/><circle cx="30" cy="-84" r="9" fill="#fff" opacity=".8"/>
  <ellipse cx="0" cy="-120" rx="60" ry="13" fill="${mix(col,'#FFFFFF',.5)}"/>
  <ellipse cx="0" cy="-119" rx="52" ry="9" fill="${mix(col,'#1E1040',.55)}"/>
  ${f>0?`<ellipse cx="0" cy="-119" rx="${(52*f).toFixed(1)}" ry="${(9*f).toFixed(1)}" fill="#FFA62B"/>`:''}
  <path d="M-46,-104 L-40,-20" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".35"/></g>`;
}
// jug(x,y,s,col): a juice jug with the spout on the LEFT and the handle on the right, origin at the
// middle of its bottom (about 190 tall at s=1). JUG_SPOUT = spout tip in jug coordinates.
const JUG_SPOUT=[-84,-188];
function jug(x,y,s=1,col='#19B8A6',rot=0,px=0,py=-90){
  return `<g transform="translate(${x},${y}) rotate(${rot} ${px*s} ${py*s}) scale(${s})">
  <path d="M58,-150 Q114,-146 104,-86 Q96,-46 60,-40" stroke="${mix(col,'#000000',.18)}" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="M-52,-172 L50,-172 L58,-150 Q84,-92 64,-22 Q58,0 40,0 L-40,0 Q-58,0 -64,-22 Q-84,-92 -58,-150 Z" fill="${col}"/>
  <path d="M-48,-172 L-86,-190 L-64,-146 Z" fill="${col}"/>
  <path d="M-52,-172 L50,-172 L54,-162 L-56,-162 Z" fill="${mix(col,'#FFFFFF',.45)}"/>
  <circle cx="4" cy="-86" r="34" fill="#FF9F1C"/><circle cx="14" cy="-96" r="10" fill="#FFC15E"/>
  <path d="M4,-120 Q14,-136 28,-132 Q18,-120 4,-120 Z" fill="#3FA34D"/>
  <path d="M-50,-140 Q-64,-90 -48,-40" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".35"/></g>`;
}

/* ---------- episode 161: fox curled up asleep in its tail ---------- */
// foxCurled({breath, eye}): the orange fox from fox() lying curled up with its bushy tail wrapped round
// the front of its body like a blanket, head resting on the tail, facing the viewer. Origin at the middle
// of its bottom (about 220 wide and 130 tall to the ear tips at s=1). breath = 0..1 gentle breathing,
// eye = 0 asleep (default, closed eyes), 1 eyes open.
function foxCurled(o={}){
  const b=o.breath||0, open=o.eye==null?0:o.eye;
  const C='#F27A2E', D='#D9601C', W='#FFF6EC', K='#5a3418';
  const eye=x=>open>0
    ?`<g transform="translate(${x},-72)"><circle r="6.5" fill="#2b1d12"/><circle cx="2.2" cy="-2.2" r="2.2" fill="#fff"/></g>`
    :`<path d="M${x-7},-72 Q${x},-65 ${x+7},-72" stroke="#2b1d12" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const ear=(x,dir)=>`<path d="M${x-22*dir},-88 L${x+2*dir},-134 L${x+16*dir},-84 Z" fill="${C}"/>
    <path d="M${x-12*dir},-92 L${x+1*dir},-120 L${x+9*dir},-90 Z" fill="${W}"/><path d="M${x-3*dir},-124 L${x+2*dir},-134 L${x+6*dir},-122 Z" fill="${K}"/>`;
  return `
  <g transform="translate(0,0) scale(1,${1+.03*b})">
    <ellipse cx="22" cy="-46" rx="88" ry="46" fill="${C}"/>
    <ellipse cx="40" cy="-70" rx="50" ry="16" fill="#F59A55" opacity=".55"/>
  </g>
  ${ear(-70,-1)}${ear(-22,1)}
  <ellipse cx="-46" cy="-70" rx="44" ry="34" fill="${C}"/>
  <path d="M-90,-66 Q-70,-64 -58,-56 Q-46,-48 -34,-56 Q-22,-64 -2,-66 Q-8,-38 -46,-36 Q-84,-38 -90,-66Z" fill="${W}"/>
  ${eye(-64)}${eye(-28)}
  <ellipse cx="-46" cy="-56" rx="7" ry="5" fill="#2b1d12"/>
  <circle cx="-80" cy="-58" r="7" fill="#FF9AA2" opacity=".75"/><circle cx="-12" cy="-58" r="7" fill="#FF9AA2" opacity=".75"/>
  <path d="M110,-30 Q118,-4 60,0 L-60,0 Q-118,-2 -122,-22 Q-112,-38 -70,-32 L40,-30 Q90,-36 110,-30Z" fill="${C}"/>
  <path d="M-90,-34 Q-60,-26 -20,-30" stroke="${D}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>
  <ellipse cx="-104" cy="-16" rx="26" ry="16" fill="${W}"/>`;
}

/* ---------- episode 162: big rocky hill (echo story) ---------- */
// rockHill(x,y,s): a big grey rocky hill made of round boulders, with a few grass tufts at the
// bottom. Origin at the middle of its bottom (about 420 wide and 290 tall at s=1). Peak around
// x-10, y-290. No face: it is scenery, not a character.
function rockHill(x,y,s=1){
  const G='#9EA1B0', L='#B9BCC9', D='#878A9C';
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="-4" rx="220" ry="16" fill="#000" opacity=".12"/>
  <path d="M-210,0 Q-216,-120 -150,-170 Q-110,-250 -30,-282 Q40,-300 100,-250 Q170,-210 196,-120 Q214,-50 210,0 Z" fill="${G}"/>
  <path d="M-150,-170 Q-120,-230 -50,-262" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".3"/>
  <path d="M-200,0 Q-206,-80 -150,-104 Q-96,-124 -60,-90 Q-30,-60 -40,0 Z" fill="${L}"/>
  <path d="M-170,-84 Q-140,-104 -110,-104" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".35"/>
  <path d="M60,0 Q50,-90 120,-118 Q186,-136 204,-60 Q212,-24 206,0 Z" fill="${D}"/>
  <path d="M90,-92 Q118,-112 150,-112" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".25"/>
  <path d="M-6,-200 Q14,-170 2,-140 M40,-130 Q62,-110 54,-86" stroke="#7C7F92" stroke-width="7" fill="none" stroke-linecap="round" opacity=".6"/>
  <ellipse cx="-30" cy="-226" rx="26" ry="12" fill="#fff" opacity=".18"/>
  <path d="M-224,2 L-212,-26 L-202,2 L-192,-34 L-180,2 Z M180,2 L192,-30 L202,2 L214,-24 L224,2 Z M-20,2 L-10,-22 L0,2 L10,-28 L20,2 Z" fill="#4FAE3E"/></g>`;
}

/* ---------- episode 165: cast shadows (shadow story) ---------- */
// SHADOW_DEFS: put once in the frame (it defines the filter #csh that turns a drawing into a flat
// dark-green shadow). castShadow(x,y,inner,{a,b,op}): draws `inner` (a drawing with its origin at the
// feet, for example place(0,0,duck(),{s:1}) or a tree) as a shadow lying on the ground from (x,y).
// a = how far the shadow leans to the left (sun on the right; .6 by day, up to about 1.6 at sunset),
// b = how flat it is (.34 for characters on the y=520 line), op = opacity (about .42).
// To make a raised thing (a jump, a flying bird) cast its shadow on the ground, draw it inside
// inner raised by its height: castShadow(x,520,place(0,-height,bird(),{s:.5})).
// Draw all shadows before the characters, so they never cover a face.
const SHADOW_DEFS='<defs><filter id="csh" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .10 0 0 0 0 .26 0 0 0 0 .15 0 0 0 1 0"/></filter></defs>';
function castShadow(x,y,inner,o={}){
  const a=o.a==null?.62:o.a, b=o.b==null?.34:o.b, op=o.op==null?.42:o.op;
  if(op<=0)return '';
  return `<g opacity="${op.toFixed(2)}"><g filter="url(#csh)" transform="matrix(1,0,${a.toFixed(3)},${(-b).toFixed(3)},${x.toFixed(1)},${y})">${inner}</g></g>`;
}

/* ---------- episode 166: halves (food that can be cut in two) ---------- */
// All four draw with the origin at the bottom centre (the feet), about 140 wide and 140 tall at s=1,
// centred on x=0 so a clipPath at x=0 (or along the sandwich diagonal y=-x-70) splits them in half.
// appleCut(x,y,s): the inside of an apple cut top to bottom (same outline as apple(), cream flesh, two seeds).
// orangeCut(x,y,s): the inside of an orange cut across (a round wheel with ten segments, same size as orange()).
// cookie(x,y,s): a round cookie with chocolate chips (no chip sits on the x=0 cut line).
// sandwich(x,y,s): a square sandwich seen from above (bread with a crust and lettuce peeking out).
function appleCut(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M2,-108 Q4,-134 18,-146" stroke="#7A4B21" stroke-width="8" fill="none" stroke-linecap="round"/>
  <ellipse cx="38" cy="-134" rx="24" ry="11" fill="#3FA34D" transform="rotate(-22 38 -134)"/>
  <ellipse cx="-25" cy="-62" rx="50" ry="58" fill="#E63946"/><ellipse cx="25" cy="-62" rx="50" ry="58" fill="#E63946"/>
  <ellipse cx="-24" cy="-62" rx="43" ry="51" fill="#FFF1C9"/><ellipse cx="24" cy="-62" rx="43" ry="51" fill="#FFF1C9"/>
  <path d="M0,-98 Q-26,-66 0,-30 Q26,-66 0,-98Z" fill="#F4DFA5"/>
  <path d="M-12,-76 Q-18,-62 -12,-52 Q-5,-62 -12,-76Z" fill="#6B3E1E"/><path d="M12,-76 Q5,-62 12,-52 Q18,-62 12,-76Z" fill="#6B3E1E"/>
  <circle cx="-14" cy="-70" r="2" fill="#fff" opacity=".6"/><circle cx="10" cy="-70" r="2" fill="#fff" opacity=".6"/></g>`;
}
function orangeCut(x,y,s=1){
  let seg='';for(let i=0;i<10;i++){const a=(i*36+18)*Math.PI/180;seg+=`<line x1="0" y1="0" x2="${(56*Math.cos(a)).toFixed(1)}" y2="${(56*Math.sin(a)).toFixed(1)}" stroke="#FFF4D6" stroke-width="5" stroke-linecap="round"/>`;}
  return `<g transform="translate(${x},${y-70}) scale(${s})">
  <circle r="70" fill="#FF9F1C"/><circle r="61" fill="#FFF4D6"/><circle r="56" fill="#FFB547"/>
  ${seg}<circle r="8" fill="#FFF4D6"/></g>`;
}
function cookie(x,y,s=1){
  const chips=[[-34,-96],[28,-110],[40,-62],[-44,-52],[-14,-34],[18,-80],[-24,-124],[48,-90],[16,-28],[-52,-80],[-20,-74]];
  return `<g transform="translate(${x},${y}) scale(${s})">
  <circle cx="0" cy="-70" r="70" fill="#C98A3E"/><circle cx="0" cy="-72" r="63" fill="#E8B266"/>
  ${chips.map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="7.5" fill="#5B3A1E"/>`).join('')}
  <ellipse cx="-30" cy="-112" rx="16" ry="7" fill="#fff" opacity=".25" transform="rotate(-30 -30 -112)"/></g>`;
}
function sandwich(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-76,-8 Q-82,-40 -76,-74 Q-82,-108 -74,-146 Q-40,-152 0,-146 Q40,-152 76,-146 Q82,-108 76,-74 Q82,-40 76,-6 Q40,4 0,-4 Q-40,4 -76,-8Z" fill="#6CC04A"/>
  <rect x="-70" y="-140" width="140" height="140" rx="18" fill="#C98A3E"/>
  <rect x="-58" y="-128" width="116" height="116" rx="12" fill="#FFF1C9"/>
  <circle cx="-30" cy="-100" r="2.5" fill="#E8C98A"/><circle cx="24" cy="-40" r="2.5" fill="#E8C98A"/><circle cx="30" cy="-104" r="2.5" fill="#E8C98A"/><circle cx="-34" cy="-34" r="2.5" fill="#E8C98A"/></g>`;
}

/* ---------- woodpecker and a tree hole (episode 168) ---------- */
// woodpecker({eye, wing, peck, fly}): Little Woodpecker, standing on a branch and facing right, origin at her feet
// (same size and shape as bird(): about 200 wide and 190 tall at s=1). Dark blue-grey with a white belly,
// white spots on the wing, a red cap and a long, pointed grey beak; the beak tip is at about (118,-122).
// peck = 0..1 moves the head forward and down (the beak tip moves about 14 to the right), for tap, tap.
// wing = wing angle in degrees (as bird()); a stiff pointed tail sticks out behind.
function woodpecker(o={}){
  const e=o.eye==null?1:o.eye, wing=o.wing||0, pk=clamp(o.peck||0);
  const C='#3F4766', D='#2B3150', W='#F6F6FA', R='#E63946';
  return `
  <rect x="-19" y="-30" width="7" height="27" rx="3" fill="#7C7F94"/><rect x="11" y="-30" width="7" height="27" rx="3" fill="#7C7F94"/>
  <ellipse cx="-11" cy="-4" rx="14" ry="6" fill="#7C7F94"/><ellipse cx="19" cy="-4" rx="14" ry="6" fill="#7C7F94"/>
  <path d="M-40,-70 L-108,-28 L-96,-16 L-30,-46 Z" fill="${D}"/>
  <ellipse cx="0" cy="-72" rx="56" ry="50" fill="${C}"/>
  <ellipse cx="12" cy="-58" rx="34" ry="28" fill="${W}"/>
  <g transform="rotate(${wing} 12 -80)"><ellipse cx="-14" cy="-74" rx="32" ry="21" fill="${D}"/>
  <circle cx="-30" cy="-78" r="4.5" fill="${W}"/><circle cx="-14" cy="-70" r="4.5" fill="${W}"/><circle cx="2" cy="-78" r="4.5" fill="${W}"/><circle cx="-22" cy="-63" r="4" fill="${W}"/></g>
  <g transform="translate(${(14*pk).toFixed(1)},${(5*pk).toFixed(1)}) rotate(${(10*pk).toFixed(1)} 30 -100)">
  <circle cx="34" cy="-126" r="37" fill="${C}"/>
  <path d="M4,-146 Q12,-176 42,-170 Q70,-164 68,-140 Q40,-154 4,-146 Z" fill="${R}"/>
  <path d="M8,-112 Q34,-100 66,-112 Q48,-122 8,-112 Z" fill="${W}"/>
  <path d="M68,-133 L120,-123 L68,-113 Z" fill="#8D90A6"/><path d="M68,-123 L120,-123 L68,-113 Z" fill="#74778D"/>
  <circle cx="34" cy="-104" r="7.5" fill="#FFA3B1" opacity=".95"/>
  <circle cx="48" cy="-131" r="12.5" fill="${W}"/>
  <g transform="translate(50,-131) scale(1,${e})"><circle r="7.5" fill="#14213d"/><circle cx="2.5" cy="-2.6" r="2.6" fill="#fff"/></g></g>`;
}
// treeHole(x,y,s): dark round hole in a tree trunk (a woodpecker's home), centred at (x,y), about 56 wide at s=1.
function treeHole(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})"><ellipse rx="31" ry="36" fill="#7E5230"/><ellipse cy="2" rx="24" ry="29" fill="#3A2412"/></g>`;
}
// woodChips(x,y,u): little pale bits of wood falling from (x,y); u = 0..1 progress of the fall (about 200 down).
function woodChips(x,y,u){
  if(u<=0||u>=1)return '';
  let s='';
  for(let k=0;k<6;k++){const q=clamp(u*1.3-k*.06);if(q<=0)continue;
    const px=x+(k%2?1:-1)*(10+k*9)*q, py=y+210*q*q+k*6, r=(k*53)%360+q*300;
    s+=`<rect x="${(px-6).toFixed(1)}" y="${(py-3).toFixed(1)}" width="12" height="6" rx="2" fill="${k%2?'#E3C08F':'#C99A62'}" opacity="${(1-q*q).toFixed(2)}" transform="rotate(${r.toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})"/>`;}
  return s;
}

/* ---------- little farm barn (episode 173) ---------- */
// barn(x,y,s,g): small red barn seen from the front, origin at the bottom centre (about 260 wide and
// 290 tall at s=1, roof peak at y-290). g = 0..1 how brightly the round loft window glows (warm light).
function barn(x,y,s=1,g=0){
  g=clamp(g);
  return `<g transform="translate(${x},${y}) scale(${s})">
  <defs><radialGradient id="barnGlow"><stop offset="0" stop-color="#FFE9A0" stop-opacity=".6"/><stop offset="1" stop-color="#FFE9A0" stop-opacity="0"/></radialGradient></defs>
  <path d="M-130,0 L-130,-170 L0,-268 L130,-170 L130,0 Z" fill="#D9443A"/>
  <path d="M0,-268 L130,-170 L130,0 L60,0 L60,-200 Z" fill="#C23A32"/>
  <path d="M-148,-160 L0,-290 L148,-160" stroke="#F4EDE2" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="0" cy="-196" r="${60+20*g}" fill="url(#barnGlow)" opacity="${g}"/>
  <circle cx="0" cy="-196" r="27" fill="#F4EDE2"/>
  <circle cx="0" cy="-196" r="20" fill="${mix('#6B3A2E','#FFE680',g)}"/>
  <rect x="-62" y="-120" width="124" height="120" rx="6" fill="#F4EDE2"/>
  <rect x="-52" y="-110" width="50" height="110" fill="#B5352E"/><rect x="2" y="-110" width="50" height="110" fill="#B5352E"/>
  <path d="M-52,-110 L-2,0 M-2,-110 L-52,0 M2,-110 L52,0 M52,-110 L2,0" stroke="#F4EDE2" stroke-width="8"/>
  </g>`;
}

/* ---------- episode 176: a cow and her calf ---------- */
// cow({eye, step, tail, nod, graze, chew, v, calf}): friendly black-and-white cow facing right, origin at its
// feet (about 225 tall to the horn tips and 270 wide at s=1: the tail tuft reaches x-112, the muzzle x+160).
// step = walking phase in radians (legs swing), tail = -1..1 tail swish, nod = head nod in degrees,
// graze = 0..1 lowers the head to the grass, chew = 0..1 the jaw moves down a little (munch),
// v = patch pattern (0, 1 or 2), calf = true draws no horns (use s about .55 for a baby calf).
const COW_PATCHES=[
  '<ellipse cx="-48" cy="-126" rx="30" ry="22"/><ellipse cx="22" cy="-92" rx="26" ry="18"/><ellipse cx="60" cy="-140" rx="18" ry="14"/>',
  '<ellipse cx="-60" cy="-96" rx="26" ry="24"/><ellipse cx="0" cy="-138" rx="32" ry="20"/><ellipse cx="48" cy="-100" rx="16" ry="13"/>',
  '<ellipse cx="-30" cy="-110" rx="40" ry="26"/><ellipse cx="44" cy="-130" rx="22" ry="17"/><ellipse cx="-80" cy="-140" rx="16" ry="12"/>'
];
function cow(o={}){
  const e=o.eye==null?1:o.eye, st=o.step||0, tl=o.tail||0, nd=o.nod||0, g=clamp(o.graze||0), ch=clamp(o.chew||0);
  const W='#FFFFFF', K='#3A3340', P='#F7B5C4', H='#4A3A33';
  const id='cb'+(o.v||0)+(o.calf?'c':'');
  const leg=(lx,ph,shade)=>{const a=st?10*Math.sin(st+ph):0;
    return `<g transform="rotate(${a.toFixed(1)} ${lx} -78)"><rect x="${lx-11}" y="-86" width="22" height="80" rx="9" fill="${shade}"/>
    <rect x="${lx-12}" y="-16" width="24" height="16" rx="5" fill="${H}"/></g>`;};
  const eye=o.asleep?`<path d="M90,-180 Q98,-173 106,-180" stroke="#2b1d12" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(98,-180) scale(1,${e})"><circle r="7.5" fill="#2b1d12"/><circle cx="2.4" cy="-2.6" r="2.6" fill="#fff"/></g>`;
  const horns=o.calf?'':`<path d="M86,-204 Q82,-222 92,-230 Q96,-218 96,-206 Z" fill="#F4E4C1"/><path d="M106,-206 Q106,-224 118,-230 Q118,-216 114,-204 Z" fill="#F4E4C1"/>`;
  return `
  ${leg(-56,Math.PI,'#EDEAF0')}${leg(30,0,'#EDEAF0')}
  <g transform="rotate(${(tl*14).toFixed(1)} -88 -128)"><path d="M-88,-128 Q-112,-104 -106,-60" stroke="${W}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <ellipse cx="-106" cy="-52" rx="10" ry="16" fill="${K}"/></g>
  <defs><clipPath id="${id}"><ellipse cx="-10" cy="-114" rx="92" ry="50"/></clipPath></defs>
  <ellipse cx="-10" cy="-114" rx="92" ry="50" fill="${W}"/>
  <g clip-path="url(#${id})" fill="${K}">${COW_PATCHES[(o.v||0)%COW_PATCHES.length]}</g>
  ${leg(-38,0,W)}${leg(52,Math.PI,W)}
  <g transform="translate(${(14*g).toFixed(1)},${(78*g).toFixed(1)}) rotate(${(nd+38*g).toFixed(1)} 60 -130)">
  <path d="M40,-150 Q56,-176 84,-176 L96,-140 Q80,-120 72,-100 Q52,-104 40,-150 Z" fill="${W}"/>
  <ellipse cx="66" cy="-190" rx="22" ry="10" fill="${W}" transform="rotate(-24 66 -190)"/><ellipse cx="68" cy="-190" rx="13" ry="5" fill="${P}" transform="rotate(-24 68 -190)"/>
  ${horns}
  <ellipse cx="104" cy="-176" rx="36" ry="34" fill="${W}"/>
  <path d="M82,-204 Q100,-214 116,-206 Q110,-190 98,-190 Q86,-192 82,-204 Z" fill="${K}"/>
  <ellipse cx="138" cy="${(-146+5*ch).toFixed(1)}" rx="18" ry="12" fill="${P}"/>
  <ellipse cx="136" cy="-152" rx="26" ry="20" fill="${P}"/>
  <ellipse cx="128" cy="-156" rx="3.5" ry="5" fill="#B5677A"/><ellipse cx="146" cy="-156" rx="3.5" ry="5" fill="#B5677A"/>
  <path d="M126,${(-139+5*ch).toFixed(1)} Q137,${(-134+5*ch).toFixed(1)} 148,${(-140+5*ch).toFixed(1)}" stroke="#B5677A" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${eye}<circle cx="100" cy="-160" r="7" fill="#FF9AA2" opacity=".75"/></g>`;
}
// grassTuft(x,y,s,c): a little tuft of long grass blades, origin at its bottom centre (about 90 wide, 80 tall).
function grassTuft(x,y,s=1,c='#4FB64A'){
  const d=mix(c,'#000000',.15);
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-40,0 Q-46,-40 -56,-62 Q-30,-40 -24,0Z" fill="${d}"/><path d="M40,0 Q46,-44 58,-64 Q30,-40 24,0Z" fill="${d}"/>
  <path d="M-24,0 Q-26,-50 -16,-80 Q-6,-48 -6,0Z" fill="${c}"/><path d="M24,0 Q28,-50 20,-78 Q6,-46 6,0Z" fill="${c}"/>
  <path d="M-10,0 Q-4,-56 2,-88 Q12,-52 10,0Z" fill="${mix(c,'#FFFFFF',.15)}"/></g>`;
}

/* ---------- sock and single boot (episode 184) ---------- */
// sock(x,y,s,col,pattern): one sock, toe pointing right, origin at the middle of its bottom
// (about 125 wide and 190 tall at s=1). pattern = 'plain', 'stripes' or 'spots' (white).
function sock(x,y,s=1,col='#5CC85A',pattern='plain'){
  const dk=mix(col,'#1d2433',.22), lt=mix(col,'#ffffff',.45);
  let pat='';
  if(pattern==='stripes')pat=[-150,-122,-94].map(yy=>`<rect x="-58" y="${yy}" width="60" height="14" fill="#fff" opacity=".92"/>`).join('');
  if(pattern==='spots')pat=[[-40,-140],[-14,-120],[-42,-100],[-14,-84],[12,-32],[-24,-30]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#fff" opacity=".92"/>`).join('');
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-58,-170 L2,-170 L2,-72 Q2,-56 18,-56 L36,-56 Q62,-54 62,-28 Q62,0 36,0 L-30,0 Q-58,0 -58,-28 Z" fill="${col}"/>
  ${pat}
  <path d="M38,-56 Q62,-54 62,-28 Q62,0 38,0 Q48,-28 38,-56 Z" fill="${dk}"/>
  <path d="M-58,-44 L-58,-28 Q-58,0 -30,0 L-24,0 Q-30,-32 -58,-44 Z" fill="${dk}"/>
  <rect x="-63" y="-190" width="70" height="28" rx="10" fill="${lt}"/>
  ${[-50,-36,-22,-8].map(rx=>`<rect x="${rx}" y="-186" width="6" height="20" rx="3" fill="${col}" opacity=".35"/>`).join('')}</g>`;
}
// boot(x,y,s,col): one snow boot (like one of boots()), toe pointing right, white fluffy top,
// origin at the middle of its sole (about 140 wide and 185 tall at s=1).
function boot(x,y,s=1,col='#3FA9F5'){
  const dk=mix(col,'#1d2433',.3);
  return `<g transform="translate(${x},${y}) scale(${s}) translate(-14,0)">
  <path d="M-48,-150 L22,-150 L24,-62 Q74,-62 80,-26 L80,-12 L-50,-12 Z" fill="${col}"/>
  <rect x="-54" y="-16" width="138" height="16" rx="8" fill="${dk}"/>
  <path d="M-46,-110 L22,-110 M-46,-80 L23,-80" stroke="${dk}" stroke-width="5" opacity=".35" stroke-linecap="round"/>
  <ellipse cx="-34" cy="-124" rx="7" ry="16" fill="#fff" opacity=".3"/>
  <rect x="-56" y="-184" width="86" height="40" rx="20" fill="#FFFFFF"/>
  <circle cx="-40" cy="-172" r="9" fill="#F4F9FF"/><circle cx="8" cy="-174" r="10" fill="#F4F9FF"/></g>`;
}

/* ---------- bear cub, big paw prints and a snowy den (episode 186) ---------- */
// bear(o): a round brown bear cub, facing the viewer, origin at the feet (about 215 tall at s=1).
// o.eye = 0..1 eye openness, o.asleep = closed eyes, o.yawn = 0..1 open mouth (a yawn),
// o.arm = 0..1 raises the right arm (a wave), o.hat = colour of a woolly hat on its head (or null).
function bear(o={}){
  const e=o.eye==null?1:o.eye, y=clamp(o.yawn||0), arm=clamp(o.arm||0);
  const C='#A8703F', D='#8A5A30', W='#EBCDA6', K='#3a2414';
  const eye=x=>o.asleep
    ?`<path d="M${x-8},-140 Q${x},-132 ${x+8},-140" stroke="#2b1d12" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(${x},-140) scale(1,${e})"><circle r="7.5" fill="#2b1d12"/><circle cx="2.4" cy="-2.6" r="2.6" fill="#fff"/></g>`;
  const mouth=y>.05
    ?`<ellipse cx="0" cy="${(-100+4*y).toFixed(1)}" rx="${(7+5*y).toFixed(1)}" ry="${(3+11*y).toFixed(1)}" fill="#7A2B2B"/><ellipse cx="0" cy="${(-94+8*y).toFixed(1)}" rx="${(4+3*y).toFixed(1)}" ry="${(2+3*y).toFixed(1)}" fill="#FF8FA3"/>`
    :`<path d="M0,-112 L0,-104 M0,-104 Q-8,-96 -14,-101 M0,-104 Q8,-96 14,-101" stroke="${K}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  return `
  <ellipse cx="-28" cy="-8" rx="26" ry="13" fill="${D}"/><ellipse cx="28" cy="-8" rx="26" ry="13" fill="${D}"/>
  <ellipse cx="0" cy="-58" rx="58" ry="56" fill="${C}"/>
  <ellipse cx="0" cy="-50" rx="34" ry="36" fill="${W}"/>
  <ellipse cx="-52" cy="-66" rx="17" ry="32" fill="${D}" transform="rotate(18 -52 -66)"/>
  <g transform="rotate(${(-150*arm).toFixed(1)} 46 -92)"><ellipse cx="52" cy="-66" rx="17" ry="32" fill="${D}" transform="rotate(-18 52 -66)"/></g>
  <circle cx="-40" cy="-172" r="21" fill="${C}"/><circle cx="-40" cy="-172" r="11" fill="#D9A779"/>
  <circle cx="40" cy="-172" r="21" fill="${C}"/><circle cx="40" cy="-172" r="11" fill="#D9A779"/>
  <circle cx="0" cy="-128" r="56" fill="${C}"/>
  <ellipse cx="0" cy="-108" rx="27" ry="21" fill="${W}"/>
  <ellipse cx="0" cy="-119" rx="10" ry="7" fill="${K}"/><ellipse cx="-3" cy="-121" rx="3" ry="2" fill="#fff" opacity=".7"/>
  ${mouth}${eye(-22)}${eye(22)}
  <circle cx="-38" cy="-112" r="9" fill="#FF9AA2" opacity=".75"/><circle cx="38" cy="-112" r="9" fill="#FF9AA2" opacity=".75"/>
  ${o.hat?woollyHat(0,-150,.62,o.hat):''}`;
}
// bearPrint(x,y,s,o): one big round paw print in the snow (pad and four toes, toes pointing up the
// screen), about 64 wide and 36 tall at s=1 (flattened for the ground). o = opacity.
function bearPrint(x,y,s=1,o=1){
  if(o<=0)return '';
  return `<g transform="translate(${x},${y}) scale(${s},${(s*.55).toFixed(3)})" opacity="${o.toFixed(2)}" fill="#A9BEDA">
  <ellipse cx="0" cy="8" rx="26" ry="22"/><circle cx="-24" cy="-22" r="9"/><circle cx="-8" cy="-32" r="9.5"/><circle cx="8" cy="-32" r="9.5"/><circle cx="24" cy="-22" r="9"/></g>`;
}
// bearTrail(x0,x1,y,u,gap,s): a trail of big paw prints from x0 to x1, alternating a little above and
// below y; u = 0..1 how far along the trail the prints have appeared (they fade in one by one).
function bearTrail(x0,x1,y,u=1,gap=110,s=1){
  let out='';const n=Math.max(1,Math.floor(Math.abs(x1-x0)/gap)), dir=x1>=x0?1:-1;
  for(let k=0;k<=n;k++){const q=clamp(u*(n+1)-k);if(q<=0)break;
    out+=bearPrint(x0+dir*k*gap,y+(k%2?10:-10)*s,s,q);}
  return out;
}
// bearDen(x,y,s,o): a big snowy rock hill with a dark round cave opening (a bear den), origin at the
// middle of its bottom (about 440 wide and 300 tall at s=1). The opening is about x-80..x+80, up to y-170.
// o.glow = 0..1 warm light inside, o.bed = true shows a soft bed of autumn leaves inside.
function bearDen(x,y,s=1,o={}){
  const g=o.glow||0;
  return rockHill(x,y,s)+`<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-96,2 Q-100,-176 0,-180 Q100,-176 96,2 Z" fill="#6E7187"/>
  <path d="M-80,2 Q-84,-160 0,-164 Q84,-160 80,2 Z" fill="#33304F"/>
  ${g>0?`<ellipse cx="0" cy="-50" rx="70" ry="70" fill="#FFD98A" opacity="${(.22*g).toFixed(2)}"/>`:''}
  ${o.bed?`<path d="M-74,2 Q-70,-34 0,-38 Q70,-34 74,2 Z" fill="#E8742A"/><ellipse cx="-34" cy="-22" rx="20" ry="9" fill="#F4A12C"/><ellipse cx="26" cy="-26" rx="22" ry="9" fill="#C9522B"/><ellipse cx="0" cy="-12" rx="22" ry="8" fill="#F7C548"/>`:''}
  <path d="M-206,-110 Q-150,-196 -40,-268 Q30,-300 96,-252 Q60,-262 0,-246 Q-80,-212 -150,-130 Z" fill="#fff"/>
  <ellipse cx="0" cy="-184" rx="104" ry="18" fill="#fff"/>
  <ellipse cx="0" cy="0" rx="230" ry="12" fill="#fff"/></g>`;
}

/* ---------- dot card (episode 187) ---------- */
// dotCard(x,y,size,n,col,shown,numbers,lt,d0,ds): white rounded card centred at (x,y), size = width,
// with n dots (1..6) in the usual dice pattern, colour col. shown = how many dots are visible (in counting
// order: left to right, top to bottom). numbers = write 1,2,3... in the dots; when lt,d0,ds are given,
// dot k pops in at d0+k*ds.
const DOT_POS={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],
  5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
function dotCard(x,y,size,n,col,shown=n,numbers=false,lt,d0,ds){
  if(size<=1)return '';
  const h=size/2, r=size*.12, gap=size*.28;
  let d='';
  DOT_POS[n].slice(0,shown).forEach(([a,b],k)=>{
    const s=lt==null?1:back(prog(lt,d0+k*ds,d0+k*ds+.3));
    d+=`<g transform="translate(${a*gap},${b*gap}) scale(${s})"><circle r="${r}" fill="${col}"/><circle cx="${-r*.32}" cy="${-r*.35}" r="${r*.28}" fill="#fff" opacity=".35"/>`+
      (numbers?`<text y="${r*.36}" text-anchor="middle" font-size="${r*1.05}" fill="#fff">${k+1}</text>`:'')+`</g>`;
  });
  return `<g transform="translate(${x},${y})"><rect x="${-h+size*.03}" y="${-h+size*.05}" width="${size}" height="${size}" rx="${size*.16}" fill="#1c3d6e" opacity=".14"/>
  <rect x="${-h}" y="${-h}" width="${size}" height="${size}" rx="${size*.16}" fill="#fff" stroke="${col}" stroke-width="${size*.025}"/>${d}</g>`;
}

/* ---------- snowman's loose carrot nose and bunny prints (episode 189) ---------- */
// noseCarrot(x,y,s,rot): the snowman's little carrot nose on its own, centred at (x,y), pointing right at rot 0
// (about 34 long and 12 tall at s=1; snowman's nose sits at (x+13*s, GY-211*s) for a snowman at x with scale s).
function noseCarrot(x,y,s=1,rot=0){
  return `<g transform="translate(${x},${y}) scale(${s}) rotate(${rot})">
  <path d="M-16,-6 L18,0 L-16,6 Z" fill="#FF8C1A"/><path d="M-8,-3 L-6,3 M0,-2 L1,2" stroke="#D96B00" stroke-width="1.6" stroke-linecap="round"/>
  <ellipse cx="-17" cy="-4" rx="5" ry="2.4" fill="#3FA34D" transform="rotate(-30 -17 -4)"/><ellipse cx="-17" cy="4" rx="5" ry="2.4" fill="#3FA34D" transform="rotate(30 -17 4)"/></g>`;
}
// bunnyPrint(x,y,s,o): one set of bunny tracks pressed into the snow, hopping right: two long back feet in front
// and two small round front feet behind (about 70 wide and 30 tall at s=1, flattened for the ground). o = opacity.
function bunnyPrint(x,y,s=1,o=1){
  if(o<=0)return '';
  return `<g transform="translate(${x},${y}) scale(${s},${s*.55})" opacity="${o}" fill="#B3C7DE">
  <ellipse cx="18" cy="-16" rx="20" ry="9"/><ellipse cx="18" cy="16" rx="20" ry="9"/>
  <circle cx="-22" cy="-5" r="7.5"/><circle cx="-36" cy="5" r="7.5"/></g>`;
}
// bunnyTrail(x0,x1,y,u,gap,s): a line of bunny prints from x0 to x1 (hopping right). u = 0..1 how many have appeared.
function bunnyTrail(x0,x1,y,u=1,gap=120,s=1){
  let out='';const n=Math.max(1,Math.floor((x1-x0)/gap));
  for(let k=0;k<=n;k++){const q=clamp(u*(n+1)-k);if(q<=0)break;out+=bunnyPrint(x0+k*gap,y+(k%2?6:-6)*s,s,q);}
  return out;
}

/* ---------- pine cone, pine tree and a soft treeline (episode 193) ---------- */
// pineCone(x,y,s,rot): a brown pine cone standing on the ground, origin at its bottom centre
// (about 56 wide and 86 tall at s=1; rounded base, narrower top, rows of scales).
function pineCone(x,y,s=1,rot=0){
  let sc='';
  const rows=[[-12,24,3],[-30,22,3],[-48,18,2],[-64,13,2]];
  rows.forEach(([yy,w,n],r)=>{
    for(let k=0;k<n;k++){const xx=n===1?0:-w+k*(2*w/(n-1));
      sc+=`<path d="M${(xx-11).toFixed(1)},${yy} Q${xx.toFixed(1)},${yy+12} ${(xx+11).toFixed(1)},${yy}" stroke="#7A4A26" stroke-width="4" fill="none" stroke-linecap="round"/>`;}
  });
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <path d="M0,0 C-34,0 -30,-40 -22,-58 C-14,-78 -6,-86 0,-86 C6,-86 14,-78 22,-58 C30,-40 34,0 0,0Z" fill="#B07A45"/>
  <path d="M-8,-80 C-14,-60 -18,-30 -14,-8" stroke="#C9935C" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
  ${sc}</g>`;
}
// pineTree(x,y,s): a tall green pine tree (three rounded tiers), origin at the foot of its trunk
// (about 190 wide and 330 tall at s=1; the tiers cover about x-95..x+95, y-330..y-40).
function pineTree(x,y,s=1){
  const tier=(w,yb,h,c)=>`<path d="M${-w},${yb} Q0,${yb+14} ${w},${yb} L10,${yb-h} Q0,${yb-h-10} -10,${yb-h}Z" fill="${c}" stroke="${c}" stroke-width="10" stroke-linejoin="round"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">
  <rect x="-13" y="-50" width="26" height="52" rx="6" fill="#8A5A30"/>
  ${tier(90,-44,120,'#2E8B57')}${tier(72,-130,110,'#35A063')}${tier(52,-210,115,'#3FB570')}</g>`;
}
// treeline(n): a soft dark-green band of woods along the far hill (one continuous shape, nothing to count).
// Pass it as bg()'s third argument so it sits behind the hills. n = night 0..1.
function treeline(n=0){
  let d='M0,430';
  for(let x=0;x<=1280;x+=64)d+=` Q${x+32},${372+((x/64)%3)*10} ${x+64},${420+((x/64)%2)*8}`;
  d+=' L1280,520 L0,520Z';
  return `<path d="${d}" fill="${mix('#4E9A5B','#2A4A40',n)}"/>`;
}

/* ---------- episode 197: a cosy kitchen (chef hat, oven, mouse hole) ---------- */
// chefHat(x,y,s): puffy white chef's hat, origin at the middle of the bottom of its band
// (about 130 wide and 112 tall at s=1). On Lulu (inside her place()): chefHat(42,-140,.62).
function chefHat(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <circle cx="-38" cy="-62" r="32" fill="#F4F4F8"/><circle cx="38" cy="-62" r="32" fill="#F4F4F8"/>
  <circle cx="0" cy="-78" r="36" fill="#fff"/>
  <rect x="-48" y="-62" width="96" height="40" fill="#fff"/>
  <rect x="-50" y="-28" width="100" height="28" rx="8" fill="#EDEDF3"/>
  <ellipse cx="-14" cy="-92" rx="12" ry="7" fill="#fff" opacity=".9" transform="rotate(-25 -14 -92)"/></g>`;
}
// oven(x,y,glow,open): friendly teal kitchen oven standing on the floor, origin at the middle of its bottom
// (about 220 wide and 250 tall). glow 0..1 lights the oven window orange, open 0..1 folds the door down
// (hinge at y-20). The middle of the oven inside, where things come out, is at (x, y-100).
function oven(x,y,glow=0,open=0){
  const sy=lerp(1,-.2,eio(clamp(open)));
  const door=`<g transform="translate(0,-20) scale(1,${sy.toFixed(3)}) translate(0,20)">
    <rect x="-90" y="-182" width="180" height="162" rx="14" fill="#A8DED8"/>
    <rect x="-62" y="-150" width="124" height="80" rx="12" fill="#4A3328"/>
    <rect x="-62" y="-150" width="124" height="80" rx="12" fill="#FFB347" opacity="${(glow*.85).toFixed(2)}"/>
    <rect x="-52" y="-174" width="104" height="10" rx="5" fill="#fff"/></g>`;
  return `<g transform="translate(${x},${y})">
  <rect x="-100" y="-8" width="24" height="10" rx="4" fill="#4E8F88"/><rect x="76" y="-8" width="24" height="10" rx="4" fill="#4E8F88"/>
  <rect x="-110" y="-250" width="220" height="244" rx="18" fill="#7EC8C0"/>
  <rect x="-110" y="-250" width="220" height="50" rx="18" fill="#5DB3AA"/>
  <circle cx="-60" cy="-225" r="11" fill="#fff"/><circle cx="-24" cy="-225" r="11" fill="#fff"/>
  <circle cx="60" cy="-225" r="8" fill="${glow>.05?'#FF9F1C':'#E6F4F2'}"/>
  <rect x="-90" y="-182" width="180" height="162" rx="14" fill="#3B2A22"/>
  <rect x="-90" y="-182" width="180" height="162" rx="14" fill="#FF9F1C" opacity="${(glow*.35).toFixed(2)}"/>
  <rect x="-80" y="-96" width="160" height="6" rx="3" fill="#8A7A70"/>
  ${door}</g>`;
}
// mouseHole(x,y,s): little arched mouse door at the bottom of a wall, origin at the middle of its bottom
// (about 80 wide and 70 tall at s=1).
function mouseHole(x,y,s=1){
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-44,0 L-44,-34 Q-44,-74 0,-74 Q44,-74 44,-34 L44,0 Z" fill="#C98E5A"/>
  <path d="M-36,0 L-36,-32 Q-36,-64 0,-64 Q36,-64 36,-32 L36,0 Z" fill="#4A3328"/></g>`;
}

/* ---------- sheep (episode 200) ---------- */
// sheep({eye, asleep, wool, ear}): grown-up woolly sheep facing right, origin at its feet (about 215 tall and
// 250 wide; drawn like lamb() but bigger, with a longer face and darker legs). wool = 0..1 how thick the fleece
// is (1 full and fluffy, 0 just cut short: a slim cream body shows). ear = ear flick in degrees.
// The eye is at about (+100,-165) and the top of the head at about (+100,-210).
function sheep(o={}){
  const e=o.eye==null?1:o.eye, w=clamp(o.wool==null?1:o.wool), er=o.ear||0;
  const W='#FFFFFF', S='#EFE9E1', SH='#F1E4CF', FC='#EBCFB6', LG='#5E4C55';
  const puff=[[-50,-70,24],[-26,-92,26],[4,-98,26],[32,-88,24],[48,-64,22],[30,-40,24],[0,-36,26],[-30,-40,24],[-56,-48,20],[-4,-66,34]];
  const k=.3+.7*w;
  let fl=`<ellipse cx="-4" cy="-66" rx="${lerp(56,40,1-w).toFixed(1)}" ry="${lerp(34,28,1-w).toFixed(1)}" fill="${SH}"/>`;
  const pw=mix(SH,W,clamp(w*1.6)), ps=mix(SH,S,clamp(w*1.6));
  puff.forEach(([x,y,r])=>{fl+=`<circle cx="${x}" cy="${y}" r="${((r+3)*k).toFixed(1)}" fill="${ps}"/>`;});
  puff.forEach(([x,y,r])=>{fl+=`<circle cx="${x}" cy="${y-2}" r="${(r*k).toFixed(1)}" fill="${pw}"/>`;});
  const eye=o.asleep
    ?`<path d="M64,-118 Q71,-112 78,-118" stroke="#3a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(71,-119) scale(1,${e})"><circle r="6" fill="#2b1d12"/><circle cx="2.2" cy="-2.3" r="2.2" fill="#fff"/></g>`;
  return `<g transform="scale(1.4)">
  <rect x="-40" y="-44" width="11" height="44" rx="5.5" fill="${LG}"/><rect x="-18" y="-44" width="11" height="44" rx="5.5" fill="${LG}"/>
  <rect x="14" y="-44" width="11" height="44" rx="5.5" fill="${LG}"/><rect x="34" y="-44" width="11" height="44" rx="5.5" fill="${LG}"/>
  <circle cx="${(-62-10*w).toFixed(1)}" cy="-74" r="${(8+4*w).toFixed(1)}" fill="${w>.5?W:SH}"/>
  ${fl}
  <g transform="rotate(${-er} 44 -114)"><ellipse cx="32" cy="-112" rx="22" ry="9" fill="${FC}" transform="rotate(30 32 -112)"/><ellipse cx="32" cy="-112" rx="13" ry="4.5" fill="#FFB3C7" transform="rotate(30 32 -112)"/></g>
  <ellipse cx="72" cy="-106" rx="28" ry="36" fill="${FC}" transform="rotate(-18 72 -106)"/>
  <circle cx="58" cy="-138" r="12" fill="${W}"/><circle cx="72" cy="-143" r="12" fill="${W}"/><circle cx="85" cy="-136" r="10" fill="${W}"/>
  ${eye}
  <ellipse cx="94" cy="-88" rx="5" ry="3.5" fill="#B87A7A"/>
  <path d="M82,-78 Q88,-73 94,-79" stroke="#9a6a6a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="64" cy="-98" r="7" fill="#FF9AA2" opacity=".75"/></g>`;
}

/* ---------- little wooden sled (episode 201) ---------- */
// sled(x,y,s,o): a small red sled on two curled wooden runners, origin at the middle of the runners' bottom,
// front (the curl) pointing right (o.flip: pointing left). About 250 wide and 60 tall at s=1.
// Riders sit on the deck: their feet at local y = -52. o = {col, rot (degrees, e.g. the slope), flip, noRope}.
// The rope is tied at the front, local point SLED_FRONT (x mirrored when flipped); without noRope it hangs loose.
const SLED_FRONT=[100,-46];
function sled(x,y,s=1,o={}){
  const col=o.col||'#E63946', dk=mix(col,'#1d2433',.25);
  const rope=o.noRope?'':`<path d="M100,-46 Q150,-36 148,-6" stroke="#F2C14E" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x},${y}) rotate(${o.rot||0}) scale(${o.flip?-s:s},${s})">
  <path d="M-110,-6 L92,-6 Q130,-6 130,-34 Q130,-56 110,-56" stroke="#6B4A2B" stroke-width="10" fill="none" stroke-linecap="round"/>
  <rect x="-82" y="-40" width="12" height="36" rx="5" fill="#6B4A2B"/><rect x="44" y="-40" width="12" height="36" rx="5" fill="#6B4A2B"/>
  <rect x="-118" y="-60" width="220" height="24" rx="12" fill="${col}"/>
  <rect x="-118" y="-46" width="220" height="10" rx="5" fill="${dk}" opacity=".5"/>
  <path d="M-102,-53 L86,-53" stroke="#fff" stroke-width="5" opacity=".4" stroke-linecap="round"/>${rope}</g>`;
}

/* ---------- icicles on a little snowy gate (episode 202) ---------- */
// icicleGate(x,y,s,grow): little wooden gate (two posts and a beam) with snow on top and seven icicles
// hanging under the beam (up to 130 long), origin at the middle of its feet (about 372 wide and 270 tall at s=1).
// grow = 0..1 how long the icicles are (0 = none yet).
function icicleGate(x,y,s=1,grow=1){
  const L=[70,112,84,130,92,118,76], g=clamp(grow);
  let ic='';
  L.forEach((l,k)=>{const cx=-120+k*40, h=l*g; if(h<1)return;
    ic+=`<path d="M${cx-16},-212 L${cx+16},-212 L${cx+2},${(-208+h).toFixed(1)} Q${cx},${(-204+h).toFixed(1)} ${cx-2},${(-208+h).toFixed(1)}Z" fill="#7CC6EE"/>`+
        `<path d="M${cx-8},-212 L${cx-3},-212 L${cx-2},${(-212+h*.75).toFixed(1)}Z" fill="#fff" opacity=".85"/>`;});
  return `<g transform="translate(${x},${y}) scale(${s})">
  <rect x="-160" y="-222" width="22" height="224" rx="8" fill="#8A5A30"/><rect x="138" y="-222" width="22" height="224" rx="8" fill="#8A5A30"/>
  ${ic}
  <rect x="-180" y="-232" width="360" height="26" rx="10" fill="#9C6B3F"/>
  <path d="M-186,-228 Q-180,-262 -120,-256 Q-60,-272 0,-258 Q60,-274 120,-258 Q180,-266 186,-228 Z" fill="#fff"/>
  <ellipse cx="-60" cy="-252" rx="40" ry="7" fill="#F4F9FF"/></g>`;
}

/* ---------- episode 207: snowy pine tree with hanging pine cones ---------- */
// snowyPine(x,y,s,cones,rot): pineTree() with soft snow on each tier, origin at the foot of its trunk
// (about 190 wide and 330 tall at s=1). cones = list of [lx,ly] spots in the tree's own units where a
// pine cone hangs under a tier (good spots: [-30,-206],[35,-206],[-60,-128],[55,-128],[-82,-48],[78,-50]).
// rot = sway in degrees around the foot of the trunk (wind). World position of a cone: (x+lx*s, y+ly*s).
function snowyPine(x,y,s=1,cones=[],rot=0){
  let c='';cones.forEach(([lx,ly])=>{c+=pineCone(lx,ly,.42,180);});
  const snow=(w,yb)=>`<path d="M${-w*.86},${yb-4} Q0,${yb+10} ${w*.86},${yb-4} Q${w*.5},${yb-16} 0,${yb-10} Q${-w*.5},${yb-16} ${-w*.86},${yb-4}Z" fill="#fff"/>`;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">${pineTree(0,0,1)}
  ${snow(90,-44)}${snow(72,-130)}${snow(52,-210)}<ellipse cx="0" cy="-322" rx="16" ry="9" fill="#fff"/>${c}</g>`;
}

/* ---------- lighthouse (episode 209) ---------- */
// lighthouse(x,y,s,g): red-and-white striped lighthouse, origin at the middle of its foot (about 100 wide
// and 360 tall at s=1). g = 0..1 how bright the lamp is. The lamp centre is at (x, y-287*s).
// Draw lighthouseGlow(x,y,s,g,beam) AFTER nightTint for the soft glow and two short, faint beams.
function lighthouse(x,y,s=1,g=.6){
  const hw=yy=>48-16*(-yy/250);
  const band=(a,b)=>`<path d="M${-hw(a)},${a} L${hw(a)},${a} L${hw(b)},${b} L${-hw(b)},${b}Z" fill="#E63946"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-48,0 L48,0 L32,-250 L-32,-250Z" fill="#F7F4EE"/>${band(-60,-110)}${band(-160,-210)}
  <path d="M-48,0 L-38,-160 L-32,-250 L-22,-250 L-30,0Z" fill="#000" opacity=".06"/>
  <rect x="-13" y="-46" width="26" height="46" rx="13" fill="#8A5A2B"/>
  <circle cx="0" cy="-136" r="9" fill="#3A4A8A"/>
  <rect x="-26" y="-312" width="52" height="52" rx="8" fill="${mix('#C9B27A','#FFF6C8',g)}"/>
  <rect x="-11" y="-312" width="5" height="52" fill="#3A3F5C"/><rect x="6" y="-312" width="5" height="52" fill="#3A3F5C"/>
  <rect x="-48" y="-264" width="96" height="14" rx="5" fill="#3A3F5C"/>
  <path d="M-34,-310 Q0,-362 34,-310Z" fill="#E63946"/><circle cx="0" cy="-350" r="7" fill="#E63946"/></g>`;
}
function lighthouseGlow(x,y,s=1,g=.6,beam=true){
  const cy=y-287*s;
  let b='';
  if(beam){b=`<path d="M${x+20*s},${cy-10*s} L${x+230*s},${cy-46*s} L${x+230*s},${cy+46*s} L${x+20*s},${cy+10*s}Z" fill="#FFF3B8" opacity="${(.12+.16*g).toFixed(3)}"/>
  <path d="M${x-20*s},${cy-10*s} L${x-230*s},${cy-46*s} L${x-230*s},${cy+46*s} L${x-20*s},${cy+10*s}Z" fill="#FFF3B8" opacity="${(.12+.16*g).toFixed(3)}"/>`;}
  return `<defs><radialGradient id="lhglow"><stop offset="0" stop-color="#FFF3B8" stop-opacity=".75"/><stop offset="1" stop-color="#FFF3B8" stop-opacity="0"/></radialGradient></defs>`+b+
  `<circle cx="${x}" cy="${cy}" r="${(50+40*g)*s}" fill="url(#lhglow)" opacity="${(.35+.65*g).toFixed(3)}"/>`;
}

/* ---------- hermit crab (episode 210) ---------- */
// hermitShell(o): an empty spiral sea shell lying on the sand, opening at the right, origin at the middle
// of its bottom (about 150 wide and 110 tall at size 1). o = {size, col, stripe, wob (rocking angle)}.
function hermitShell(o={}){
  const z=o.size||1, col=o.col||'#B58CFF', st=o.stripe||'#E5D9FF', w=o.wob||0;
  return `<g transform="rotate(${w.toFixed(1)}) scale(${z})">
  <ellipse cx="-4" cy="-3" rx="64" ry="7" fill="#000" opacity=".12"/>
  <circle cx="-86" cy="-104" r="9" fill="${col}"/><circle cx="-70" cy="-94" r="15" fill="${col}"/>
  <circle cx="-46" cy="-78" r="26" fill="${col}"/>
  <ellipse cx="-6" cy="-48" rx="58" ry="46" fill="${col}"/>
  <path d="M-58,-60 Q-30,-96 12,-88 M-48,-26 Q-10,-62 40,-62 M-84,-100 Q-66,-112 -50,-102" stroke="${st}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>
  <ellipse cx="-30" cy="-70" rx="14" ry="7" fill="#fff" opacity=".35" transform="rotate(-30 -30 -70)"/>
  <ellipse cx="36" cy="-34" rx="17" ry="27" fill="#5B4380" opacity=".55"/></g>`;
}
// hermitCrab(o): little hermit crab living in a spiral shell, facing right, origin at its feet (about 170 wide
// and 120 tall at s=1). o = {peek 0..1 (0 = all tucked inside, 1 = out), eye, claw 0..1 (claw waves up),
// step (walking phase, legs shuffle), size (shell size, 1 = just right, smaller = tight shell, bigger = too big),
// col, stripe (shell colours), wob (rock the shell), asleep, noShell (only the crab), feet 0..1 (with peek 0:
// only the little legs poke out under the shell)}.
function hermitCrab(o={}){
  const p=clamp(o.peek==null?1:o.peek), e=o.eye==null?1:o.eye, c=clamp(o.claw||0), st=o.step||0, z=o.size||1;
  const O='#FF8A4C', D='#E0663A', ox=34*Math.min(z,1.15);
  let crab='';
  const legsOf=()=>[0,1,2].map(k=>{const w=4*Math.sin(st+k*1.4);return `<path d="M${-4+k*9},-24 Q${10+k*12},${-22+w} ${16+k*14},${-2+w*.4}" stroke="${D}" stroke-width="7" fill="none" stroke-linecap="round"/>`;}).join('');
  if(p<=0&&o.feet>0){const f=clamp(o.feet);crab=`<g transform="translate(${(ox-10).toFixed(1)},0) translate(0,-6) scale(${f.toFixed(3)}) translate(0,6)">${legsOf()}</g>`;}
  if(p>0){
    const legs=[0,1,2].map(k=>{const w=4*Math.sin(st+k*1.4);return `<path d="M${-4+k*9},-24 Q${10+k*12},${-22+w} ${16+k*14},${-2+w*.4}" stroke="${D}" stroke-width="7" fill="none" stroke-linecap="round"/>`;}).join('');
    const eye=(bx,tx)=>`<path d="M${bx},-46 L${tx},-70" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
      <g transform="translate(${tx},-76)"><circle r="9.5" fill="#fff"/>${o.asleep?`<path d="M-5,0 Q0,4 5,0" stroke="#2b1d12" stroke-width="3" fill="none" stroke-linecap="round"/>`:`<g transform="scale(1,${e})"><circle cx="1.5" cy="1" r="5.5" fill="#2b1d12"/><circle cx="3.3" cy="-1" r="2" fill="#fff"/></g>`}</g>`;
    const claw=`<g transform="translate(22,-30) rotate(${(-8-34*c).toFixed(1)})"><path d="M0,0 L22,-6" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="32" cy="-8" rx="14" ry="11" fill="${O}"/><path d="M34,-8 L46,-14" stroke="${D}" stroke-width="3.5" stroke-linecap="round"/></g>`;
    crab=`<g transform="translate(${ox.toFixed(1)},0) translate(-6,-30) scale(${p.toFixed(3)}) translate(6,30)">${legs}${eye(4,0)}${eye(16,20)}
      <ellipse cx="8" cy="-34" rx="22" ry="18" fill="${O}"/>
      <circle cx="20" cy="-30" r="5" fill="#FF9AA2" opacity=".9"/>
      <path d="M6,-28 Q13,-22 20,-27" stroke="#7a2d12" stroke-width="3" fill="none" stroke-linecap="round"/>${claw}</g>`;
  }
  return (o.noShell?'':hermitShell({size:z,col:o.col,stripe:o.stripe,wob:o.wob}))+crab;
}

/* ---------- episode 211: a little pink pig ---------- */
// pig({eye, tail, ear, oink, step, asleep}): round little pink pig facing right, origin at its feet
// (about 210 wide and 160 tall at s=1: the curly tail reaches x-100, the snout x+112, the ear tips y-160).
// tail = -1..1 wiggle of the curly tail, ear = 0..1 lifts the floppy ears, oink = 0..1 opens the mouth,
// step = walking phase in radians (the legs swing), asleep = closed eye.
function pig(o={}){
  const e=o.eye==null?1:o.eye, tl=o.tail||0, er=clamp(o.ear||0), ok=clamp(o.oink||0), st=o.step||0;
  const B='#FFAFC5', D='#F28DAA', SN='#FF9BB8', HO='#C0607E';
  const leg=(lx,ph,c)=>{const a=st?12*Math.sin(st+ph):0;
    return `<g transform="rotate(${a.toFixed(1)} ${lx} -44)"><rect x="${lx-11}" y="-50" width="22" height="50" rx="9" fill="${c}"/>
    <rect x="${lx-11}" y="-12" width="22" height="12" rx="4" fill="${HO}"/></g>`;};
  const eye=o.asleep
    ?`<path d="M58,-114 Q66,-107 74,-114" stroke="#2b1d12" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(66,-116) scale(1,${e})"><circle r="7" fill="#2b1d12"/><circle cx="2.3" cy="-2.5" r="2.5" fill="#fff"/></g>`;
  const mouth=ok>.05
    ?`<ellipse cx="82" cy="-66" rx="${(8+3*ok).toFixed(1)}" ry="${(3+7*ok).toFixed(1)}" fill="#9C3D5C"/>`
    :`<path d="M72,-70 Q82,-62 92,-70" stroke="${HO}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  return `
  ${leg(-50,Math.PI,D)}${leg(26,0,D)}
  <g transform="rotate(${(tl*16).toFixed(1)} -84 -96)"><path d="M-84,-96 Q-104,-100 -102,-116 Q-100,-128 -90,-124 Q-82,-118 -92,-110 Q-100,-104 -98,-96" stroke="${D}" stroke-width="7" fill="none" stroke-linecap="round"/></g>
  <ellipse cx="-12" cy="-88" rx="78" ry="54" fill="${B}"/>
  <ellipse cx="-4" cy="-62" rx="52" ry="22" fill="#FFC6D6" opacity=".8"/>
  ${leg(-30,0,B)}${leg(44,Math.PI,B)}
  <g transform="rotate(${(-22*er).toFixed(1)} 40 -136)"><path d="M30,-132 Q28,-162 52,-158 Q50,-140 42,-126 Z" fill="${D}"/></g>
  <circle cx="62" cy="-100" r="44" fill="${B}"/>
  <g transform="rotate(${(22*er).toFixed(1)} 76 -138)"><path d="M70,-136 Q82,-164 100,-150 Q90,-136 80,-128 Z" fill="${D}"/></g>
  ${mouth}
  <ellipse cx="102" cy="-92" rx="16" ry="20" fill="${SN}"/>
  <ellipse cx="99" cy="-99" rx="3.5" ry="5" fill="${HO}"/><ellipse cx="106" cy="-86" rx="3.5" ry="5" fill="${HO}"/>
  ${eye}<circle cx="54" cy="-88" r="8" fill="#FF7FA0" opacity=".7"/>`;
}

/* ---------- garden lettuce, flower pot on its side, shiny snail trail (episode 213) ---------- */
// lettuce(x,y,s,o): round green lettuce growing in the ground, origin at the middle of its bottom
// (about 180 wide and 125 tall at s=1). o = {bites: [[bx,by,r], ...] little round nibbles cut out of the
// edge (local coords at s=1, r 0..16, grow r for a "munch"), id: unique text for the bite mask
// (needed when there are bites; one id per lettuce in a frame), wob: wiggle in degrees}
function lettuce(x,y,s=1,o={}){
  const D='#4FAE3B', M='#7CCB4E', L='#A8E06C', P='#D2F39A', V='#C7EE8E';
  let g=`<ellipse cx="0" cy="-2" rx="86" ry="9" fill="#000" opacity=".12"/>
  <path d="M-88,-6 Q-104,-52 -70,-70 Q-60,-98 -28,-92 Q-10,-104 10,-94 Q40,-104 62,-80 Q100,-68 90,-24 Q96,-8 84,-2 Z" fill="${D}"/>
  <path d="M-70,-8 Q-86,-48 -52,-64 Q-40,-108 0,-104 Q42,-110 56,-66 Q88,-48 72,-8 Z" fill="${M}"/>
  <circle cx="0" cy="-60" r="46" fill="${L}"/>
  <path d="M-30,-70 Q-6,-100 24,-82 Q40,-70 30,-50" stroke="${P}" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M-62,-14 Q-50,-40 -30,-46 M62,-14 Q50,-40 30,-46 M0,-10 V-30" stroke="${V}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`;
  const b=(o.bites||[]).filter(q=>q[2]>.3);
  if(b.length){const id='lb'+(o.id||'0');
    g+=`<defs><clipPath id="${id}c"><path d="M-88,-6 Q-104,-52 -70,-70 Q-60,-98 -28,-92 Q-10,-104 10,-94 Q40,-104 62,-80 Q100,-68 90,-24 Q96,-8 84,-2 Z"/><path d="M-70,-8 Q-86,-48 -52,-64 Q-40,-108 0,-104 Q42,-110 56,-66 Q88,-48 72,-8 Z"/></clipPath></defs>
    <g clip-path="url(#${id}c)">${b.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${(q[2]+3).toFixed(1)}" fill="none" stroke="#F1FBD2" stroke-width="7"/>`).join('')}</g>`;
    g=`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-130" y="-140" width="260" height="160"><rect x="-130" y="-140" width="260" height="160" fill="#fff"/>${b.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${q[2].toFixed(1)}" fill="#000"/>`).join('')}</mask></defs><g mask="url(#${id})">${g}</g>`;}
  return `<g transform="translate(${x},${y}) rotate(${(o.wob||0).toFixed(2)} 0 0) scale(${s})">${g}</g>`;
}
// potSide(x,y,s,o): clay flower pot lying on its side on the ground, its open mouth facing LEFT.
// Origin = middle of the bottom of the mouth; the mouth is centred at (x, y-58*s), about 116 tall;
// the pot reaches x+160*s. potMouth(x,y,s) = the mouth's dark inside only (draw it, then something
// peeking out, then nothing on top). o = {dark: 0..1 extra darkness of the inside}
function potSide(x,y,s=1,o={}){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="78" cy="-2" rx="96" ry="9" fill="#000" opacity=".13"/>
  <path d="M0,-116 L160,-98 L160,-18 L0,0 Z" fill="#D9774B"/>
  <path d="M10,-104 L150,-90" stroke="#F0A070" stroke-width="8" stroke-linecap="round" opacity=".55"/>
  <ellipse cx="160" cy="-58" rx="12" ry="40" fill="#B85E36"/>
  <path d="M-4,-118 L34,-114 L34,-2 L-4,2 Z" fill="#E8915F"/>
  <ellipse cx="0" cy="-58" rx="22" ry="60" fill="#E8915F"/>
  <ellipse cx="0" cy="-58" rx="15" ry="50" fill="#5A2E1A"/>
  <ellipse cx="2" cy="-58" rx="9" ry="40" fill="#3C1D10" opacity="${(.6+.4*(o.dark||0)).toFixed(2)}"/></g>`;
}
// shinyTrail(pts, u, t, o): the shiny silver line a snail leaves on the ground, through the points pts
// ([[x,y],...], smooth curve), drawn from the start up to u (0..1). Little glints twinkle along it.
// o = {glow: 0..1 extra brightness (e.g. in moonlight), w: line width}
function shinyTrail(pts,u=1,t=0,o={}){
  if(u<=0||pts.length<2)return '';
  let d=`M${pts[0][0]},${pts[0][1]}`;
  for(let k=1;k<pts.length;k++){const a=pts[k-1], b=pts[k], mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2;
    d+=k===1?` L${mx},${my}`:` Q${a[0]},${a[1]} ${mx},${my}`;}
  d+=` L${pts[pts.length-1][0]},${pts[pts.length-1][1]}`;
  const g=o.glow||0, w=o.w||9, dash=`pathLength="1" stroke-dasharray="${clamp(u).toFixed(4)} 2"`;
  let s=`<path d="${d}" ${dash} stroke="#E8F4FF" stroke-width="${w+6}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${(.25+.3*g).toFixed(2)}"/>
  <path d="${d}" ${dash} stroke="#FFFFFF" stroke-width="${w*.5}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${(.75+.25*g).toFixed(2)}"/>`;
  const n=pts.length-1, last=Math.floor(clamp(u)*n);
  for(let k=1;k<=last;k++){const p=pts[k], q=.5+.5*Math.sin(t*4+k*1.7);
    s+=`<path transform="translate(${p[0]},${p[1]-2}) scale(${(.45+.25*q).toFixed(2)})" d="M0,-14 Q2,-2 14,0 Q2,2 0,14 Q-2,2 -14,0 Q-2,-2 0,-14Z" fill="#fff" opacity="${(.35+.6*q).toFixed(2)}"/>`;}
  return s;
}

/* ---------- jigsaw puzzle (episode 216) ---------- */
// PZ_PATH: one jigsaw piece, 60 x 60 centred at (0,0), with round knobs on its left and bottom sides.
const PZ_PATH='M-30,-30 H30 V30 H11 A11,11 0 0 1 -11,30 H-30 V11 A11,11 0 0 1 -30,-11 Z';
// puzzlePicture(): the picture of the moon puzzle, 180 x 120 with its top-left corner at (0,0):
// a night sky with stars, green hills and a smiling moon in the top-right piece (centre 150,30).
function puzzlePicture(){
  let s=`<rect width="180" height="120" fill="#2B3A8C"/>`;
  [[18,14,2.6],[46,36,2],[78,12,2.4],[100,44,1.8],[30,62,1.9],[66,70,2.2],[96,22,1.6],[12,40,1.6]].forEach(p=>{
    s+=`<path transform="translate(${p[0]},${p[1]}) scale(${p[2]/4})" d="M0,-8 Q1,-1 8,0 Q1,1 0,8 Q-1,1 -8,0 Q-1,-1 0,-8Z" fill="#FFE58A"/>`;});
  s+=`<path d="M0,98 Q50,80 96,96 T180,90 L180,120 L0,120Z" fill="#5BBF5B"/><path d="M0,110 Q60,98 120,108 T180,106 L180,120 L0,120Z" fill="#3FA34D"/>`;
  s+=`<g transform="translate(150,30) scale(.42)">${moon(0,0)}</g>`;
  return s;
}
// puzzleBoard(x,y,s,o): the moon puzzle in its wooden tray, standing up with a little stand behind,
// origin at the middle of its bottom edge (about 200 wide, 140 tall at s=1).
// o = {id (unique per frame), missing: true = the moon piece is out (a hole shows), glow: 0..1 shine on the moon}
function puzzleBoard(x,y,s=1,o={}){
  const id='pz'+(o.id||'0');
  let lines='';
  for(let r=0;r<2;r++)for(let c=0;c<3;c++)lines+=`<path transform="translate(${30+c*60},${30+r*60})" d="${PZ_PATH}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".35"/>`;
  const hole=o.missing?`<path transform="translate(150,30)" d="${PZ_PATH}" fill="#9A6A3E"/><path transform="translate(150,30)" d="${PZ_PATH}" fill="none" stroke="#7A4E2A" stroke-width="3"/>`:'';
  const g=o.glow?`<circle cx="150" cy="30" r="${24+6*o.glow}" fill="#FFF3B8" opacity="${(.35*o.glow).toFixed(2)}"/>`:'';
  return `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M40,-110 L70,0 L58,0 L30,-104 Z" fill="#8A5A34"/>
  <rect x="-100" y="-140" width="200" height="140" rx="10" fill="#C68B59"/>
  <rect x="-94" y="-134" width="188" height="128" rx="6" fill="#A8743F"/>
  <defs><clipPath id="${id}"><rect width="180" height="120"/></clipPath></defs>
  <g transform="translate(-90,-130)"><g clip-path="url(#${id})">${puzzlePicture()}${lines}${hole}${g}</g></g></g>`;
}
// puzzlePiece(x,y,s,rot): the loose moon piece of the puzzle, centred at (x,y) (60 wide at s=1, plus its knobs).
function puzzlePiece(x,y,s=1,rot=0){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
  <path d="${PZ_PATH}" fill="#2B3A8C" stroke="#1E2A6A" stroke-width="3"/>
  <g transform="scale(.42)">${moon(0,0)}</g></g>`;
}
// woolBall(x,y,r,rot): a round yellow ball of wool resting on the ground at (x,y), with a loose end of yarn.
function woolBall(x,y,r=30,rot=0,col='#FFD23F'){
  const d=mix(col,'#B07800',.35);
  return `<g transform="translate(${x},${y-r})"><path d="M${r*.6},${r*.8} Q${r*1.4},${r*1.1} ${r*2},${r*.95}" stroke="${col}" stroke-width="${r*.12}" fill="none" stroke-linecap="round"/>
  <g transform="rotate(${rot})"><circle r="${r}" fill="${col}"/>
  <path d="M${-r*.9},${-r*.3} Q0,${r*.2} ${r*.85},${-r*.45} M${-r*.8},${r*.3} Q0,${r*.8} ${r*.7},${r*.5} M${-r*.3},${-r*.92} Q${r*.2},0 ${-r*.1},${r*.98} M${r*.3},${-r*.9} Q${r*.75},0 ${r*.45},${r*.85}" stroke="${d}" stroke-width="${r*.09}" fill="none" stroke-linecap="round"/>
  <circle cx="${-r*.35}" cy="${-r*.4}" r="${r*.18}" fill="#fff" opacity=".4"/></g></g>`;
}

/* ---------- octopus (episode 217) ---------- */
// octopus({eye, wave, col, curl}): little round octopus seen from the front, origin at its feet (the arm tips,
// about 230 wide and 190 tall at s=1). Eight arms, all visible and spread out (so children can count them).
// wave = phase in radians (arms ripple gently: pass t*3 or so), col = main colour (default soft purple),
// curl = 0..1 arm tips curl up more (for swimming).
function octopus(o={}){
  const e=o.eye==null?1:o.eye, ph=o.wave||0, C=o.col||'#A77BEA', D='#8E61D6', cu=o.curl||0;
  let arms='';
  for(let k=0;k<8;k++){
    const bx=-49+k*14, ex=-105+k*30, sg=ex<0?-1:1, w=6*Math.sin(ph+k*.9), mx=(bx+ex)/2+w;
    const tipx=ex+sg*(14+10*cu), tipy=-20-14*cu+3*Math.sin(ph*1.3+k);
    arms+=`<path d="M${bx},-78 Q${mx.toFixed(1)},-34 ${(ex+w*.5).toFixed(1)},-10 Q${(ex+sg*8).toFixed(1)},-2 ${tipx.toFixed(1)},${tipy.toFixed(1)}" stroke="${k%2?C:D}" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return `${arms}
  <ellipse cx="0" cy="-76" rx="58" ry="22" fill="${C}"/>
  <ellipse cx="0" cy="-122" rx="64" ry="62" fill="${C}"/>
  <ellipse cx="-24" cy="-154" rx="20" ry="11" fill="#fff" opacity=".3" transform="rotate(-25 -24 -154)"/>
  <g transform="translate(-22,-116) scale(1,${e})"><circle r="9" fill="#2b1d3a"/><circle cx="3" cy="-3.2" r="3.2" fill="#fff"/></g>
  <g transform="translate(22,-116) scale(1,${e})"><circle r="9" fill="#2b1d3a"/><circle cx="3" cy="-3.2" r="3.2" fill="#fff"/></g>
  <circle cx="-40" cy="-96" r="9" fill="#FF9AA2" opacity=".85"/><circle cx="40" cy="-96" r="9" fill="#FF9AA2" opacity=".85"/>
  <path d="M-12,-96 Q0,-86 12,-96" stroke="#4a2a6a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
}

/* ---------- episode 219: a hollow log ---------- */
// hollowLog(x,y,s): a hollow fallen log lying on the ground, origin at the middle of its bottom
// (about 410 wide and 116 tall at s=1). Both ends show a pale wood ring with a dark round opening,
// centred at (x-180*s, y-58*s) and (x+180*s, y-58*s); the openings are about 84*s tall.
// Something inside is hidden by drawing it BEFORE the log. To lift one end, wrap the log in
// rotate(a, x+180*s, y) (a > 0 lifts the left end).
function hollowLog(x,y,s=1){
  const end=cx=>`<ellipse cx="${cx}" cy="-58" rx="28" ry="58" fill="#E2BC86"/><ellipse cx="${cx}" cy="-58" rx="22" ry="49" fill="#C99A62"/>
  <ellipse cx="${cx}" cy="-58" rx="17" ry="42" fill="#3B2414"/><ellipse cx="${cx+3}" cy="-50" rx="9" ry="28" fill="#2A190D"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="2" rx="200" ry="12" fill="#2F6B2A" opacity=".22"/>
  <rect x="-180" y="-116" width="360" height="116" fill="#9C6B3F"/>
  <path d="M-150,-90 Q-60,-98 20,-88 Q90,-80 150,-92 M-140,-50 Q-40,-58 60,-46 Q120,-40 160,-52 M-120,-22 Q-20,-28 90,-18" stroke="#7E5230" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M-180,-116 L180,-116" stroke="#B8875A" stroke-width="8" stroke-linecap="round"/>
  <ellipse cx="-40" cy="-116" rx="56" ry="13" fill="#5CB85C"/><ellipse cx="-14" cy="-122" rx="26" ry="10" fill="#6FCF6F"/>
  <path d="M60,-116 Q58,-140 70,-152" stroke="#5a3418" stroke-width="5" fill="none" stroke-linecap="round"/>
  <ellipse cx="82" cy="-154" rx="15" ry="8" fill="#4CB85A" transform="rotate(-25 82 -154)"/>
  ${end(-180)}${end(180)}</g>`;
}

/* ---------- episode 221: wind and dandelions ---------- */
// windCurl(x,y,s,o): one soft white curl of wind (a long line ending in a little loop), blowing to the right.
// Origin near its middle (about 210 wide and 50 tall at s=1). o = opacity. Use place(...,{flip:true}) for wind to the left.
function windCurl(x,y,s=1,o=1){
  if(o<=0)return '';
  return `<g transform="translate(${(+x).toFixed(1)},${(+y).toFixed(1)}) scale(${s})" opacity="${o.toFixed(3)}"><path d="M-120,0 Q-40,-14 30,0 Q80,10 80,-22 Q78,-46 54,-40" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
}
// windBlow(t,ys,speed,o,x0,x1): wind curls drifting right from x0 to x1 (default the whole stage), one at each height in ys.
// speed = crossings per second; o = top opacity (each curl fades in and out).
function windBlow(t,ys,speed=.2,o=.75,x0=-150,x1=1430){
  let s='';const n=ys.length;
  ys.forEach((y,k)=>{const u=((t*speed+k/n+.13*k)%1), x=lerp(x0,x1,u);s+=windCurl(x,y+8*Math.sin(t*2+k),.9,Math.sin(u*Math.PI)*o);});
  return s;
}
// dandelionSeed(x,y,s,rot,o): one fluffy dandelion seed, a tiny white parachute. Origin at the little brown seed
// at the bottom; the fluffy top is about 40 above (s=1). rot turns it around the seed (0 = fluff up).
function dandelionSeed(x,y,s=1,rot=0,o=1){
  if(o<=0)return '';
  let f='';for(let k=0;k<7;k++){const a=(-160+k*(140/6))*Math.PI/180;f+=`M0,-36 L${(16*Math.cos(a)).toFixed(1)},${(-36+16*Math.sin(a)).toFixed(1)} `;}
  return `<g transform="translate(${(+x).toFixed(1)},${(+y).toFixed(1)}) rotate(${(+rot).toFixed(1)}) scale(${s})" opacity="${o.toFixed(3)}">
  <path d="M0,-2 L0,-36 ${f}" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="0" cy="2" rx="3" ry="6" fill="#8A6A3A"/></g>`;
}
// dandelion(x,y,h,t,left,sc): a dandelion "clock" (the round fluffy seed head) on a stem h tall, origin at the foot of the stem.
// The head is centred at (x+dandelionTip(t), y-h) with a radius of about 50*sc (sc scales the head only). left = 0..1 how many of its
// DANDELION_N seeds are still on (seeds go in the order k = N-1 down to 0). dandelionSeedStart(x,y,h,t,k,sc) gives
// {x,y,rot} of seed k on the head, so a scene can draw it flying away with dandelionSeed(x,y,sc,rot).
const DANDELION_N=22;
const dandelionTip=t=>4*Math.sin(t*1.6);
function dandelionAngle(k){return (-90+(k-(DANDELION_N-1)/2)*(300/(DANDELION_N-1)))*Math.PI/180;}
function dandelionSeedStart(x,y,h,t,k,sc=1){
  const a=dandelionAngle(k), cx=x+dandelionTip(t), cy=y-h;
  return {x:cx+Math.cos(a)*10*sc, y:cy+Math.sin(a)*10*sc, rot:a*180/Math.PI+90};
}
function dandelion(x,y,h,t,left=1,sc=1){
  const tip=dandelionTip(t), cx=x+tip, cy=y-h, on=Math.round(clamp(left)*DANDELION_N);
  let seeds='';for(let k=0;k<on;k++){const p=dandelionSeedStart(x,y,h,t,k,sc);seeds+=dandelionSeed(p.x,p.y,sc,p.rot);}
  return `<path d="M${x},${y} Q${x+6},${y-h/2} ${cx.toFixed(1)},${cy.toFixed(1)}" stroke="#5DAA3C" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M${x},${y} Q${x-34},${y-14} ${x-60},${y-6} Q${x-30},${y+2} ${x},${y} M${x},${y} Q${x+36},${y-18} ${x+62},${y-8} Q${x+30},${y+2} ${x},${y}" fill="#4CA83A"/>
  ${on>0?`<circle cx="${cx.toFixed(1)}" cy="${cy}" r="${((30+18*clamp(left))*sc).toFixed(1)}" fill="#fff" opacity="${(.32*clamp(left)).toFixed(2)}"/>`:''}
  ${seeds}<circle cx="${cx.toFixed(1)}" cy="${cy}" r="${9*sc}" fill="#9C8A3A"/><circle cx="${(cx-2*sc).toFixed(1)}" cy="${cy-2*sc}" r="${3*sc}" fill="#C8B45A"/>`;
}
// dandelionFlower(x,y,h,u): a young yellow dandelion growing from the ground at (x,y), origin at its foot.
// u = 0..1 growth: first the leaves, then the stem rises and the round yellow flower (radius about 34) opens at (x,y-h).
function dandelionFlower(x,y,h=120,u=1){
  if(u<=0)return '';
  const lf=back(clamp(u/.45)), st=eio(clamp((u-.4)/.4)), fl=back(clamp((u-.7)/.3));
  let s=`<g transform="translate(${x},${y}) scale(${lf.toFixed(3)})"><path d="M0,0 Q-40,-30 -72,-24 Q-50,-8 0,0 M0,0 Q42,-34 74,-26 Q50,-8 0,0 M0,0 Q-14,-44 -6,-66 Q8,-40 0,0" fill="#4CA83A"/></g>`;
  if(st>0){const hy=y-h*st;
    s+=`<path d="M${x},${y} L${x},${hy.toFixed(1)}" stroke="#5DAA3C" stroke-width="7" stroke-linecap="round"/>`;
    if(fl>0){let p='';for(let k=0;k<16;k++)p+=`<ellipse cx="0" cy="-22" rx="7" ry="15" fill="#FFC21A" transform="rotate(${k*22.5})"/>`;
      s+=`<g transform="translate(${x},${hy.toFixed(1)}) scale(${fl.toFixed(3)})">${p}<circle r="18" fill="#FFD84A"/><circle cx="-5" cy="-6" r="6" fill="#FFF0A0" opacity=".8"/></g>`;}
  }
  return s;
}

/* ---------- episode 222: a little cloud with a face ---------- */
// cloudKid({eye,mouth,col,asleep}): a soft fluffy cloud character (Puff and her cloud family). Origin at its middle;
// about 200 wide and 130 tall at s=1 (top about y-76, bottom about y+54). mouth: 'smile' (default), 'o' (surprised)
// or 'worried' (a small gentle frown). col = body colour, hex or mix() rgb (default white; mix towards pink for a sunset).
// asleep = closed eyes. Use place(x,y,cloudKid(...),{s}) and keep it floating (a slow bob) - it is not on the ground.
function cloudKid(o={}){
  const e=o.eye==null?1:o.eye, c=o.col||'#FFFFFF', hx=c.startsWith('rgb')?'#'+c.match(/\d+/g).slice(0,3).map(v=>(+v).toString(16).padStart(2,'0')).join(''):c, sh=mix(hx,'#A9BEDC',.45), m=o.mouth||'smile', D='#3a4a6a';
  const eyes=o.asleep?`<path d="M-31,10 Q-22,17 -13,10 M13,10 Q22,17 31,10" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    :`<g transform="translate(-22,8) scale(1,${e})"><circle r="7.5" fill="${D}"/><circle cx="2.4" cy="-2.6" r="2.6" fill="#fff"/></g><g transform="translate(22,8) scale(1,${e})"><circle r="7.5" fill="${D}"/><circle cx="2.4" cy="-2.6" r="2.6" fill="#fff"/></g>`;
  const mouth=o.asleep?'':m==='o'?`<ellipse cx="0" cy="28" rx="5.5" ry="6.5" fill="${D}"/>`
    :m==='worried'?`<path d="M-9,31 Q0,25 9,31" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    :`<path d="M-11,24 Q0,34 11,24" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return `<g><ellipse cx="0" cy="30" rx="94" ry="26" fill="${sh}"/>
  <g fill="${c}"><ellipse cx="0" cy="22" rx="98" ry="32"/><circle cx="-50" cy="2" r="40"/><circle cx="6" cy="-22" r="54"/><circle cx="56" cy="4" r="37"/></g>
  <circle cx="-14" cy="-44" r="14" fill="#fff" opacity=".6"/>
  ${eyes}${mouth}<circle cx="-42" cy="24" r="9" fill="#FF9AA2" opacity=".7"/><circle cx="42" cy="24" r="9" fill="#FF9AA2" opacity=".7"/></g>`;
}
