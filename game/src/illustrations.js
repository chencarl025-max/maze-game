const canvas=document.querySelector('canvas');
const ctx=canvas.getContext('2d');
const milk='#fff6d6', gold='#ffda73', mint='#6bfad7', ice='#d8efee', mutedInk='#94b9c2', ink='#081425';
let t=0;
function box(x,y,w,h,r,color,stroke,width=1) {
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(color){ctx.fillStyle=color;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function line(x,y,u,v,width,color) {
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
}
function oval(x,y,rx,ry,color,angle=0) {
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  ctx.fillStyle=color;ctx.fill();
}
function ring(x,y,r,w,color) {
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
}
function shape(path,color,stroke,width=1) {
  const p=new Path2D(path);
  ctx.fillStyle=color;ctx.fill(p);
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p)}
}
function light(x,y,r,color) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  oval(x,y,r,r,g);
}
function star(x,y,s,color) {
  ctx.save();ctx.translate(x,y);ctx.scale(s/10,s/10);
  shape('M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12',color);
  ctx.restore();
}
function label(value,x,y,size,color=ice,align='left',weight=600,family='Arial',tracking=0) {
  ctx.fillStyle=color;ctx.font=weight+' '+size+'px '+family;
  ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.letterSpacing=tracking+'px';ctx.fillText(value,x,y);ctx.letterSpacing='0px';
}
function moth(x,y,scale,angle,flap) {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
  light(0,0,52,'#ffba4199');
  for(const sign of [-1,1]) {
    ctx.save();ctx.scale(sign*flap,1);
    shape('M2 1 Q31 -6 21 12 Q18 16 13 16 L9 24 Q9 16 2 10Z','#ff963e',milk,1.5);
    shape('M2 0 Q10 -18 29 -20 Q30 -4 20 2 Q12 7 2 4Z','#fff4bb','#ffcd55',1.6);
    shape('M5 -2 Q19 -14 26 -16 Q21 0 5 1Z','#ffc158');
    shape('M14 -6 Q17 -13 23 -12 Q21 -4 14 -6Z','#a14832');
    oval(19,-9,2,2,milk);
    oval(14,9,4,3,'#b44935',-.6);oval(15,9,2,1.5,milk);
    line(1,-7,6,-15,1.6,milk);oval(6,-15,1.5,1.5,gold);
    ctx.restore();
  }
  oval(0,3,3,11,'#cd6428');oval(0,-2,4.3,7,milk);
  oval(0,-8,3.5,3.5,gold);
  ctx.restore();
}
function blossom(x,y,scale) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  light(0,0,38,'#f62e8baf');
  for(let i=0;i<5;i++){
    ctx.rotate(Math.PI*.4);
    shape('M0 0 Q-14 -10 0 -19 Q14 -10 0 0','#ed427d','#ffb2c9',1.4);
    oval(0,-7,2.8,6,'#ff91ad');
  }
  oval(0,0,6,6,'#b92d61');oval(0,0,4,4,gold);
  star(0,0,5,milk);
  ctx.restore();
}
function sunGate(x,y,scale,open) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  light(0,0,open?62:42,open?'#ffe76fee':'#ff882f99');
  for(let i=0;i<16;i++){
    ctx.rotate(Math.PI/8);
    line(0,18,0,i%2?21:26,2,gold);
  }
  ring(0,0,15,3,milk);oval(0,0,12,12,open?'#fffdb0':'#a84430');
  if(open) star(0,0,11,'#ff942a');
  else {
    ring(0,-3,4,2,milk);box(-6,-2,12,9,2,milk);oval(0,2,1.5,2,'#96343a');
  }
  ctx.restore();
}
function frond(x,y,angle,size,hue) {
  ctx.save(); ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);
  for(let i=0;i<8;i++){
    line(0,0,0,-13,1.4,'#518174');
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side*(1-i*.075),1-i*.063);
      shape('M0 0 Q4 -18 28 -24 Q25 -5 0 0','hsl('+hue+' 52% '+(16+i*2)+'%)');
      shape('M0 0 Q17 -10 28 -24 Q25 -5 0 0','#04182c66');
      ctx.restore();
    }
    ctx.translate(0,-13);ctx.rotate(.09);
  }
  ctx.restore();
}
function shears(x,y,color) {
  ring(x-6,y+6,4,2,color);ring(x+6,y+6,4,2,color);
  line(x-4,y+3,x+9,y-10,2.5,color);line(x+4,y+3,x-9,y-10,2.5,color);
}
