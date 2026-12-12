const controls={
  sound:[1060,27,49,46], pause:[1122,27,49,46], retry:[1184,27,49,46],
  cut:[971,602,251,54], next:[969,595,256,60]
};
let hover='';
function clockText(ms) {
  return [Math.floor(ms/60000),Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':');
}
function header(r) {
  moth(68,50,1.05,-.17,1);
  label('MOTHWAKE',119,53,43,milk,'left',700,'Georgia',3);
  for(let i=0;i<3;i++) {
    const x=550+i*30;
    if(i<2) line(x,51,x+30,51,1.5,'#75858b');
    ctx.save();ctx.translate(x,51);ctx.rotate(Math.PI/4);
    box(-6,-6,12,12,1,i<=r.stage?gold:ink,i===r.stage?milk:'#a39c78',2);ctx.restore();
  }
  label('GARDEN  0'+(r.stage+1),640,52,16,gold,'left',700,'Arial',2);
  label(r.m.name,782,52,28,milk,'left',700,'Georgia');
  for(const key of ['sound','pause','retry']){
    const area=controls[key], x=area[0]+24,y=50;
    box(...area,13,hover===key?'#326055':'#132b38','#3a5963');
    ctx.save();ctx.translate(x,y);
    if(key==='pause'){
      if(r.mode==='pause') shape('M-6 -10 L10 0 L-6 10Z',ice);
      else for(const a of [-7,3]) box(a,-9,5,18,1,ice);
    } else if(key==='sound'){
      shape('M-11 -4 H-6 L0 -10 V10 L-6 4 H-11Z',ice);
      if(muted) {line(4,-4,11,4,2,ice);line(4,4,11,-4,2,ice)}
      else for(const d of [6,11]) {
        ctx.beginPath();ctx.arc(-1,0,d,-.88,.88);ctx.strokeStyle=ice;ctx.lineWidth=2;ctx.stroke();
      }
    } else {
      ctx.beginPath();ctx.arc(0,0,9,-2.5,2.7);ctx.strokeStyle=ice;ctx.lineWidth=2.6;ctx.stroke();
      shape('M-11 -10 L-11 -1 L-2 -3Z',ice);
    }
    ctx.restore();
  }
}
function survey(r) {
  const m=r.m, scale=Math.min(240/m.cols,146/m.rows);
  const grid=i=>[1097+(i%m.cols-(m.cols-1)/2)*scale,230+(Math.floor(i/m.cols)-(m.rows-1)/2)*scale];
  label('SILK MAP',971,137,16,mint,'left',800,'Arial',2);
  label(Math.round(100*r.seen.size/m.edges.length)+'%',1222,137,20,milk,'right');
  box(970,158,254,145,10,'#051321');
  for(let i=0;i<m.edges.length;i++) {
    const [x,y]=grid(i);
    oval(x,y,1.45,1.45,'#344957');
    if(!r.seen.has(i)) continue;
    for(const d of passages(m,i)){
      const j=neighbor(m,i,d);
      if(r.seen.has(j)) line(x,y,...grid(j),5,mint);
    }
  }
  for(const [i,j] of r.trail) line(...grid(i),...grid(j),3,gold);
  for(const i of m.flowers) oval(...grid(i),3,3,'#ff73ac');
  star(...grid(m.exit),7,gold);
  oval(...grid(r.pos),5,5,milk);ring(...grid(r.pos),7,1.5,gold);
}
function records(r) {
  const metric=(name,x,val)=>{
    label(name,x,337,14,mutedInk,'left',700,'Arial',2);
    label(val,x,374,35,milk,'left',700,'Arial');
  };
  metric('TIME',972,clockText(r.elapsed));metric('STEPS',1122,r.steps);
  line(1098,333,1098,388,1,'#315361');
  line(972,410,1222,410,1,'#315361');
  if(r.mode!=='play') return;
  const p=r.energy/r.m.budget, fill=p<.24?'#ff826e':gold;
  label('NECTAR',972,440,15,fill,'left',700,'Arial',2);
  label(r.energy+' / '+r.m.budget,1222,440,17,milk,'right');
  box(972,461,250,11,6,'#294250');
  if(p>0) box(972,461,250*p,11,6,fill);
  for(let i=1;i<10;i++)line(972+25*i,461,972+25*i,472,2,'#102437');
}
function inventory(r) {
  blossom(994,521,.95);
  label('Blooms',1026,522,21,ice);
  label(r.found+' / '+(r.found+r.m.flowers.length),1221,522,22,'#ff95b9','right');
  const ready=r.found>=r.m.quota;
  label(ready?'Exit open! Fly to the sun.':'Gather '+(r.m.quota-r.found)+' more to open exit.',971,565,18,ready?gold:mutedInk);
  const fill=r.armed?gold:hover==='cut'?'#afffea':mint;
  box(...controls.cut,12,r.cuts?fill:mutedInk);
  shears(997,629,ink);
  label(r.armed?'Cancel':'Cut wall',1020,630,20,ink);
  box(1140,614,69,30,7,'#002e3944');
  label('× '+r.cuts,1175,630,19,ink,'center');
}
function resultCard(r) {
  const lost=r.mode==='lost', pause=r.mode==='pause', win=r.mode==='win';
  const accent=lost?'#ff8b7d':pause?mint:gold;
  for(const x of [978,1216]) star(x,461,7,accent);
  label(lost?'Out of nectar':pause?'Resting':win?'Dawn at last':'Gate reached',1097,462,31,accent,'center',700,'Georgia');
  label(lost?'Try cutting a shorter route':pause?'Return when ready':win?'All three gardens cleared':r.energy+' nectar left  •  '+r.found+' blooms',1097,508,17,ice,'center');
  label(lost||pause?r.steps+' steps  •  '+r.found+' blooms':'+'+points(r)+' points',1097,554,23,milk,'center');
  box(...controls.next,12,hover==='next'?milk:accent);
  label(lost?'Retry garden':pause?'Resume':win?'Fly again':'Next garden',1097,625,21,ink,'center');
}
function drawInterface(r) {
  header(r);
  box(946,102,302,596,22,'#102435','#3b5963',1.5);
  survey(r);records(r);
  if(r.mode==='play') inventory(r); else resultCard(r);
  const message=r.armed?'Aim at a striped wall':r.notice>0?r.flash:!r.started?'Move to begin  •  Follow the blooms':'Retrace −2   /   Bloom +12 nectar';
  label('WASD',53,751,17,milk,'left',800,'Arial',1);
  label('or click to fly',121,751,18,mutedInk);
  label('SPACE',266,751,17,milk,'left',800,'Arial',1);
  label('cut',343,751,18,mutedInk);
  label('R',399,751,17,milk);label('retry',422,751,18,mutedInk);
  star(513,751,6,gold);
  label(r.mode==='play'?message:'Enter or click to continue',540,752,18,gold);
  label('SCORE',973,751,15,mint,'left',700,'Arial',2);
  label(String(r.bank+points(r)).padStart(6,'0'),1223,751,29,milk,'right',700,'monospace',2);
}
