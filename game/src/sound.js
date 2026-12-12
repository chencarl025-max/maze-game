let audio, muted=false;
function wakeSound(){
  if(!audio && window.AudioContext) audio=new AudioContext();
  if(audio?.state==='suspended') audio.resume();
}
function chime(name){
  if(!audio || muted) return;
  const notes={
    step:[470+run.steps%4*45],back:[290],wall:[115],arm:[587,880],
    cut:[320,640,1280],flower:[659,988,1318],lost:[440,370,247,165],
    win:[392,494,587,784,988,1175,1568]
  }[name];
  const soft=['step','back','wall'].includes(name);
  notes.forEach((hz,i)=>{
    const start=audio.currentTime+i*.083, length=soft?.095:.48;
    const osc=audio.createOscillator(),gain=audio.createGain();
    osc.type=name==='wall'?'triangle':'sine';
    osc.frequency.setValueAtTime(hz,start);
    osc.frequency.exponentialRampToValueAtTime(hz*(soft?.76:1.006),start+length);
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(soft?.042:.085,start+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,start+length);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start+length);
  });
}
