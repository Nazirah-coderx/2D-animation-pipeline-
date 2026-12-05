import * as PIXI from "https://cdn.jsdelivr.net/npm/pixi.js@8.6.6/dist/pixi.min.mjs";

const host = document.querySelector("#stage");
const app = new PIXI.Application();
await app.init({ resizeTo:host, antialias:true, background:"#242326", autoDensity:true, resolution:Math.min(devicePixelRatio||1,2) });
host.appendChild(app.canvas);
app.canvas.setAttribute("aria-label","Cinematic cutout animation: a lone traveller crosses an ancient mountain kingdom at dusk");

const W=1600,H=900,world=new PIXI.Container();
app.stage.addChild(world);
const layers={};
for(const name of ["sky","far","middle","city","ground","subject","foreground","grade"]) {
  layers[name]=new PIXI.Container(); world.addChild(layers[name]);
}
const G=(parent,draw)=>{const g=new PIXI.Graphics();draw(g);parent.addChild(g);return g;};
const poly=(g,p,c)=>g.poly(p).fill(c);
const stroke=(g,p,c,w)=>{g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.stroke({color:c,width:w,cap:"round",join:"round"});};
const ellipse=(g,x,y,rx,ry,c,a=1)=>g.ellipse(x,y,rx,ry).fill({color:c,alpha:a});

const bg=await PIXI.Assets.load(new URL("./art/kingdom-environment.svg",import.meta.url).href);
const bgSprite=new PIXI.Sprite(bg); bgSprite.width=W;bgSprite.height=H;layers.sky.addChild(bgSprite);
// The authored environment plate replaces the procedural placeholder scenery.
for (const name of ["far","middle","city","ground","foreground"]) layers[name].visible=false;

// Distant atmospheric haze and ridge silhouettes.
G(layers.far,g=>{
  g.rect(0,585,W,315).fill({color:"#b4a18a",alpha:.08});
  poly(g,[0,600,145,520,270,555,420,465,555,548,735,452,890,550,1055,445,1210,540,1390,460,1600,555,1600,900,0,900],"#465761");
  poly(g,[0,685,180,585,350,635,520,550,700,645,865,535,1035,630,1220,540,1410,640,1600,565,1600,900,0,900],"#263d46");
  // Aerial perspective veils.
  g.rect(0,535,W,185).fill({color:"#d9b294",alpha:.08});
});

// Mid-ground ridges, broken cliffs and sparse cypress forms.
G(layers.middle,g=>{
  poly(g,[0,690,180,605,325,675,480,590,635,695,790,600,945,688,1110,590,1285,690,1450,610,1600,670,1600,900,0,900],"#293b3d");
  poly(g,[0,760,205,680,360,735,555,660,725,755,910,665,1090,748,1270,660,1440,735,1600,680,1600,900,0,900],"#1d302f");
  for(const [x,y,s] of [[115,660,1],[270,675,.7],[900,655,.8],[1325,670,1],[1510,675,.7]]) {
    g.rect(x-5*s,y,10*s,100*s).fill("#172a2a");
    poly(g,[x,y-115*s,x-31*s,y-45*s,x-13*s,y-53*s,x-39*s,y-7*s,x+38*s,y-7*s,x+13*s,y-54*s,x+30*s,y-47*s],"#1b302d");
  }
});

// Ancient fortified settlement: layered walls, towers, rooflines and tiny lit windows.
G(layers.city,g=>{
  const buildings=[
    [85,552,92,112],[182,525,125,142],[315,572,85,96],[407,492,145,175],
    [570,548,108,122],[695,515,132,150],[840,562,100,104],[960,500,152,166],
    [1130,545,105,126],[1240,488,145,180],[1395,550,110,120]
  ];
  for(let i=0;i<buildings.length;i++){
    const [x,y,w,h]=buildings[i],tone=["#263438","#303c3b","#38423e"][i%3];
    g.rect(x,y,w,h).fill(tone);
    g.rect(x+8,y+8,w-16,h-12).stroke({color:"#b58d6a",alpha:.17,width:2});
    poly(g,[x-10,y+4,x+w*.5,y-28,x+w+10,y+4],"#202d31");
    g.rect(x+w*.5-8,y-18,16,18).fill("#1d292d");
    for(let wy=y+30;wy<y+h-18;wy+=36) for(let wx=x+22;wx<x+w-12;wx+=35){
      g.roundRect(wx,wy,9,17,4).fill({color:"#e3ad78",alpha:(i%3===0)?.68:.34});
    }
  }
  // Gatehouse and crenellated wall.
  g.rect(35,635,1530,84).fill("#1a2b30");
  for(let x=35;x<1560;x+=38)g.rect(x,621,22,20).fill("#1a2b30");
  g.rect(690,590,215,135).fill("#1b2b30");
  poly(g,[675,600,797,515,920,600],"#17262c");
  g.roundRect(755,628,85,98,40).fill("#101b20");
  ellipse(g,797,630,42,7,"#b07e5e",.16);
});

