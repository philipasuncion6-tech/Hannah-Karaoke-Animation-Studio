(() => {
'use strict';

const c = document.getElementById('scene');
const x = c.getContext('2d');
const W = c.width, H = c.height;
const photo = document.getElementById('photo');
const music = document.getElementById('music');
const lyricsFile = document.getElementById('lyricsFile');
const audio = document.getElementById('audio');
const caption = document.getElementById('caption');
const status = document.getElementById('status');

let img = null;
let lyrics = [];
let raf = 0;
let recorder = null;
let chunks = [];
let exporting = false;

const rand = (a,b) => Math.random() * (b-a) + a;

const spark = Array.from({length:115}, () => ({
 x:rand(0,W), y:rand(0,H), r:rand(1,3.5),
 v:rand(.8,2.8), phase:rand(0,6.28), hue:rand(35,58)
}));

const flakes = Array.from({length:65}, () => ({
 x:rand(0,W), y:rand(0,H), r:rand(2,6),
 v:rand(.7,2.2), s:rand(-.8,.8)
}));

const bugs = Array.from({length:9}, () => ({
 x:rand(0,W), y:rand(0,H), p:rand(0,6.28),
 v:rand(.7,1.6), scale:rand(.65,1.15)
}));

function parseLRC(text) {
 const result = [];
 for (const line of text.split(/\r?\n/)) {
  const tags = [...line.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
  const words = line.replace(/\[[^\]]+\]/g,'').trim();
  if (!words) continue;
  for (const tag of tags) {
   const min = Number(tag[1]);
   const sec = Number(tag[2]);
   const fraction = tag[3] ? Number('0.' + tag[3]) : 0;
   result.push({time:min*60+sec+fraction, text:words});
  }
 }
 return result.sort((a,b)=>a.time-b.time);
}

function currentLyric() {
 const t = audio.currentTime || 0;
 let found = '';
 for (const item of lyrics) {
  if (item.time <= t) found = item.text;
  else break;
 }
 return found;
}

function draw() {
 x.fillStyle = '#090d20';
 x.fillRect(0,0,W,H);

 if (img) {
  const scale = Math.max(W/img.width,H/img.height);
  const w = img.width*scale, h = img.height*scale;
  x.drawImage(img,(W-w)/2,(H-h)/2,w,h);
 } else {
  const g = x.createRadialGradient(W/2,H*.42,20,W/2,H*.42,650);
  g.addColorStop(0,'#39416d');
  g.addColorStop(1,'#080b1b');
  x.fillStyle = g;
  x.fillRect(0,0,W,H);
  x.fillStyle = '#fff';
  x.font = 'bold 54px sans-serif';
  x.textAlign = 'center';
  x.fillText('HANNAH',W/2,H/2);
  x.font = '24px sans-serif';
  x.fillText('Karaoke Animation Studio',W/2,H/2+48);
 }

 // Synchronized karaoke lyric
 const lyric = currentLyric();
 if (lyric) {
  x.save();
  x.textAlign = 'center';
  x.font = 'bold 39px sans-serif';
  x.lineWidth = 6;
  x.strokeStyle = 'rgba(0,0,0,.8)';
  x.fillStyle = '#fff3a8';
  x.strokeText(lyric,W/2,H-220,W-70);
  x.fillText(lyric,W/2,H-220,W-70);
  x.restore();
 }

 // Personal message: transparent overlay, no background panel
 const msg = caption.value.trim();
 if (msg) {
  x.save();
  x.textAlign = 'center';
  x.font = 'italic 42px Georgia';
  x.lineWidth = 4;
  x.strokeStyle = 'rgba(0,0,0,.65)';
  x.fillStyle = '#fff2bd';
  x.strokeText(msg,W/2,H-115,W-70);
  x.fillText(msg,W/2,H-115,W-70);
  x.restore();
 }

 if (document.getElementById('sparkles').checked) {
  spark.forEach(p => {
   x.save();
   const twinkle = .35 + .65*(.5+.5*Math.sin(p.phase));
   x.globalAlpha = twinkle;
   x.fillStyle = `hsl(${p.hue},100%,80%)`;
   x.shadowColor = '#ffe7a0';
   x.shadowBlur = 18;
   x.beginPath();
   x.arc(p.x,p.y,p.r,0,Math.PI*2);
   x.fill();
   x.restore();
   p.phase += .08;
   p.y += p.v;
   p.x += Math.sin(p.y*.012)*.45;
   if (p.y > H+5) { p.y=-5; p.x=rand(0,W); }
  });
 }

 if (document.getElementById('snow').checked) {
  flakes.forEach(p => {
   x.save();
   x.globalAlpha = .78;
   x.strokeStyle = '#e7f5ff';
   x.lineWidth = 2;
   x.beginPath();
   for (let k=0;k<6;k++) {
    const a=k*Math.PI/3;
    x.moveTo(p.x,p.y);
    x.lineTo(p.x+Math.cos(a)*p.r,p.y+Math.sin(a)*p.r);
   }
   x.stroke();
   x.restore();
   p.y += p.v;
   p.x += p.s + Math.sin(p.y*.01)*.3;
   if (p.y > H+8) { p.y=-8; p.x=rand(0,W); }
  });
 }

 if (document.getElementById('butterflies').checked) {
  bugs.forEach(b => {
   b.p += .035*b.v;
   b.y += Math.sin(b.p)*.65*b.v;
   b.x += Math.cos(b.p*.6)*1.15*b.v;
   if (b.x < -30) b.x=W+20;
   if (b.x > W+30) b.x=-20;
   if (b.y < -20) b.y=H;
   if (b.y > H+20) b.y=0;

   x.save();
   x.translate(b.x,b.y);
   x.scale(b.scale,b.scale);
   const flap=Math.abs(Math.sin(b.p*4))*.8+.18;
   x.fillStyle='#ffb8df';
   x.globalAlpha=.9;
   x.beginPath();
   x.ellipse(-8,0,9,15*flap,-.45,0,Math.PI*2);
   x.ellipse(8,0,9,15*flap,.45,0,Math.PI*2);
   x.fill();
   x.fillStyle='#f7e6ff';
   x.fillRect(-1.5,-9,3,18);
   x.restore();
  });
 }

 raf = requestAnimationFrame(draw);
}

photo.addEventListener('change', e => {
 const f=e.target.files[0];
 if (!f) return;
 const u=URL.createObjectURL(f);
 const im=new Image();
 im.onload=()=>{
  img=im;
  status.textContent='Photo loaded. Original image file remains unchanged.';
  URL.revokeObjectURL(u);
 };
 im.onerror=()=>status.textContent='Could not load this photo.';
 im.src=u;
});

music.addEventListener('change', e => {
 const f=e.target.files[0];
 if (!f) return;
 audio.src=URL.createObjectURL(f);
 status.textContent='Music loaded.';
});

lyricsFile.addEventListener('change', e => {
 const f=e.target.files[0];
 if (!f) return;
 const reader=new FileReader();
 reader.onload=()=>{
  lyrics=parseLRC(String(reader.result || ''));
  status.textContent=lyrics.length
   ? `Loaded ${lyrics.length} timed lyric lines.`
   : 'LRC file loaded, but no valid timestamps were found.';
 };
 reader.onerror=()=>status.textContent='Could not read the LRC file.';
 reader.readAsText(f);
});

document.getElementById('play').onclick=()=>{
 audio.play().catch(err=>status.textContent='Play failed: '+err.message);
};

document.getElementById('pause').onclick=()=>audio.pause();

document.getElementById('export').onclick=async()=>{
 if (exporting) return;
 if (!c.captureStream || !window.MediaRecorder) {
  status.textContent='This WebView does not support video recording.';
  return;
 }
 if (!audio.src) {
  status.textContent='Choose music before exporting.';
  return;
 }

 try {
  const canvasStream=c.captureStream(30);
  const tracks=[...canvasStream.getVideoTracks()];

  const captureAudio=audio.captureStream || audio.mozCaptureStream;
  if (!captureAudio) {
   status.textContent='Audio capture is not supported by this WebView.';
   return;
  }

  audio.pause();
  audio.currentTime=0;
  const audioStream=captureAudio.call(audio);
  audioStream.getAudioTracks().forEach(t=>tracks.push(t));

  const combined=new MediaStream(tracks);
  let mime='video/webm;codecs=vp8,opus';
  if (!MediaRecorder.isTypeSupported(mime)) mime='video/webm';

  recorder=new MediaRecorder(combined,{
   mimeType:mime,
   videoBitsPerSecond:5000000,
   audioBitsPerSecond:192000
  });

  chunks=[];
  exporting=true;

  recorder.ondataavailable=e=>{
   if (e.data && e.data.size) chunks.push(e.data);
  };

  recorder.onerror=e=>{
   exporting=false;
   status.textContent='Recording error: '+(e.error?.message || 'unknown');
  };

  recorder.onstop=()=>{
   const blob=new Blob(chunks,{type:recorder.mimeType || 'video/webm'});
   const reader=new FileReader();

   reader.onload=()=>{
    try {
     if (window.AndroidBridge) {
      AndroidBridge.saveVideo(reader.result);
      status.textContent='Video with audio sent to Android for saving.';
     } else {
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;
      a.download='Hannah-Karaoke-Animation.webm';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      status.textContent='WebM video exported.';
     }
    } catch(err) {
     status.textContent='Save failed: '+err.message;
    }
    exporting=false;
   };

   reader.onerror=()=>{
    exporting=false;
    status.textContent='Could not prepare video file.';
   };
   reader.readAsDataURL(blob);
  };

  recorder.start(1000);
  await audio.play();
  status.textContent='Recording video with music and synchronized lyrics for 15 seconds…';

  setTimeout(()=>{
   if (recorder && recorder.state==='recording') recorder.stop();
   audio.pause();
  },15000);

 } catch(err) {
  exporting=false;
  status.textContent='Export failed: '+err.message;
 }
};

draw();
})();
