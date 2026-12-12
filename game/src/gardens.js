// Directions run clockwise. Each edge is stored on both of its cells.
const gardens = [
  {name:'Dewfall', cols:14, rows:9, seed:438, quota:1, budget:62, hue:172},
  {name:'Iris Hollow', cols:16, rows:10, seed:193, quota:2, budget:68, hue:251},
  {name:'Emberglass', cols:18, rows:11, seed:681, quota:3, budget:74, hue:350}
];
const directions = [0,1,2,3];
function randomSeries(seed) {
  return () => ((seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296);
}
function neighbor(m,i,d) {
  const col = i % m.cols;
  return [i-m.cols,col<m.cols-1?i+1:-1,i+m.cols,col?i-1:-1][d];
}
function inside(m,i) { return i>=0 && i<m.edges.length }
function connect(m,i,d) {
  const j=neighbor(m,i,d);
  m.edges[i] |= 1<<d;
  m.edges[j] |= 1<<((d+2)%4);
}
function passages(m,i) { return directions.filter(d=>m.edges[i] & (1<<d)) }

function carveGarden(stage) {
  const m={...gardens[stage]};
  const rng=randomSeries(m.seed);
  const pick=list=>list[Math.floor(rng()*list.length)];
  m.edges=Array(m.rows*m.cols).fill(0);
  m.start=m.edges.length-m.cols;
  m.exit=m.cols-1;
  const stack=[m.start];
  while(stack.length) {
    const i=stack.at(-1);
    const candidates=directions.filter(d=>m.edges[neighbor(m,i,d)]===0);
    if(!candidates.length) { stack.pop(); continue }
    const d=pick(candidates);
    connect(m,i,d);
    stack.push(neighbor(m,i,d));
  }
  // Braid a few blind alleys into loops. Fewer escapes per tile deeper in.
  const cells=m.edges.map((_,i)=>i);
  const deadEnds=cells.filter(i=>passages(m,i).length===1);
  for(let k=0;k<5-stage;k++) {
    const i=pick(deadEnds.filter(i=>passages(m,i).length===1));
    if(i===undefined) break;
    connect(m,i,pick(directions.filter(d=>inside(m,neighbor(m,i,d)) && !(m.edges[i]&1<<d))));
  }
  // Spread lantern flowers across the canopy, away from the start and gate.
  m.flowers=[[.22,.22],[.48,.68],[.78,.43],[.86,.9],[.53,.05]]
    .slice(0,3+stage).map(([x,y])=>Math.round(x*(m.cols-1))+m.cols*Math.round(y*(m.rows-1)));
  return m;
}

// The pointer follows a single corridor, stopping at each decision.
function traceCorridor(m,i,d) {
  const path=[];
  while(m.edges[i]&1<<d) {
    path.push(d);
    i=neighbor(m,i,d);
    const forward=passages(m,i).filter(v=>v!==(d+2)%4);
    if(forward.length!==1 || i===m.exit || path.length>=m.edges.length) break;
    d=forward[0];
  }
  return path;
}