// Foreground road, stone fragments and dust.
G(layers.ground,g=>{
  poly(g,[0,735,290,710,530,740,735,700,960,730,1170,695,1390,730,1600,690,1600,900,0,900],"#182727");
  poly(g,[400,900,590,755,785,735,965,765,1180,900],"#645347");
  poly(g,[475,900,625,790,800,770,960,795,1110,900],"#8a6d55");
  for(let i=0;i<38;i++){
    const x=(i*197)%1600,y=755+(i%7)*22;
    g.ellipse(x,y,18+(i%4)*5,4+(i%3)*2).fill({color:i%2?"#b18c6b":"#303d38",alpha:.45});
  }
  // Ground-level grasses are fine and restrained, not cartoon foliage.
  for(let i=0;i<95;i++){
    const x=(i*83)%1600,y=790+(i%8)*13;
    stroke(g,[[x,y],[x-3,y-12-(i%4)*3]],"#71806a",1.4);
  }
});

// Atmospheric light shafts.
G(layers.foreground,g=>{
  for(let i=0;i<5;i++){
    const x=940+i*95;
    poly(g,[x,500,x+18,500,x+180,900,x+90,900],{color:"#efb889",alpha:.025});
  }
  // Near-lens out-of-focus silhouettes.
  poly(g,[0,900,0,785,45,750,92,775,140,900],"#101d1e");
  poly(g,[1480,900,1515,790,1550,760,1600,790,1600,900],"#101d1e");
});

// Subtle grain overlay.
G(layers.grade,g=>{
  g.rect(0,0,W,H).fill({color:"#171414",alpha:.045});
  for(let i=0;i<1250;i++){
    const x=(i*7919)%W,y=(i*3571)%H;
    g.circle(x,y,(i%3)*.38+.35).fill({color:i%2?"#fff":"#000",alpha:.055});
  }
  // Cinematic vignette.
  const vignette=new PIXI.Graphics();
  vignette.rect(0,0,W,H).fill({color:"#050b10",alpha:.2});
  layers.grade.addChild(vignette);
});

