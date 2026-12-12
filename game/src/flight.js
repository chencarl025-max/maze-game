let run;
function beginGarden(stage=0, bank=0) {
  const m=carveGarden(stage);
  run={
    stage,bank,m,pos:m.start,prev:m.start,steps:0,elapsed:0,started:false,
    energy:m.budget,found:0,cuts:2,armed:false,mode:'play',heading:0,
    harvest:[],visited:new Set([m.start]),trail:[],seen:new Set(),route:[],
    motion:0,bump:0,burst:0,flash:'',notice:0
  };
  revealPassages(run);
}

function revealPassages(r) {
  r.seen.add(r.pos);
  for(const d of passages(r.m,r.pos)) {
    let i=r.pos;
    for(let n=0;n<3 && r.m.edges[i]&1<<d;n++) {
      i=neighbor(r.m,i,d);
      r.seen.add(i);
    }
  }
}

function toggleCut() {
  if(run.mode!=='play') return;
  run.route=[];
  if(!run.cuts) return notify('Find a bloom to refill');
  if(!run.armed && !directions.some(d=>inside(run.m,neighbor(run.m,run.pos,d)) && !(run.m.edges[run.pos]&1<<d))) {
    return notify('No vines here  /  move first');
  }
  run.armed=!run.armed;
  run.notice=0;
  chime('arm');
}
function notify(message) {
  run.flash=message;
  run.notice=1400;
}
function fly(d) {
  const r=run, m=r.m;
  if(r.mode!=='play') return;
  const i=r.pos, j=neighbor(m,i,d);
  r.heading=d;
  if(r.armed && inside(m,j) && !(m.edges[i]&1<<d)) {
    connect(m,i,d);
    r.armed=false;
    r.cuts--;
    r.burst=520;
    notify('Vine cut  /  new passage');
    chime('cut');
  } else if(r.armed || !(m.edges[i]&1<<d)) {
    r.bump=145;
    r.route=[];
    notify(r.armed?'Aim at a striped wall':'Wall ahead');
    chime('wall');
    return;
  }
  r.started=true;
  r.motion=94;
  r.prev=i;
  r.pos=j;
  r.steps++;
  const back=r.visited.has(j);
  r.energy-=back?2:1;
  r.trail.push([i,j]);
  r.visited.add(j);
  revealPassages(r);
  const index=m.flowers.indexOf(j);
  if(index>=0) {
    m.flowers.splice(index,1);
    r.found++;
    r.harvest.push(j);
    const gained=Math.min(12,m.budget-r.energy);
    r.cuts++;
    r.energy=Math.min(m.budget,r.energy+12);
    r.burst=780;
    r.route=[];
    notify('Bloom!   +'+gained+' nectar   +1 cut');
    chime('flower');
  } else if(j===m.exit && r.found>=m.quota) {
    r.mode=r.stage===gardens.length-1?'win':'clear';
    r.burst=1800;
    r.route=[];
    chime('win');
    return;
  } else if(j===m.exit) notify('Collect more blooms');
  else if(back) notify('Retracing silk   −2 nectar');
  else if(passages(m,j).length===1) notify('Dead end  /  try a cut');
  else if(passages(m,j).some(dir=>{
    const near=neighbor(m,j,dir);
    return near!==i && near!==m.exit && !m.flowers.includes(near) && passages(m,near).length===1;
  })) notify('Blind alley  /  watch the stripes');
  if(r.energy<=0) {
    r.energy=0;
    r.mode='lost';
    r.route=[];
    chime('lost');
  } else if(index<0) chime(back?'back':'step');
}
function points(r) {
  return Math.max(0,r.found*250+(r.visited.size-1)*5+
    (['clear','win'].includes(r.mode)?500+r.energy*8+Math.max(0,300-Math.floor(r.elapsed/200)):0));
}
function advance() {
  if(run.mode==='clear') beginGarden(run.stage+1,run.bank+points(run));
  else if(run.mode==='win') beginGarden();
  else if(run.mode==='lost') beginGarden(run.stage,run.bank);
  else togglePause();
}
function togglePause() {
  if(run.mode==='play') {run.mode='pause'; run.route=[]}
  else if(run.mode==='pause') run.mode='play';
}
