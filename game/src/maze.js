function geometry(m) {
  const size=Math.min(868/m.cols,558/m.rows);
  const left=476-m.cols*size/2, top=400-m.rows*size/2;
  const center=i=>[left+(i%m.cols+.5)*size,top+(Math.floor(i/m.cols)+.5)*size];
  return {size,left,top,center};
}
function scenery(r) {
  const hue=r.m.hue, rng=randomSeries(416);
  box(0,0,1280,800,0,'#061320');
  light(100,115,620,'#174858ab');light(1240,700,610,'#26305f66');
  for(let i=0;i<510;i++) {
    const x=rng()*1280,y=rng()*800;
    if(i%11) oval(x,y,1,1,'#acebff44');
    else star(x,y,2+rng()*3,'#fff3ba8a');
  }
  for(let i=0;i<14;i++){
    const side=i%2;
    frond(side?1290:-10,140+i*46,side?-rng():rng()*.75-.4,.6+rng()*.65,hue);
  }
  frond(410,-16,1.95,.82,hue);frond(549,-23,3.9,.7,hue);
  frond(1274,813,-1.52,1.25,hue);frond(-14,807,.56,.98,hue);
  box(23,102,906,596,22,'#051320','#46716e',2);
  box(28,107,896,586,17,'#0b1a2d','#997f4e');
  for(const x of [36,916]) for(const y of [115,685]) star(x,y,7,gold);
}
function paintFloor(r,g) {
  const {size,center}=g;
  const rng=randomSeries(523);
  for(let i=0;i<r.m.edges.length;i++){
    const [x,y]=center(i);
    if(r.seen.has(i)) box(x-size/2,y-size/2,size+.5,size+.5,0,r.visited.has(i)?'#254955':'#18394b');
    for(let j=0;j<4;j++){
      const u=x+(rng()-.5)*size*.72,v=y+(rng()-.5)*size*.72;
      oval(u,v,1+rng()*2,1,'#a0d7d022',rng()*3);
    }
    // One set bit means one open direction. Read the live mask so a cut
    // removes the dead-end stripes immediately, without allocating a list per tile.
    const mask=r.m.edges[i];
    const deadEnd=mask!==0 && (mask & (mask-1))===0;
    if(deadEnd && i!==r.m.exit && i!==r.m.start && !r.m.flowers.includes(i)) {
      const d=Math.log2(mask);
      ctx.save();ctx.translate(x,y);ctx.rotate(d*Math.PI/2);
      for(let k=0;k<3;k++) line(-7+k*5,8,-3+k*5,14,2.4,'#fd8879b0');
      ctx.restore();
    }
  }
}
function paintWalls(m,g) {
  const {size,left,top}=g, rng=randomSeries(813);
  const segments=[];
  for(let i=0;i<m.edges.length;i++) {
    const x=left+(i%m.cols)*size,y=top+Math.floor(i/m.cols)*size;
    if(!(m.edges[i]&1)) segments.push([x,y,x+size,y]);
    if(!(m.edges[i]&8)) segments.push([x,y,x,y+size]);
  }
  const bottom=top+size*m.rows, right=left+size*m.cols;
  segments.push([left,bottom,right,bottom],[right,top,right,bottom]);
  const thickness=size*.24, hue=m.hue;
  for(const [dy,w,c] of [[4,4,'#010917'],[3,1,'hsl('+hue+' 47% 20%)'],
    [0,0,'hsl('+hue+' 43% 40%)'],[-2,-4,'hsl('+hue+' 49% 55%)'],[-2,-7,'hsl('+hue+' 44% 44%)']]){
    for(const [x,y,u,v] of segments) line(x,y+dy,u,v+dy,thickness+w,c);
  }
  for(const [x,y,u,v] of segments){
    const angle=x===u?Math.PI/2:0;
    ctx.save();ctx.translate(x,y-2);ctx.rotate(angle);
    const length=Math.hypot(x-u,y-v);
    for(let a=9;a<length-6;a+=7+rng()*11) {
      const flip=rng()>.5?1:-1;
      oval(a,flip,2+rng()*3,1.25,rng()>.35?'#eaffbf64':'#00293c66',flip*.45);
      if(rng()<.09){
        oval(a,3,5,2.4,'#113b48',.78);
        oval(a+5,5,4,2,'#b5e294',-.8);
        oval(a-2,6,2,2,'#ffcd7b');
      }
    }
    ctx.restore();
  }
}
function paintTrail(r,g) {
  const {center}=g;
  for(const [width,color] of [[13,'#f5a93a2e'],[6,'#f6ad44'],[2,'#fff6a8']]){
    for(const [a,b] of r.trail) line(...center(a),...center(b),width,color);
  }
  for(const i of r.visited) {
    const [x,y]=center(i);
    ring(x,y,3.5,2,'#ffe597');
    if(i%4===0) star(x,y,6,milk);
  }
  for(const i of r.harvest) {
    const [u,v]=center(i);
    oval(u,v,9,9,'#6e355b');
    blossom(u,v,.48);
  }
  const [x,y]=center(r.m.start);
  ring(x,y,12,2,gold);star(x,y,7,gold);
}
function paintTargets(r,g) {
  const {size,center}=g;
  for(const i of r.m.flowers) {
    const [x,y]=center(i);
    blossom(x,y,size/58*(1+.06*Math.sin(i+t/350)));
    star(x+13,y-15,3+Math.sin(t/170),milk);
  }
  const [x,y]=center(r.m.exit);
  const ready=r.found>=r.m.quota;
  sunGate(x,y,size/60,ready);
  box(x-41,89,82,29,9,gold);
  label('EXIT',x,104,17,ink,'center',900,'Arial',2);
  if(ready) star(x+Math.cos(t/500)*size*.37,y+Math.sin(t/500)*size*.37,6,milk);
}
function paintMoth(r,g) {
  const {center,size}=g;
  const [x,y]=center(r.pos), [u,v]=center(r.prev);
  const p=(r.motion/94)**2, recoil=Math.sin(r.bump/145*Math.PI)*5;
  const a=r.heading*Math.PI/2;
  const cx=x+(u-x)*p+Math.sin(a)*recoil, cy=y+(v-y)*p-Math.cos(a)*recoil;
  if(r.armed) {
    for(const d of directions){
      const j=neighbor(r.m,r.pos,d);
      if(!inside(r.m,j) || r.m.edges[r.pos]&1<<d) continue;
      const [jx,jy]=center(j);
      ctx.save();ctx.translate((x+jx)/2,(y+jy)/2);ctx.rotate(d*Math.PI/2);
      box(-17,-8,34,16,5,'#fe7457',milk,2);
      for(let k=-11;k<=11;k+=7) line(k-1,4,k+3,-4,3,ink);
      ctx.restore();
    }
  }
  if(r.burst) {
    const finish=['win','clear'].includes(r.mode);
    const f=1-r.burst/(finish?1800:780);
    for(let k=0;k<(finish?74:22);k++) {
      const theta=k*2.4, radius=(finish?210:70)*Math.sqrt(f)*(.45+k%7*.1);
      const py=y+Math.sin(theta)*radius+f*f*38;
      if(py>122) star(x+Math.cos(theta)*radius,py,6*(1-f),k%2?gold:milk);
    }
  }
  light(cx,cy,48,'#ffba3a80');
  moth(cx,cy+Math.sin(t/310)*2,size/(r.armed?85:64),Math.sin(a)*.46,.88+.13*Math.cos(t/(r.motion?44:118)));
}
function drawGarden(r) {
  const g=geometry(r.m);
  scenery(r);paintFloor(r,g);paintTrail(r,g);paintPreview(r,g);paintWalls(r.m,g);
  paintTargets(r,g);paintMoth(r,g);
}

// Lantern dots preview the exact stopping point, including hairpin turns.
function paintPreview(r,g) {
  if(r.mode!=='play'||r.armed) return;
  const route=r.route.length?r.route:aim?.onBoard?pointerRoute(aim):[];
  let i=r.pos;
  for(const d of route){
    if(!(r.m.edges[i]&1<<d)) break;
    i=neighbor(r.m,i,d);
    const [x,y]=g.center(i);
    oval(x,y,3,3,r.visited.has(i)?'#f88072':mint);
    if(r.m.flowers.includes(i)||i===r.m.exit) break;
  }
  if(i!==r.pos)ring(...g.center(i),9+Math.sin(t/110),2,mint);
}
