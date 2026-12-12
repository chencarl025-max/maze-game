const keys=['arrowup','arrowright','arrowdown','arrowleft','w','d','s','a'];
let aim=null, held=[], repeatAt=0, last=performance.now();
function stopMoving(){held=[];run.route=[]}
addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();
  if(e.ctrlKey||e.altKey||e.metaKey||(!keys.includes(key)&&![' ','p','escape','enter','r','m'].includes(key))) return;
  e.preventDefault();
  if(e.repeat) return;
  aim=null;
  wakeSound();
  if(keys.includes(key)&&run.mode==='play'){
    run.route=[];
    const armed=run.armed;
    fly(keys.indexOf(key)%4);
    if(!armed) held.push(key);
    repeatAt=performance.now()+180;
    return;
  }
  stopMoving();
  if(key===' ') toggleCut();
  if(key==='p'||key==='escape') togglePause();
  if(key==='m') muted=!muted;
  if(key==='r') beginGarden(run.stage,run.bank);
  if(key==='enter'&&run.mode!=='play') advance();
});
addEventListener('keyup',e=>{held=held.filter(k=>k!==e.key.toLowerCase())});
addEventListener('blur',()=>{
  stopMoving();
  if(run.started && run.mode==='play') togglePause();
});
function pointer(e) {
  const rect=canvas.getBoundingClientRect();
  const x=(e.clientX-rect.left)*1280/rect.width,y=(e.clientY-rect.top)*800/rect.height;
  const button=Object.keys(controls).find(key=>{
    if(key==='cut'&&run.mode!=='play'||key==='next'&&run.mode==='play') return false;
    const [a,b,w,h]=controls[key];
    return x>=a&&x<=a+w&&y>=b&&y<=b+h;
  });
  const {center,size,left,top}=geometry(run.m);
  const [u,v]=center(run.pos),dx=x-u,dy=y-v;
  const dir=Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0;
  const tile=Math.floor((x-left)/size)+Math.floor((y-top)/size)*run.m.cols;
  return {button,dir,tile,onBoard:x>=left&&x<left+size*run.m.cols&&y>=top&&y<top+size*run.m.rows};
}
canvas.onpointerleave=()=>{aim=null;hover=''};
canvas.onpointermove=e=>{
  const hit=pointer(e);
  aim=hit;
  hover=hit.button;
  canvas.style.cursor=hover?'pointer':hit.onBoard?'crosshair':'default';
};
canvas.onpointerdown=e=>{
  if(e.button!==0) return;
  aim=null;
  wakeSound();
  stopMoving();
  const {button,dir,tile,onBoard}=pointer(e);
  if(button==='pause') togglePause();
  if(button==='sound') muted=!muted;
  if(button==='retry') beginGarden(run.stage,run.bank);
  if(button==='cut') toggleCut();
  if(button==='next') advance();
  if(!onBoard || run.mode!=='play') return;
  if(run.armed) return fly(dir);
  const path=pointerRoute({tile,dir});
  if(!path.length) return;
  run.route=path.slice(1);
  repeatAt=performance.now()+115;
  fly(path[0]);
};
function pointerRoute({tile,dir}) {
  if(tile===run.pos) return [];
  for(const d of passages(run.m,run.pos)) {
    let i=run.pos;
    const path=traceCorridor(run.m,i,d);
    for(let k=0;k<path.length;k++) {
      i=neighbor(run.m,i,path[k]);
      if(i===tile) return path.slice(0,k+1);
    }
  }
  return run.m.edges[run.pos]&1<<dir?traceCorridor(run.m,run.pos,dir):[dir];
}
function frame(now) {
  t=now;
  const dt=Math.max(0,now-last);
  last=now;
  if(run.mode==='play' && run.started) run.elapsed+=dt;
  if(run.mode!=='pause') for(const k of ['motion','notice','burst','bump']) run[k]=Math.max(0,run[k]-dt);
  if(run.mode==='play' && now>=repeatAt && (held.length||run.route.length)) {
    fly(held.length?keys.indexOf(held.at(-1))%4:run.route.shift());
    if(run.bump) stopMoving();
    repeatAt=now+115;
  }
  drawGarden(run);
  drawInterface(run);
  requestAnimationFrame(frame);
}
beginGarden();
requestAnimationFrame(frame);
