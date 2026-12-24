(function(){
"use strict";
var MODES={
 water:{name:"Eject Water",desc:"165 Hz pulsing tone to push droplets out",kind:"pulse",freq:165},
 dust:{name:"Remove Dust",desc:"200–1500 Hz sweep to shake loose dust & lint",kind:"sweep",from:200,to:1500},
 deep:{name:"Deep Clean",desc:"Water eject + dust sweep combined cycle",kind:"combo"},
 earpiece:{name:"Call Speaker",desc:"Gentler sweep for the earpiece speaker",kind:"sweep",from:300,to:1200,gentle:true},
 stereo:{name:"Stereo Test",desc:"Alternating left / right test tones",kind:"stereo"}
};
var mode="water",ctx=null,osc=null,gain=null,panner=null,timer=null,started=0,duration=60,running=false;
var $=function(id){return document.getElementById(id)};
function setMode(m){mode=m;document.querySelectorAll(".mode").forEach(function(b){b.classList.toggle("active",b.dataset.mode===m)});
 $("modeDesc").textContent=MODES[m].name+" — "+MODES[m].desc;}
document.querySelectorAll(".mode").forEach(function(b){b.addEventListener("click",function(){if(!running)setMode(b.dataset.mode)})});
function freqAt(t){var m=MODES[mode],p=t/duration;
 if(m.kind==="pulse")return m.freq;
 if(m.kind==="sweep")return m.from+(m.to-m.from)*((t%10)/10);
 if(m.kind==="stereo")return 440;
 if(m.kind==="combo")return p<0.5?165:200+1300*(((t%10))/10);
 return 440;}
function panAt(t){var side=$("side").value;
 if(mode==="stereo")return Math.floor(t/2)%2===0?-1:1;
 return side==="left"?-1:side==="right"?1:0;}
function stop(done){if(timer)clearInterval(timer);timer=null;running=false;
 if(gain&&ctx){try{gain.gain.setTargetAtTime(0,ctx.currentTime,0.05)}catch(e){}}
 setTimeout(function(){if(osc){try{osc.stop()}catch(e){}osc=null}},180);
 if(navigator.vibrate)navigator.vibrate(0);
 $("startBtn").textContent="▶ Start Cleaning";$("startBtn").classList.remove("stop");
 $("status").textContent=done?"✅ Cycle complete. Play some music or make a call to test — repeat once more if it still sounds muffled.":"Stopped.";
 if(done)$("bar").style.width="100%";}
function start(){if(running){stop(false);return}
 duration=parseInt($("duration").value,10)||60;
 var AC=window.AudioContext||window.webkitAudioContext;
 if(!AC){$("status").textContent="Sorry, your browser does not support the Web Audio API. Try Chrome, Edge or Safari.";return}
 ctx=ctx||new AC();if(ctx.state==="suspended")ctx.resume();
 osc=ctx.createOscillator();gain=ctx.createGain();panner=ctx.createStereoPanner?ctx.createStereoPanner():null;
 osc.type="sine";var level=MODES[mode].gentle?0.55:0.9;
 gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(level,ctx.currentTime+0.4);
 if(panner){osc.connect(gain);gain.connect(panner);panner.connect(ctx.destination)}else{osc.connect(gain);gain.connect(ctx.destination)}
 osc.start();running=true;started=Date.now();
 $("startBtn").textContent="⏹ Stop";$("startBtn").classList.add("stop");
 if($("vibrate").checked&&navigator.vibrate)navigator.vibrate([300,200,300,200,300]);
 timer=setInterval(function(){var t=(Date.now()-started)/1000;
  if(t>=duration){stop(true);return}
  osc.frequency.setTargetAtTime(freqAt(t),ctx.currentTime,0.03);
  if(panner)panner.pan.setTargetAtTime(panAt(t),ctx.currentTime,0.03);
  if(MODES[mode].kind==="pulse"||mode==="deep")gain.gain.setTargetAtTime((Math.floor(t*2)%2===0)?level:level*0.35,ctx.currentTime,0.02);
  $("bar").style.width=Math.round(t/duration*100)+"%";
  $("status").textContent="🔊 "+MODES[mode].name+" running… "+Math.ceil(duration-t)+"s left ("+Math.round(freqAt(t))+" Hz)";
 },120);}
$("startBtn").addEventListener("click",start);setMode("water");
})();