// Neutral story-ready cutout puppet: fitted everyday shirt and straight trousers. Story-specific wardrobe is applied later from scene metadata.
function segment(parent,len,fill,edge,width,highlight){
  const joint=new PIXI.Container();parent.addChild(joint);
  G(joint,g=>{
    g.roundRect(-width/2,-3,width,len+6,width*.42).fill(edge);
    g.roundRect(-width*.42,-2,width*.84,len,width*.36).fill(fill);
    if(highlight)stroke(g,[[-width*.18,7],[-width*.18,len-7]],highlight,Math.max(1,width*.08));
    ellipse(g,0,0,width*.48,width*.48,edge);
    ellipse(g,0,len,width*.38,width*.38,edge);
  });
  return joint;
}
function makeArm(parent,side){
  const shoulder=new PIXI.Container();shoulder.x=side*36;shoulder.y=-56;parent.addChild(shoulder);
  segment(shoulder,57,"#77716a","#292725",18,"#b2a79a");
  const elbow=new PIXI.Container();elbow.y=55;shoulder.addChild(elbow);
  segment(elbow,52,"#b98769","#654b3c",12,"#d6aa89");
  const hand=new PIXI.Container();hand.y=51;elbow.addChild(hand);
  G(hand,g=>{g.ellipse(0,5,8,12).fill("#b88768");stroke(g,[[-5,11],[-7,20]],"#805d4b",3);stroke(g,[[0,12],[0,21]],"#805d4b",3);stroke(g,[[5,10],[7,18]],"#805d4b",3);});
  return {shoulder,elbow,hand,side};
}
function makeLeg(parent,side){
  const hip=new PIXI.Container();hip.x=side*19;hip.y=93;parent.addChild(hip);
  segment(hip,67,"#45464a","#202125",18,"#89878a");
  const knee=new PIXI.Container();knee.y=66;hip.addChild(knee);
  segment(knee,59,"#4b4b4f","#222327",14,"#8d8983");
  const foot=new PIXI.Container();foot.y=57;knee.addChild(foot);
  G(foot,g=>{g.roundRect(-9,-3,40,14,6).fill("#242326");g.roundRect(-6,-1,35,9,4).fill("#8a725e");stroke(g,[[-2,2],[22,2]],"#c2aa8d",1.2);});
  return {hip,knee,foot,side};
}
function makeCharacter(){
  const root=new PIXI.Container();root.x=800;root.y=470;root.scale.set(1.2);layers.subject.addChild(root);
  const shadow=G(root,g=>g.ellipse(0,245,76,13).fill({color:"#050b0d",alpha:.52}));
  const legs=[makeLeg(root,-1),makeLeg(root,1)];
  const torso=new PIXI.Container();root.addChild(torso);
  G(torso,g=>{
    // Trouser rise and pelvis connect the shirt cleanly to the articulated legs.
    poly(g,[-24,58,24,58,28,91,19,112,-19,112,-28,91],"#414247");
    stroke(g,[[-24,67],[24,67]],"#a18d75",2);
    // Everyday fitted shirt with a clear waistline; no assumed historical costume.
    poly(g,[-29,-66,29,-66,36,-44,29,18,24,66,-24,66,-29,18,-36,-44],"#4f5053");
    poly(g,[-22,-61,0,-49,22,-61,25,14,20,57,-20,57,-25,14],"#77716b");
    poly(g,[-29,-57,-41,-41,-37,13,-25,18,-21,-29],"#5d5b59");
    poly(g,[29,-57,41,-41,37,13,25,18,21,-29],"#5d5b59");
    // Simple collar, stitching and a subtle belt at the waist.
    poly(g,[-14,-68,0,-51,14,-68,8,-39,0,-32,-8,-39],"#d0c3b1");
    stroke(g,[[-20,-17],[-18,46]],"#aaa094",1.2);
    stroke(g,[[20,-17],[18,46]],"#aaa094",1.2);
    g.rect(-24,61,48,7).fill("#28272a");
    g.rect(-4,62,8,5).fill("#b49a78");
  });
  const neck=new PIXI.Container();neck.y=-86;torso.addChild(neck);
  G(neck,g=>{g.roundRect(-13,-8,26,27,7).fill("#a9785b");});
  const head=new PIXI.Container();head.y=-119;torso.addChild(head);
  G(head,g=>{
    // Mature face, three-quarter profile and textured hair silhouette.
    g.ellipse(0,0,27,34).fill("#b98666");
    poly(g,[-28,-8,-25,-31,-8,-43,18,-38,31,-19,24,-4,14,-15,-2,-18,-16,-7],"#211f1e");
    g.ellipse(-25,-1,7,13).fill("#282321");
    poly(g,[16,-3,29,5,18,11],"#9c6d56");
    ellipse(g,-9,1,2.1,2.5,"#171b1c");ellipse(g,8,1,2.1,2.5,"#171b1c");
    stroke(g,[[-14,-7],[-7,-9],[0,-7]],"#3c302b",2);
    stroke(g,[[3,-7],[10,-9],[15,-6]],"#3c302b",2);
    stroke(g,[[-2,17],[5,20],[11,17]],"#704d40",1.7);
    stroke(g,[[-10,23],[0,26],[10,22]],"#6a4b3f",1.2);
    // Ear and hairline highlights.
    ellipse(g,22,5,5,8,"#a8765a");
    stroke(g,[[-18,-25],[-8,-33],[8,-32],[21,-20]],"#675044",2);
  });
  const arms=[makeArm(torso,-1),makeArm(torso,1)];
  return {root,torso,head,arms,legs,shadow};
}
const character=makeCharacter();
// Floating dust catches the sunset and gives the frame a subtle sense of scale.
const atmosphere=new PIXI.Container(); world.addChild(atmosphere);
const motes=Array.from({length:46},(_,i)=>{const dot=new PIXI.Graphics().circle(0,0,1+(i%3)*.55).fill({color:i%4===0?0xf3c18e:0xd8c5a7,alpha:.18+(i%4)*.055});dot.x=(i*173)%W;dot.y=250+(i*97)%570;dot._speed=.12+(i%5)*.055;atmosphere.addChild(dot);return dot;});

let mode="walk",playing=true,cameraMode="tracking",elapsed=0;
const actionLabel=document.querySelector("#action-label"),cameraLabel=document.querySelector("#camera-label"),playButton=document.querySelector("#play");
function setMode(next){mode=next;actionLabel.textContent=next.toUpperCase()+" / PERFORMANCE";for(const id of ["walk","idle","wave"])document.querySelector("#"+id).setAttribute("aria-pressed",String(id===next));}
document.querySelector("#walk").addEventListener("click",()=>setMode("walk"));
document.querySelector("#idle").addEventListener("click",()=>setMode("idle"));
document.querySelector("#wave").addEventListener("click",()=>setMode("wave"));
playButton.addEventListener("click",()=>{playing=!playing;playButton.textContent=playing?"Pause":"Play";});
document.querySelector("#camera").addEventListener("change",e=>{cameraMode=e.target.value;cameraLabel.textContent="CAMERA / "+cameraMode.toUpperCase();});

function animate(t){
  const walking=mode==="walk",phase=t*4.2,swing=walking?Math.sin(phase):0;
  character.root.x=800+(walking?Math.sin(t*.55)*7:0);
  character.root.y=620+(walking?Math.abs(Math.sin(phase*2))*3:Math.sin(t*.8)*1.2);
  character.torso.rotation=walking?Math.sin(phase)*.012:Math.sin(t*.55)*.006;
  character.head.rotation=Math.sin(t*.65)*.018;
  character.shadow.scale.x=1+(walking?Math.abs(swing)*.06:0);
  for(const leg of character.legs){
    // Opposing stride phases keep the feet on separate tracks instead of scissoring across the body.
    const legPhase=phase+(leg.side===1?Math.PI:0);
    const stride=walking?Math.sin(legPhase):0;
    const lift=walking?Math.max(0,-Math.cos(legPhase)):0;
    // A forward-facing walk keeps feet on parallel tracks; motion is carried by lift and a restrained knee flex.
    leg.hip.x=leg.side*24+stride*5;
    leg.hip.y=93-lift*9;
    leg.hip.rotation=walking?stride*.09:0;
    leg.knee.rotation=walking?-lift*.24:0;
    leg.foot.rotation=walking?lift*.1:0;
  }
  for(const arm of character.arms){
    if(mode==="wave"&&arm.side===1){arm.shoulder.rotation=-2.6+Math.sin(t*4)*.08;arm.elbow.rotation=-.45+Math.sin(t*4)*.1;}
    else {arm.shoulder.rotation=walking?-swing*.2*arm.side:(arm.side===-1?-.04:.04);arm.elbow.rotation=walking?Math.max(0,-Math.sin(phase+arm.side))*.22:0;}
  }
}
function fit(){
  const vw=app.renderer.screen.width,vh=app.renderer.screen.height;
  const base=Math.max(vw/W,vh/H);
  world.scale.set(base);
  world.x=(vw-W*base)/2;world.y=(vh-H*base)/2;
}
app.renderer.on("resize",fit);fit();
app.ticker.add(ticker=>{
  if(playing)elapsed+=ticker.deltaMS/1000;
  const t=elapsed;animate(t);
  for(const mote of motes){mote.x+=mote._speed*ticker.deltaTime*0.45;mote.y+=Math.sin(t*.45+mote.x*.01)*.06;if(mote.x>W+10)mote.x=-10;}
  const base=Math.max(app.renderer.screen.width/W,app.renderer.screen.height/H);
  const push=cameraMode==="push"?1+Math.min(t/14,1)*.13:cameraMode==="establishing"?.96:1.035;
  const pan=cameraMode==="establishing"?Math.sin(t*.1)*3:cameraMode==="push"?Math.sin(Math.min(t/14,1)*Math.PI/2)*42:Math.sin(t*.18)*28;
  world.scale.set(base*push);
  world.x=(app.renderer.screen.width-W*base*push)/2-pan;
  world.y=(app.renderer.screen.height-H*base*push)/2;
  layers.far.x=pan*.12;layers.middle.x=pan*.25;layers.city.x=pan*.43;layers.ground.x=pan*.62;layers.foreground.x=pan*.86;
});
window.__CUTOUT_STUDIO_READY__=true;
