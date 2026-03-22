#!/usr/bin/env node
import { createCanvas } from 'canvas';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'public', 'assets');
mkdirSync(OUT, { recursive: true });

function save(canvas, name) {
  const buf = canvas.toBuffer('image/png');
  writeFileSync(join(OUT, name), buf);
  console.log(`  saved ${name}`);
}

function rgb(r,g,b){ return `rgb(${r},${g},${b})`; }
function rgba(r,g,b,a){ return `rgba(${r},${g},${b},${a})`; }

function dither2(ctx, x, y, w, h, c1, c2) {
  for (let py = y; py < y+h; py++) {
    for (let px = x; px < x+w; px++) {
      ctx.fillStyle = ((px+py)%2===0) ? c1 : c2;
      ctx.fillRect(px, py, 1, 1);
    }
  }
}

function brickWall(ctx, x, y, w, h, mortar, brick1, brick2) {
  const BW=16, BH=8;
  for (let row=0; row*BH < h; row++) {
    const offset = (row%2===0)?0:BW/2;
    for (let col=-1; col*BW < w+BW; col++) {
      const bx = x + col*BW + offset;
      const by = y + row*BH;
      const shade = ((row+col)%3===0) ? brick2 : brick1;
      ctx.fillStyle = shade;
      ctx.fillRect(bx+1, by+1, BW-2, BH-2);
      ctx.fillStyle = mortar;
      ctx.fillRect(bx, by, BW, 1);
      ctx.fillRect(bx, by, 1, BH);
    }
  }
}

function vGrad(ctx, x, y, w, h, c1, c2) {
  const g = ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,c1); g.addColorStop(1,c2);
  ctx.fillStyle=g; ctx.fillRect(x,y,w,h);
}

// ─── BG 1: City Gate ─────────────────────────────────────────────────────────
console.log('Generating backgrounds...');
{
  const W=640,H=400;
  const cv=createCanvas(W,H), ctx=cv.getContext('2d');

  vGrad(ctx,0,0,W,H*0.55, '#7ec8e3','#d4a843');

  ctx.fillStyle='rgba(255,255,255,0.7)';
  for(const [cx,cy,rw,rh] of [[100,60,60,18],[180,45,90,20],[320,55,70,16],[490,50,80,22],[580,70,50,14]]){
    ctx.beginPath(); ctx.ellipse(cx,cy,rw,rh,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx-20,cy+5,rw*0.7,rh*0.8,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+25,cy+3,rw*0.6,rh*0.7,0,0,Math.PI*2); ctx.fill();
  }

  vGrad(ctx,0,H*0.55,W,H*0.45,'#d4a843','#8b6914');
  for(let i=0;i<400;i++){
    const sx=Math.random()*W, sy=H*0.55+Math.random()*H*0.45;
    ctx.fillStyle=rgba(180,130,40,0.3);
    ctx.fillRect(sx,sy,2,1);
  }

  const wallY=100, wallH=220, wallColor='#c8922a', wallShade='#a07020';
  brickWall(ctx,0,wallY,200,wallH,'#8b6914',wallColor,wallShade);
  brickWall(ctx,440,wallY,200,wallH,'#8b6914',wallColor,wallShade);

  ctx.fillStyle=wallColor;
  for(let i=0;i<13;i++){
    const cx2=i*16;
    if(i%2===0){ ctx.fillRect(cx2,wallY-20,14,22); }
  }
  for(let i=0;i<13;i++){
    const cx2=440+i*16;
    if(i%2===0){ ctx.fillRect(cx2,wallY-20,14,22); }
  }

  const gateX=200,gateW=240,gateH=260,archBaseY=H*0.55;
  ctx.fillStyle='#b8821e';
  ctx.fillRect(gateX-20,wallY-10,gateW+40,gateH+10);
  ctx.fillStyle='#2a1a08';
  const archW=gateW-20, archX=gateX+10;
  ctx.beginPath();
  ctx.moveTo(archX, archBaseY);
  ctx.lineTo(archX, wallY+80);
  ctx.quadraticCurveTo(archX, wallY+20, archX+archW/2, wallY+20);
  ctx.quadraticCurveTo(archX+archW, wallY+20, archX+archW, wallY+80);
  ctx.lineTo(archX+archW, archBaseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle='#3d2008';
  const dw=archW-10, dh=160;
  ctx.fillRect(archX+5, archBaseY-dh, dw, dh);
  ctx.strokeStyle='#2a1505'; ctx.lineWidth=2;
  for(let i=0;i<6;i++){
    ctx.beginPath();
    ctx.moveTo(archX+5, archBaseY-dh+i*28);
    ctx.lineTo(archX+5+dw, archBaseY-dh+i*28);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(archX+5+dw/2, archBaseY-dh);
  ctx.lineTo(archX+5+dw/2, archBaseY);
  ctx.stroke();
  ctx.fillStyle='#a07818';
  for(let r=0;r<5;r++) for(let c=0;c<3;c++){
    ctx.beginPath();
    ctx.arc(archX+20+c*50, archBaseY-dh+20+r*28, 3, 0, Math.PI*2);
    ctx.fill();
  }

  ctx.fillStyle='#d4a030';
  for(let i=0;i<5;i++){
    const mx=archX+i*(archW/5);
    ctx.fillRect(mx,wallY+18,archW/5-2,8);
    ctx.fillRect(mx+4,wallY+10,archW/5-10,10);
  }

  function palm(ctx, px, groundY) {
    ctx.fillStyle='#7a5010';
    for(let i=0;i<40;i++){
      ctx.fillRect(px-3+Math.sin(i*0.3)*2, groundY-i*4, 7, 5);
    }
    ctx.fillStyle='#2d6e2d';
    const ty=groundY-160;
    for(let a=0;a<8;a++){
      const angle=a*(Math.PI*2/8);
      for(let seg=0;seg<12;seg++){
        const fx=px+Math.cos(angle)*seg*6;
        const fy=ty+Math.sin(angle)*seg*4 + seg*seg*0.15;
        ctx.fillRect(fx,fy,5,3);
      }
    }
    ctx.fillStyle='#c46a00';
    for(let d=0;d<5;d++) ctx.fillRect(px-6+d*3,ty+5,4,4);
  }
  palm(ctx,100,H*0.55|0);
  palm(ctx,540,H*0.55|0);
  palm(ctx,160,H*0.55|0);

  ctx.fillStyle='rgba(0,0,0,0.25)';
  ctx.fillRect(gateX, H*0.55-10, gateW, 20);

  ctx.strokeStyle='rgba(180,130,30,0.4)'; ctx.lineWidth=1;
  for(let r=0;r<8;r++){
    ctx.beginPath();
    ctx.moveTo(0, H*0.65+r*20);
    for(let sx=0;sx<W;sx+=40){
      ctx.quadraticCurveTo(sx+20, H*0.65+r*20-4, sx+40, H*0.65+r*20);
    }
    ctx.stroke();
  }

  // Guard towers
  function tower(ctx, tx, ty, tw, th) {
    brickWall(ctx,tx,ty,tw,th,'#8b6914','#c09030','#a07820');
    ctx.fillStyle='#c09030'; ctx.fillRect(tx-5,ty,tw+10,15);
    for(let i=0;i<Math.floor((tw+10)/14);i++){
      if(i%2===0) ctx.fillRect(tx-5+i*14,ty-18,12,20);
    }
    ctx.fillStyle='#1a0e04'; ctx.fillRect(tx+tw/2-10,ty+20,20,28);
    ctx.fillStyle='rgba(255,180,50,0.6)'; ctx.fillRect(tx+tw/2-8,ty+22,16,14);
  }
  tower(ctx,50,wallY-80,90,300);
  tower(ctx,500,wallY-80,90,300);

  save(cv,'bg_citygate.png');
}

// ─── BG 2: Alley ─────────────────────────────────────────────────────────────
{
  const W=640,H=400;
  const cv=createCanvas(W,H), ctx=cv.getContext('2d');

  vGrad(ctx,0,0,W,40,'#3a5a8a','#6a8aaa');
  brickWall(ctx,0,0,200,H,'#7a6010','#c09030','#a07020');
  vGrad(ctx,0,0,200,H,'rgba(0,0,0,0.4)','rgba(0,0,0,0.1)');
  brickWall(ctx,440,0,200,H,'#7a6010','#c8a040','#b08030');
  vGrad(ctx,440,0,200,H,'rgba(0,0,0,0.15)','rgba(0,0,0,0.35)');

  ctx.fillStyle='#8a7858'; ctx.fillRect(200,0,240,H);
  ctx.strokeStyle='#6a5838'; ctx.lineWidth=1;
  const vpX=320, vpY=60;
  for(let i=0;i<=12;i++){
    const bx=200+i*(240/12);
    ctx.beginPath(); ctx.moveTo(bx,H); ctx.lineTo(vpX,vpY); ctx.stroke();
  }
  for(let d=0;d<20;d++){
    const t=d/20;
    const y=vpY+(H-vpY)*t;
    const wid=(240*t*0.9+240*0.1);
    ctx.beginPath(); ctx.moveTo(320-wid/2,y); ctx.lineTo(320+wid/2,y); ctx.stroke();
  }

  const endGrad=ctx.createRadialGradient(320,100,10,320,100,120);
  endGrad.addColorStop(0,'rgba(255,200,100,0.8)');
  endGrad.addColorStop(1,'rgba(255,150,50,0)');
  ctx.fillStyle=endGrad; ctx.fillRect(200,40,240,200);

  function door(ctx, dx, dy, dw, dh) {
    ctx.fillStyle='#1a0e04'; ctx.fillRect(dx,dy,dw,dh);
    ctx.beginPath(); ctx.arc(dx+dw/2, dy, dw/2, Math.PI, 0); ctx.fill();
    ctx.strokeStyle='#c09030'; ctx.lineWidth=3; ctx.strokeRect(dx,dy,dw,dh);
    ctx.fillStyle='#3d2008'; ctx.fillRect(dx+3,dy+dh*0.3,dw-6,dh*0.65);
    ctx.strokeStyle='#5a3010'; ctx.lineWidth=1;
    ctx.strokeRect(dx+6,dy+dh*0.35,dw/2-8,dh*0.25);
    ctx.strokeRect(dx+dw/2+2,dy+dh*0.35,dw/2-8,dh*0.25);
    ctx.strokeRect(dx+6,dy+dh*0.65,dw/2-8,dh*0.25);
    ctx.strokeRect(dx+dw/2+2,dy+dh*0.65,dw/2-8,dh*0.25);
    const lg=ctx.createRadialGradient(dx+dw/2,dy+dh*0.3,2,dx+dw/2,dy+dh/2,dw);
    lg.addColorStop(0,'rgba(255,200,100,0.4)'); lg.addColorStop(1,'rgba(255,150,50,0)');
    ctx.fillStyle=lg; ctx.fillRect(dx,dy,dw,dh);
  }
  door(ctx,30,180,80,140);
  door(ctx,130,220,60,110);

  function latticeWindow(ctx, wx, wy, ww, wh) {
    ctx.fillStyle='#1a0e04'; ctx.fillRect(wx,wy,ww,wh);
    ctx.fillStyle='rgba(255,200,80,0.6)'; ctx.fillRect(wx+1,wy+1,ww-2,wh-2);
    ctx.strokeStyle='#5a3010'; ctx.lineWidth=1;
    for(let r=0;r<4;r++){ ctx.beginPath(); ctx.moveTo(wx,wy+r*wh/4); ctx.lineTo(wx+ww,wy+r*wh/4); ctx.stroke(); }
    for(let c=0;c<4;c++){ ctx.beginPath(); ctx.moveTo(wx+c*ww/4,wy); ctx.lineTo(wx+c*ww/4,wy+wh); ctx.stroke(); }
    ctx.strokeStyle='#c09030'; ctx.lineWidth=2; ctx.strokeRect(wx,wy,ww,wh);
  }
  latticeWindow(ctx,20,80,70,50);
  latticeWindow(ctx,100,120,55,40);
  latticeWindow(ctx,450,100,70,50);
  latticeWindow(ctx,520,150,55,40);

  ctx.strokeStyle='rgba(180,160,120,0.8)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(40,30); ctx.quadraticCurveTo(320,50,580,25); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(60,60); ctx.quadraticCurveTo(320,80,560,55); ctx.stroke();

  const clothColors=['#cc4444','#4488cc','#44aa44','#eecc44','#cc44aa'];
  const clothX=[80,140,220,310,380,450,520];
  for(let i=0;i<7;i++){
    const cl=clothColors[i%5];
    const cy2=30+Math.sin(i)*5;
    ctx.fillStyle=cl; ctx.fillRect(clothX[i]-8,cy2+5,16,22);
    ctx.fillStyle='rgba(0,0,0,0.2)';
    ctx.fillRect(clothX[i]-4,cy2+5,3,22); ctx.fillRect(clothX[i]+2,cy2+5,3,22);
    ctx.fillStyle='#c09030';
    ctx.fillRect(clothX[i]-9,cy2+3,5,5); ctx.fillRect(clothX[i]+5,cy2+3,5,5);
  }

  ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.fillRect(200,H-60,240,60);
  ctx.fillStyle='#b07030'; ctx.fillRect(210,H-45,18,28);
  ctx.fillStyle='#c08040'; ctx.fillRect(212,H-48,14,5);
  ctx.fillStyle='#b07030'; ctx.fillRect(420,H-35,14,22);

  save(cv,'bg_alley.png');
}

// ─── BG 3: Plaza ─────────────────────────────────────────────────────────────
{
  const W=640,H=400;
  const cv=createCanvas(W,H), ctx=cv.getContext('2d');

  vGrad(ctx,0,0,W,H*0.35,'#5ba3c9','#a8d4e8');

  const domeX=320, domeY=90;
  ctx.fillStyle='#d4a830';
  ctx.beginPath(); ctx.arc(domeX,domeY,55,Math.PI,0); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,255,200,0.3)';
  ctx.beginPath(); ctx.arc(domeX-15,domeY-20,25,Math.PI,0); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#c09020'; ctx.fillRect(domeX-2,domeY-75,4,30);
  ctx.beginPath(); ctx.moveTo(domeX-6,domeY-75); ctx.lineTo(domeX,domeY-90); ctx.lineTo(domeX+6,domeY-75); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#e8d060';
  ctx.beginPath(); ctx.arc(domeX,domeY-93,5,0,Math.PI*2); ctx.fill();

  ctx.fillStyle='#c8922a'; ctx.fillRect(230,domeY,180,100);
  brickWall(ctx,230,domeY,180,100,'#8b6914','#c8922a','#b07820');
  for(let w=0;w<4;w++){
    const wx=245+w*42;
    ctx.fillStyle='#1a0e04'; ctx.fillRect(wx,domeY+20,18,30);
    ctx.fillStyle='rgba(255,200,80,0.4)'; ctx.fillRect(wx+1,domeY+21,16,28);
    ctx.strokeStyle='#e8b840'; ctx.lineWidth=1; ctx.strokeRect(wx,domeY+20,18,30);
    ctx.fillStyle='#c8922a'; ctx.beginPath(); ctx.arc(wx+9,domeY+20,9,Math.PI,0); ctx.fill();
    ctx.fillStyle='#1a0e04'; ctx.beginPath(); ctx.arc(wx+9,domeY+20,7,Math.PI,0); ctx.fill();
  }
  for(const mx of [215,425]){
    ctx.fillStyle='#c09030'; ctx.fillRect(mx,domeY-40,22,140);
    brickWall(ctx,mx,domeY-40,22,140,'#8b6914','#c09030','#a07820');
    ctx.fillStyle='#d4a840'; ctx.fillRect(mx-3,domeY-42,28,8);
    ctx.beginPath(); ctx.arc(mx+11,domeY-50,11,Math.PI,0); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#c09020'; ctx.fillRect(mx+9,domeY-65,4,18);
  }

  ctx.fillStyle='#c4a870'; ctx.fillRect(0,H*0.55,W,H*0.45);
  ctx.strokeStyle='#a08850'; ctx.lineWidth=1;
  for(let tx=0;tx<W;tx+=32){ ctx.beginPath(); ctx.moveTo(tx,H*0.55); ctx.lineTo(tx,H); ctx.stroke(); }
  for(let ty=H*0.55;ty<H;ty+=20){ ctx.beginPath(); ctx.moveTo(0,ty); ctx.lineTo(W,ty); ctx.stroke(); }
  ctx.fillStyle='#b09060';
  for(let dx=16;dx<W;dx+=64){
    for(let dy=H*0.55+10;dy<H;dy+=40){
      ctx.save(); ctx.translate(dx,dy); ctx.rotate(Math.PI/4);
      ctx.fillRect(-8,-8,16,16); ctx.restore();
    }
  }

  const fX=320, fY=H*0.65;
  ctx.fillStyle='#8a7050'; ctx.beginPath(); ctx.ellipse(fX,fY+30,80,20,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#3080b0'; ctx.beginPath(); ctx.ellipse(fX,fY+28,72,17,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(100,200,255,0.4)';
  for(let s=0;s<8;s++) ctx.fillRect(fX-60+s*16, fY+24, 8, 4);
  ctx.fillStyle='#c0a060'; ctx.fillRect(fX-8,fY-30,16,60);
  ctx.fillStyle='#a08050'; ctx.beginPath(); ctx.ellipse(fX,fY-28,30,8,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#4090c0'; ctx.beginPath(); ctx.ellipse(fX,fY-30,24,6,0,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='rgba(100,180,255,0.7)'; ctx.lineWidth=2;
  for(let a=0;a<6;a++){
    const ang=a*Math.PI/3;
    ctx.beginPath();
    ctx.moveTo(fX,fY-28);
    ctx.quadraticCurveTo(fX+Math.cos(ang)*35,fY-60, fX+Math.cos(ang)*55,fY+20);
    ctx.stroke();
  }

  ctx.fillStyle='#cc3322';
  ctx.beginPath();
  ctx.moveTo(0,H*0.4); ctx.lineTo(180,H*0.55); ctx.lineTo(180,H*0.6); ctx.lineTo(0,H*0.5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#ff5544';
  for(let s=0;s<9;s++){
    if(s%2===0){
      const x1=s*20, x2=(s+1)*20;
      ctx.beginPath();
      ctx.moveTo(x1,H*0.4+x1/180*(H*0.15));
      ctx.lineTo(x2,H*0.4+x2/180*(H*0.15));
      ctx.lineTo(x2,H*0.5+x2/180*(H*0.1));
      ctx.lineTo(x1,H*0.5+x1/180*(H*0.1));
      ctx.closePath(); ctx.fill();
    }
  }
  for(let f=0;f<18;f++) ctx.fillRect(f*10,H*0.6-4,6,10);

  ctx.fillStyle='#226622';
  ctx.beginPath();
  ctx.moveTo(W,H*0.4); ctx.lineTo(460,H*0.55); ctx.lineTo(460,H*0.6); ctx.lineTo(W,H*0.5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#44aa44';
  for(let s=0;s<9;s++){
    if(s%2===0){
      const x1=460+s*20, x2=460+(s+1)*20;
      ctx.beginPath();
      ctx.moveTo(x1,H*0.55-(x1-460)/180*(H*0.15));
      ctx.lineTo(x2,H*0.55-(x2-460)/180*(H*0.15));
      ctx.lineTo(x2,H*0.6-(x2-460)/180*(H*0.1));
      ctx.lineTo(x1,H*0.6-(x1-460)/180*(H*0.1));
      ctx.closePath(); ctx.fill();
    }
  }

  ctx.fillStyle='#6633aa';
  ctx.beginPath();
  ctx.moveTo(30,H*0.55); ctx.lineTo(30,H-20); ctx.lineTo(150,H-20); ctx.lineTo(150,H*0.55+30);
  ctx.lineTo(90,H*0.45); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#8844cc';
  for(let s=0;s<5;s++) ctx.fillRect(30+s*24,H*0.55,20,H*0.45-20);
  ctx.fillStyle='rgba(50,0,80,0.8)'; ctx.fillRect(70,H-80,40,60);
  ctx.fillStyle='#ffdd00'; ctx.font='20px serif'; ctx.fillText('★',80,H*0.52);

  ctx.fillStyle='rgba(50,30,10,0.6)';
  for(const [px,py] of [[260,H*0.7],[380,H*0.72],[240,H*0.78],[400,H*0.75]]){
    ctx.fillRect(px-4,py-24,8,24);
    ctx.beginPath(); ctx.arc(px,py-28,6,0,Math.PI*2); ctx.fill();
  }

  save(cv,'bg_plaza.png');
}

// ─── BG 4: Bazaar ────────────────────────────────────────────────────────────
{
  const W=640,H=400;
  const cv=createCanvas(W,H), ctx=cv.getContext('2d');

  ctx.fillStyle='#1a0e04'; ctx.fillRect(0,0,W,H);

  const canopyColors=['#8b1a1a','#6b1a8b','#c04020','#701888','#c83030','#8822a0'];
  for(let i=0;i<12;i++){
    const cx1=i*(W/11);
    ctx.fillStyle=canopyColors[i%6];
    ctx.beginPath();
    ctx.moveTo(cx1,0); ctx.lineTo(cx1+W/11,0);
    ctx.lineTo(cx1+W/11+20,80);
    ctx.quadraticCurveTo(cx1+W/22+10,100,cx1-10,80);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(0,0,0,0.3)';
    ctx.fillRect(cx1+W/22,0,4,90);
  }
  for(let f=0;f<W/12;f++){
    ctx.fillStyle=canopyColors[f%6];
    ctx.fillRect(f*12,88,8,20+Math.sin(f)*6);
  }

  brickWall(ctx,0,100,W,300,'#3a2808','#5a3810','#4a2808');
  ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fillRect(0,100,W,300);

  function lantern(ctx, lx, ly) {
    const glow=ctx.createRadialGradient(lx,ly+20,5,lx,ly+20,80);
    glow.addColorStop(0,'rgba(255,200,80,0.5)'); glow.addColorStop(1,'rgba(255,150,30,0)');
    ctx.fillStyle=glow; ctx.fillRect(lx-80,ly-20,160,160);
    ctx.strokeStyle='#c09030'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(lx,ly-30); ctx.lineTo(lx,ly); ctx.stroke();
    ctx.fillStyle='#c09030';
    ctx.beginPath(); ctx.ellipse(lx,ly+12,10,15,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(255,220,100,0.8)';
    for(let p=0;p<6;p++){
      const pa=p*Math.PI/3;
      ctx.fillRect(lx+Math.cos(pa)*5-2,ly+5,4,14);
    }
    ctx.fillStyle='#c09030'; ctx.fillRect(lx-2,ly,4,4); ctx.fillRect(lx-2,ly+24,4,4);
  }
  for(const [lx,ly] of [[100,90],[220,95],[360,88],[490,92],[580,96]]){
    lantern(ctx,lx,ly);
  }

  ctx.fillStyle='#5a3810'; ctx.fillRect(20,200,160,140);
  ctx.fillStyle='#4a2808'; ctx.fillRect(20,200,160,15);
  ctx.fillStyle='#c09030'; ctx.fillRect(22,200,156,3);
  for(let p=0;p<5;p++){
    const px2=40+p*28, py=185;
    ctx.fillStyle=['#c07030','#9a5020','#d4903a','#b06020','#c8803a'][p];
    ctx.beginPath();
    ctx.moveTo(px2,py); ctx.bezierCurveTo(px2-10,py-8,px2-14,py-20,px2-8,py-28);
    ctx.lineTo(px2+8,py-28); ctx.bezierCurveTo(px2+14,py-20,px2+10,py-8,px2,py);
    ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.2)'; ctx.fillRect(px2-8,py-30,16,4);
    ctx.strokeStyle='#7a4010'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(px2-12,py-15); ctx.lineTo(px2+12,py-15); ctx.stroke();
  }

  ctx.fillStyle='#5a3810'; ctx.fillRect(460,180,160,160);
  ctx.fillStyle='#4a2808'; ctx.fillRect(460,180,160,12);
  const carpetColors=['#8b1a1a','#1a4a8b','#1a8b3a'];
  for(let c=0;c<3;c++){
    const cy2=110+c*35, cx2=470+c*15;
    ctx.fillStyle=carpetColors[c]; ctx.fillRect(cx2,cy2,100,30);
    ctx.strokeStyle='#d4a030'; ctx.lineWidth=2; ctx.strokeRect(cx2,cy2,100,30);
    ctx.fillStyle='rgba(255,220,50,0.6)';
    for(let px=cx2+8;px<cx2+95;px+=12) ctx.fillRect(px,cy2+4,6,4);
    for(let px=cx2+8;px<cx2+95;px+=12) ctx.fillRect(px,cy2+20,6,4);
    ctx.fillRect(cx2+45,cy2+10,10,10);
  }

  ctx.fillStyle='#5a3810'; ctx.fillRect(200,220,240,120);
  ctx.fillStyle='#4a2808'; ctx.fillRect(200,220,240,12);
  const spiceColors=['#e8a020','#c84010','#d4c010','#8b4010','#c07830','#10a030'];
  for(let s=0;s<6;s++){
    const sx=220+s*36, sy=222;
    ctx.fillStyle=spiceColors[s];
    ctx.beginPath(); ctx.ellipse(sx+10,sy+20,16,12,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(sx+12,sy+22,14,9,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#c09030';
    ctx.beginPath(); ctx.arc(sx+10,sy+28,14,0,Math.PI); ctx.fill();
    ctx.strokeStyle='#a07820'; ctx.lineWidth=1; ctx.stroke();
  }

  for(let h=0;h<8;h++){
    const hx=60+h*74, hy=108;
    ctx.fillStyle='#6a4010'; ctx.fillRect(hx-2,hy,4,20);
    ctx.fillStyle=['#8b1a00','#006622','#884400'][h%3];
    ctx.beginPath(); ctx.ellipse(hx,hy+28,8,12,0,0,Math.PI*2); ctx.fill();
  }

  ctx.fillStyle='rgba(0,0,0,0.4)'; ctx.fillRect(0,340,W,60);
  vGrad(ctx,0,H*0.85,W,H*0.15,'rgba(0,0,0,0)','rgba(0,0,0,0.5)');

  save(cv,'bg_bazaar.png');
}

// ─── BG 5: Inn ───────────────────────────────────────────────────────────────
{
  const W=640,H=400;
  const cv=createCanvas(W,H), ctx=cv.getContext('2d');

  ctx.fillStyle='#2a1a08'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#6a4a28'; ctx.fillRect(0,0,W,H*0.6);
  for(let p=0;p<W/24;p++){
    ctx.fillStyle=p%2===0?'#5a3818':'#4a2808';
    ctx.fillRect(p*24,0,22,H*0.6);
    ctx.fillStyle='rgba(255,200,100,0.05)'; ctx.fillRect(p*24+2,0,4,H*0.6);
  }

  for(let p=0;p<H/18;p++){
    ctx.fillStyle=p%2===0?'#3a2210':'#2a1a08';
    ctx.fillRect(0,H*0.6+p*18,W,17);
    ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.fillRect(0,H*0.6+p*18,W,1);
    ctx.strokeStyle='rgba(80,40,10,0.2)'; ctx.lineWidth=1;
    for(let g=0;g<6;g++){
      ctx.beginPath();
      ctx.moveTo(g*120,H*0.6+p*18+5);
      ctx.quadraticCurveTo(g*120+60,H*0.6+p*18+8,g*120+120,H*0.6+p*18+5);
      ctx.stroke();
    }
  }

  ctx.fillStyle='#3d2208'; ctx.fillRect(350,120,260,220);
  ctx.fillStyle='#5a3318'; ctx.fillRect(350,120,260,20);
  ctx.fillStyle='#c09030'; ctx.fillRect(350,120,260,3);
  const btColors=['#2244aa','#aa2222','#22aa44','#aaaa22','#442288'];
  for(let b=0;b<8;b++){
    const bx=365+b*28, by=80;
    ctx.fillStyle=btColors[b%5];
    ctx.fillRect(bx,by,12,38); ctx.fillRect(bx+3,by-10,6,12);
    ctx.fillStyle='rgba(255,255,255,0.2)'; ctx.fillRect(bx+2,by+4,3,20);
    ctx.fillStyle='#333'; ctx.fillRect(bx+3,by-12,6,4);
  }
  ctx.fillStyle='#4a2808'; ctx.fillRect(350,75,260,8);

  ctx.fillStyle='#1a0e04'; ctx.fillRect(560,60,80,220);
  const doorG=ctx.createLinearGradient(560,60,640,60);
  doorG.addColorStop(0,'rgba(255,200,100,0)');
  doorG.addColorStop(1,'rgba(255,220,120,0.9)');
  ctx.fillStyle=doorG; ctx.fillRect(560,60,80,220);
  ctx.strokeStyle='#5a3818'; ctx.lineWidth=4; ctx.strokeRect(560,60,80,220);

  ctx.fillStyle='#5a9ac8'; ctx.fillRect(30,60,120,90);
  ctx.fillStyle='#7ab8d8'; ctx.fillRect(30,80,120,40);
  ctx.fillStyle='#8b1a10';
  ctx.fillRect(28,58,20,96); ctx.fillRect(128,58,20,96);
  ctx.strokeStyle='#5a3818'; ctx.lineWidth=3; ctx.strokeRect(30,60,120,90);
  ctx.beginPath(); ctx.moveTo(90,60); ctx.lineTo(90,150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30,105); ctx.lineTo(150,105); ctx.stroke();
  const sunG=ctx.createLinearGradient(30,60,30,280);
  sunG.addColorStop(0,'rgba(255,230,150,0.25)'); sunG.addColorStop(1,'rgba(255,200,80,0)');
  ctx.fillStyle=sunG; ctx.fillRect(0,60,200,240);

  function table(ctx, tx, ty) {
    ctx.fillStyle='rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(tx,ty+55,38,8,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#5a3318';
    ctx.beginPath(); ctx.ellipse(tx,ty,45,15,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#6a4020';
    ctx.beginPath(); ctx.ellipse(tx,ty,43,13,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(80,30,5,0.3)'; ctx.lineWidth=1;
    for(let g=0;g<5;g++) ctx.strokeRect(tx-40+g*16,ty-10,14,20);
    ctx.fillStyle='#3a2008'; ctx.fillRect(tx-6,ty+10,12,48);
    ctx.fillStyle='#c09030';
    ctx.beginPath(); ctx.arc(tx+10,ty-8,8,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#8b1a00';
    ctx.beginPath(); ctx.arc(tx+10,ty-8,6,0,Math.PI*2); ctx.fill();
  }
  table(ctx,150,300); table(ctx,270,310);

  function candle(ctx, cx, cy) {
    const cg=ctx.createRadialGradient(cx,cy,2,cx,cy,50);
    cg.addColorStop(0,'rgba(255,220,80,0.6)'); cg.addColorStop(1,'rgba(255,150,30,0)');
    ctx.fillStyle=cg; ctx.fillRect(cx-50,cy-50,100,100);
    ctx.fillStyle='#e8e0c0'; ctx.fillRect(cx-3,cy,6,20);
    ctx.fillStyle='#ffcc00';
    ctx.beginPath(); ctx.moveTo(cx,cy-12); ctx.lineTo(cx-3,cy); ctx.lineTo(cx+3,cy); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#ff8800';
    ctx.beginPath(); ctx.moveTo(cx,cy-8); ctx.lineTo(cx-2,cy); ctx.lineTo(cx+2,cy); ctx.closePath(); ctx.fill();
  }
  candle(ctx,150,286); candle(ctx,270,296); candle(ctx,400,108);

  ctx.fillStyle='rgba(20,10,0,0.7)';
  ctx.fillRect(220,250,16,40);
  ctx.beginPath(); ctx.arc(228,244,12,0,Math.PI*2); ctx.fill();
  ctx.fillRect(204,260,42,8);

  ctx.fillStyle='#2a1a08';
  for(let b=0;b<4;b++){
    ctx.fillRect(0,b*30,W,12);
    ctx.fillStyle='#1a0e04'; ctx.fillRect(0,b*30,W,2);
    ctx.fillStyle='#3a2810'; ctx.fillRect(0,b*30+10,W,2);
    ctx.fillStyle='#2a1a08';
  }

  save(cv,'bg_inn.png');
}

// ─── BG 6: Desert ────────────────────────────────────────────────────────────
{
  const W=640,H=400;
  const cv=createCanvas(W,H), ctx=cv.getContext('2d');

  vGrad(ctx,0,0,W,H*0.5,'#1a6aaa','#d4a843');

  const sunX=500,sunY=70;
  for(const [r,a] of [[90,0.15],[70,0.25],[50,0.4],[35,0.7]]){
    ctx.fillStyle=rgba(255,230,100,a);
    ctx.beginPath(); ctx.arc(sunX,sunY,r,0,Math.PI*2); ctx.fill();
  }
  ctx.fillStyle='#ffffc0'; ctx.beginPath(); ctx.arc(sunX,sunY,28,0,Math.PI*2); ctx.fill();

  ctx.fillStyle='#8b6030';
  ctx.beginPath();
  ctx.moveTo(0,H*0.45);
  ctx.lineTo(80,H*0.28); ctx.lineTo(150,H*0.38);
  ctx.lineTo(220,H*0.22); ctx.lineTo(310,H*0.35);
  ctx.lineTo(380,H*0.20); ctx.lineTo(450,H*0.32);
  ctx.lineTo(520,H*0.25); ctx.lineTo(600,H*0.38);
  ctx.lineTo(W,H*0.40);
  ctx.lineTo(W,H*0.5); ctx.lineTo(0,H*0.5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#6a4820';
  ctx.beginPath();
  ctx.moveTo(0,H*0.45); ctx.lineTo(80,H*0.32); ctx.lineTo(150,H*0.45);
  ctx.lineTo(220,H*0.30); ctx.lineTo(310,H*0.40); ctx.lineTo(380,H*0.28);
  ctx.lineTo(450,H*0.38); ctx.lineTo(520,H*0.32); ctx.lineTo(W,H*0.44);
  ctx.lineTo(W,H*0.5); ctx.lineTo(0,H*0.5);
  ctx.closePath(); ctx.fill();

  for(let hx=0;hx<W;hx+=2){
    for(let hy=H*0.48;hy<H*0.55;hy+=2){
      ctx.fillStyle=rgba(255,200,80,0.15);
      ctx.fillRect(hx,hy+Math.sin(hx*0.1)*2,2,2);
    }
  }

  ctx.fillStyle='#c8922a';
  ctx.beginPath();
  ctx.moveTo(0,H*0.55);
  ctx.bezierCurveTo(160,H*0.42,320,H*0.48,480,H*0.44);
  ctx.bezierCurveTo(560,H*0.42,620,H*0.5,W,H*0.55);
  ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#a07020';
  ctx.beginPath();
  ctx.moveTo(0,H*0.62); ctx.bezierCurveTo(200,H*0.52,350,H*0.6,500,H*0.55);
  ctx.bezierCurveTo(560,H*0.52,610,H*0.6,W,H*0.62);
  ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#e8c060';
  ctx.beginPath();
  ctx.moveTo(0,H*0.58); ctx.bezierCurveTo(100,H*0.5,200,H*0.56,320,H*0.52);
  ctx.bezierCurveTo(440,H*0.48,550,H*0.54,W,H*0.58);
  ctx.lineTo(W,H*0.62); ctx.lineTo(0,H*0.62); ctx.closePath(); ctx.fill();

  ctx.strokeStyle='rgba(180,130,20,0.4)'; ctx.lineWidth=1;
  for(let r=0;r<20;r++){
    const ry=H*0.6+r*18;
    ctx.beginPath(); ctx.moveTo(0,ry);
    for(let sx=0;sx<W;sx+=30){
      ctx.quadraticCurveTo(sx+15,ry-3+Math.sin(sx*0.05+r)*3,sx+30,ry);
    }
    ctx.stroke();
  }

  const cactX=150,cactY=H*0.6;
  ctx.fillStyle='#2d6e2d';
  ctx.fillRect(cactX-6,cactY-90,12,90);
  ctx.fillRect(cactX-26,cactY-60,8,25);
  ctx.fillRect(cactX-26,cactY-70,20,8);
  ctx.fillRect(cactX+18,cactY-50,8,20);
  ctx.fillRect(cactX+6,cactY-60,20,8);
  ctx.fillStyle='#f0e080';
  for(let s=0;s<8;s++) ctx.fillRect(cactX-7+s%2*14,cactY-85+s*10,2,4);

  for(const [rx,ry,rs] of [[300,H*0.68,15],[310,H*0.7,8],[80,H*0.72,20],[85,H*0.74,10],[500,H*0.65,18],[510,H*0.68,9]]){
    ctx.fillStyle='#8a6a40';
    ctx.beginPath(); ctx.ellipse(rx,ry,rs,rs*0.5,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#6a5030';
    ctx.beginPath(); ctx.ellipse(rx+2,ry+rs*0.2,rs*0.8,rs*0.35,0,0,Math.PI); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.15)';
    ctx.beginPath(); ctx.ellipse(rx-rs*0.3,ry-rs*0.2,rs*0.3,rs*0.15,0,0,Math.PI*2); ctx.fill();
  }

  ctx.fillStyle='rgba(100,70,20,0.4)';
  for(let fp=0;fp<12;fp++){
    const fpx=200+fp*22, fpy=H*0.73+Math.sin(fp)*5;
    ctx.beginPath(); ctx.ellipse(fpx+(fp%2)*6,fpy,4,7,fp%2===0?0.3:-0.3,0,Math.PI*2); ctx.fill();
  }

  save(cv,'bg_desert.png');
}

// ─── Character sprites ────────────────────────────────────────────────────────
console.log('Generating character sprites...');

function pixelRect(ctx,x,y,w,h,color){ ctx.fillStyle=color; ctx.fillRect(x,y,w,h); }

// Player (32x48)
{
  const cv=createCanvas(32,48), ctx=cv.getContext('2d');
  pixelRect(ctx,6,40,8,8,'#5a3010'); pixelRect(ctx,18,40,8,8,'#5a3010');
  pixelRect(ctx,6,44,8,4,'#3a2008'); pixelRect(ctx,18,44,8,4,'#3a2008');
  pixelRect(ctx,7,32,8,12,'#4a6090'); pixelRect(ctx,17,32,8,12,'#4a6090');
  pixelRect(ctx,6,30,20,3,'#5a3010');
  pixelRect(ctx,14,29,4,5,'#c09030');
  pixelRect(ctx,6,16,20,16,'#7a4820');
  pixelRect(ctx,8,18,4,4,'#9a6030'); pixelRect(ctx,20,18,4,4,'#9a6030');
  pixelRect(ctx,10,24,12,6,'#6a3810');
  pixelRect(ctx,3,14,5,22,'#cc2222'); pixelRect(ctx,24,14,5,22,'#cc2222');
  pixelRect(ctx,3,34,8,8,'#aa1818'); pixelRect(ctx,21,34,8,8,'#aa1818');
  pixelRect(ctx,4,16,3,20,'#881212'); pixelRect(ctx,25,16,3,20,'#881212');
  pixelRect(ctx,13,12,6,5,'#d4a070');
  pixelRect(ctx,9,4,14,10,'#d4a070');
  pixelRect(ctx,9,4,14,4,'#c09030');
  pixelRect(ctx,9,4,4,6,'#c09030'); pixelRect(ctx,19,4,4,6,'#c09030');
  pixelRect(ctx,9,3,14,2,'#a07020');
  pixelRect(ctx,11,8,2,2,'#303060'); pixelRect(ctx,19,8,2,2,'#303060');
  pixelRect(ctx,13,12,6,1,'#c07060');
  pixelRect(ctx,15,10,2,2,'#b88060');
  pixelRect(ctx,2,16,6,14,'#d4a070'); pixelRect(ctx,24,16,6,14,'#d4a070');
  pixelRect(ctx,2,30,5,4,'#d4a070'); pixelRect(ctx,25,30,5,4,'#d4a070');
  pixelRect(ctx,26,14,2,20,'#c0c0c0');
  pixelRect(ctx,24,18,6,2,'#c09030');
  pixelRect(ctx,26,12,2,7,'#5a3010');
  pixelRect(ctx,26,14,1,18,'#e0e0e0');
  save(cv,'player.png');
}

// Guard NPC (32x48)
{
  const cv=createCanvas(32,48), ctx=cv.getContext('2d');
  pixelRect(ctx,6,40,8,8,'#3a2808'); pixelRect(ctx,18,40,8,8,'#3a2808');
  pixelRect(ctx,6,30,8,12,'#3a3a4a'); pixelRect(ctx,18,30,8,12,'#3a3a4a');
  pixelRect(ctx,5,16,22,16,'#6a6a7a');
  ctx.fillStyle='#5a5a6a';
  for(let r=0;r<4;r++) for(let c=0;c<5;c++) ctx.fillRect(7+c*4,18+r*4,2,2);
  pixelRect(ctx,5,30,22,3,'#3a2808'); pixelRect(ctx,14,29,4,5,'#c09030');
  pixelRect(ctx,13,12,6,5,'#9a6a40');
  pixelRect(ctx,9,3,14,10,'#9a6a40');
  pixelRect(ctx,8,2,16,7,'#e8e0c0');
  pixelRect(ctx,7,4,18,4,'#f0e8d0');
  pixelRect(ctx,9,1,14,3,'#d8d0b0');
  pixelRect(ctx,8,5,16,2,'#c8c0a0');
  pixelRect(ctx,11,2,10,2,'#e8e0c0');
  pixelRect(ctx,11,7,3,2,'#1a1010'); pixelRect(ctx,18,7,3,2,'#1a1010');
  pixelRect(ctx,10,5,5,1,'#6a3a18'); pixelRect(ctx,17,5,5,1,'#6a3a18');
  pixelRect(ctx,13,11,6,1,'#7a4a28');
  pixelRect(ctx,15,9,2,2,'#8a5a30');
  pixelRect(ctx,2,16,5,14,'#9a6a40'); pixelRect(ctx,25,16,5,14,'#6a6a7a');
  pixelRect(ctx,0,18,7,16,'#8b5a10');
  pixelRect(ctx,1,19,5,14,'#c09030');
  pixelRect(ctx,3,20,2,12,'#8b5a10');
  pixelRect(ctx,1,25,5,2,'#8b5a10');
  ctx.fillStyle='#e8b840'; ctx.beginPath(); ctx.arc(3,26,2,0,Math.PI*2); ctx.fill();
  pixelRect(ctx,28,0,2,40,'#7a5010');
  pixelRect(ctx,27,0,4,6,'#c0c0c0');
  pixelRect(ctx,28,0,2,5,'#e0e0e0');
  save(cv,'npc_guard.png');
}

// Innkeeper NPC (32x48)
{
  const cv=createCanvas(32,48), ctx=cv.getContext('2d');
  pixelRect(ctx,5,42,8,6,'#3a2808'); pixelRect(ctx,19,42,8,6,'#3a2808');
  pixelRect(ctx,5,30,10,14,'#5a3818'); pixelRect(ctx,17,30,10,14,'#5a3818');
  pixelRect(ctx,4,16,24,16,'#e8e0c0');
  pixelRect(ctx,3,20,26,12,'#cc3322');
  pixelRect(ctx,5,18,22,2,'#dd4433');
  ctx.fillStyle='#c09030';
  for(let b=0;b<4;b++) ctx.fillRect(15,21+b*3,2,2);
  pixelRect(ctx,6,30,20,3,'#5a3010');
  pixelRect(ctx,12,12,8,5,'#d4a878');
  pixelRect(ctx,8,3,16,12,'#d4a878');
  pixelRect(ctx,7,5,18,8,'#d4a878');
  pixelRect(ctx,7,1,18,6,'#f0eee8');
  pixelRect(ctx,6,3,20,4,'#ffffff');
  pixelRect(ctx,8,0,16,3,'#e0ddd5');
  pixelRect(ctx,8,11,16,3,'#5a3010');
  pixelRect(ctx,9,13,14,2,'#4a2808');
  pixelRect(ctx,7,11,4,2,'#5a3010');
  pixelRect(ctx,21,11,4,2,'#5a3010');
  pixelRect(ctx,11,7,3,2,'#3a2818'); pixelRect(ctx,18,7,3,2,'#3a2818');
  pixelRect(ctx,10,5,5,1,'#5a3010'); pixelRect(ctx,17,5,5,1,'#5a3010');
  ctx.fillStyle='rgba(200,100,80,0.4)';
  ctx.fillRect(8,9,4,3); ctx.fillRect(20,9,4,3);
  pixelRect(ctx,0,16,6,16,'#d4a878'); pixelRect(ctx,26,16,6,16,'#d4a878');
  pixelRect(ctx,0,30,6,5,'#d4a878'); pixelRect(ctx,26,30,6,5,'#d4a878');
  pixelRect(ctx,8,22,16,20,'#e8e0c8');
  pixelRect(ctx,8,22,16,2,'#c8c0a8');
  save(cv,'npc_innkeeper.png');
}

// Merchant NPC (32x48)
{
  const cv=createCanvas(32,48), ctx=cv.getContext('2d');
  pixelRect(ctx,7,42,7,6,'#2a1808'); pixelRect(ctx,18,42,7,6,'#2a1808');
  pixelRect(ctx,8,30,7,14,'#2d5a2d'); pixelRect(ctx,17,30,7,14,'#2d5a2d');
  pixelRect(ctx,4,14,24,18,'#3a7a3a');
  pixelRect(ctx,3,20,26,12,'#2d6a2d');
  pixelRect(ctx,5,14,22,6,'#4a8a4a');
  ctx.fillStyle='#c09030';
  for(let t=0;t<3;t++){
    ctx.fillRect(4,14+t*3,2,2); ctx.fillRect(26,14+t*3,2,2);
  }
  ctx.fillRect(4,14,24,2);
  pixelRect(ctx,6,30,20,3,'#5a3010'); pixelRect(ctx,14,29,4,5,'#d4a830');
  pixelRect(ctx,13,11,6,4,'#c4906a');
  pixelRect(ctx,10,3,12,10,'#c4906a');
  pixelRect(ctx,10,0,12,5,'#aa2222');
  pixelRect(ctx,11,-1,10,2,'#cc3333');
  ctx.fillStyle='#c09030'; ctx.fillRect(16,0,1,5);
  pixelRect(ctx,12,7,2,2,'#2a1808'); pixelRect(ctx,18,7,2,2,'#2a1808');
  pixelRect(ctx,11,6,4,1,'#7a4020'); pixelRect(ctx,17,6,4,1,'#7a4020');
  pixelRect(ctx,13,11,6,1,'#a06040');
  pixelRect(ctx,13,11,2,1,'#c07050'); pixelRect(ctx,17,11,2,1,'#c07050');
  pixelRect(ctx,12,10,8,1,'#5a3010');
  pixelRect(ctx,15,8,2,3,'#b07858');
  pixelRect(ctx,1,14,7,14,'#c4906a');
  pixelRect(ctx,24,14,7,14,'#3a7a3a');
  pixelRect(ctx,0,26,6,5,'#c4906a'); pixelRect(ctx,26,26,6,5,'#c4906a');
  ctx.fillStyle='#d4a830';
  ctx.fillRect(11,13,10,2);
  ctx.fillRect(0,28,6,2); ctx.fillRect(26,28,6,2);
  save(cv,'npc_merchant.png');
}

// Seer NPC (32x48)
{
  const cv=createCanvas(32,48), ctx=cv.getContext('2d');
  pixelRect(ctx,5,14,22,34,'#2a1244');
  pixelRect(ctx,3,20,26,28,'#220e3a');
  ctx.fillStyle='#1a0a28';
  for(let f=0;f<5;f++) ctx.fillRect(5+f*5,24,2,24);
  pixelRect(ctx,4,6,24,10,'#4a1a88');
  pixelRect(ctx,2,8,28,8,'#3a1266');
  pixelRect(ctx,6,4,20,8,'#2a0e4a');
  pixelRect(ctx,11,6,10,10,'#6a4428');
  pixelRect(ctx,10,8,12,8,'#6a4428');
  ctx.fillStyle='#80ffcc';
  ctx.fillRect(12,9,3,2); ctx.fillRect(17,9,3,2);
  ctx.fillStyle='rgba(100,255,180,0.5)';
  ctx.fillRect(11,8,5,4); ctx.fillRect(16,8,5,4);
  pixelRect(ctx,12,30,8,8,'rgba(150,100,255,0.3)');
  ctx.fillStyle='rgba(180,140,255,0.6)';
  ctx.beginPath(); ctx.arc(16,34,5,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(220,200,255,0.8)';
  ctx.beginPath(); ctx.arc(14,32,2,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#4a1a88'; ctx.fillRect(14,38,4,6); ctx.fillRect(11,42,10,3);
  pixelRect(ctx,4,22,10,16,'#3a1266');
  pixelRect(ctx,18,22,10,16,'#3a1266');
  ctx.fillStyle='rgba(120,60,220,0.5)';
  ctx.font='6px serif';
  ctx.fillText('*',6,22); ctx.fillText('o',22,28); ctx.fillText('+',8,35);
  save(cv,'npc_seer.png');
}

// ─── Enemy sprites ────────────────────────────────────────────────────────────
console.log('Generating enemy sprites...');

// Scorpion (32x32)
{
  const cv=createCanvas(32,32), ctx=cv.getContext('2d');
  ctx.fillStyle='#8b5a18'; ctx.fillRect(10,12,12,10);
  ctx.fillStyle='#a07030'; ctx.fillRect(11,13,10,8);
  ctx.fillStyle='#7a4a10';
  ctx.fillRect(10,12,12,2); ctx.fillRect(10,18,12,2);
  ctx.fillStyle='#8b5a18'; ctx.fillRect(11,8,10,6);
  ctx.fillStyle='#a07030'; ctx.fillRect(12,9,8,4);
  ctx.fillStyle='#000'; ctx.fillRect(12,9,2,2); ctx.fillRect(18,9,2,2);
  ctx.fillStyle='#8b5a18';
  ctx.fillRect(0,8,10,4); ctx.fillRect(0,6,6,4); ctx.fillRect(0,12,6,3);
  ctx.fillStyle='#7a4a10'; ctx.fillRect(0,6,4,2); ctx.fillRect(0,12,4,2);
  ctx.fillStyle='#8b5a18';
  ctx.fillRect(22,8,10,4); ctx.fillRect(26,6,6,4); ctx.fillRect(26,12,6,3);
  ctx.fillStyle='#7a4a10'; ctx.fillRect(28,6,4,2); ctx.fillRect(28,12,4,2);
  ctx.fillStyle='#8b5a18';
  ctx.fillRect(14,20,4,4); ctx.fillRect(18,22,6,3);
  ctx.fillRect(22,20,4,4); ctx.fillRect(24,16,3,6);
  ctx.fillRect(24,14,4,4);
  ctx.fillStyle='#ff8800'; ctx.fillRect(25,12,3,4);
  ctx.fillStyle='#ffaa00'; ctx.fillRect(26,11,2,2);
  ctx.fillStyle='#7a4a10';
  for(let l=0;l<4;l++){
    ctx.fillRect(6+l,13+l*1,6,2); ctx.fillRect(4+l,15+l*1,4,2);
    ctx.fillRect(20,13+l,6,2); ctx.fillRect(22,15+l,4,2);
  }
  save(cv,'enemy_scorpion.png');
}

// Jackal (32x32)
{
  const cv=createCanvas(32,32), ctx=cv.getContext('2d');
  const tan='#c8a060', dark='#8a6030', lt='#e8c080';
  ctx.fillStyle=tan; ctx.fillRect(8,14,18,10);
  ctx.fillStyle=lt; ctx.fillRect(10,15,14,7);
  ctx.fillStyle=tan; ctx.fillRect(6,8,12,10);
  ctx.fillStyle=dark; ctx.fillRect(2,12,8,5);
  ctx.fillStyle=tan; ctx.fillRect(3,13,6,3);
  ctx.fillStyle='#1a0a00'; ctx.fillRect(2,12,4,3);
  ctx.fillStyle='#fff';
  ctx.fillRect(3,15,2,3); ctx.fillRect(6,15,2,3); ctx.fillRect(9,15,2,3);
  ctx.fillStyle='#ff4400'; ctx.fillRect(8,9,3,2); ctx.fillRect(14,9,3,2);
  ctx.fillStyle='#000'; ctx.fillRect(9,9,2,2); ctx.fillRect(15,9,2,2);
  ctx.fillStyle=dark;
  ctx.fillRect(10,4,4,6); ctx.fillRect(14,4,4,6);
  ctx.fillStyle=tan;
  ctx.fillRect(11,5,2,4); ctx.fillRect(15,5,2,4);
  ctx.fillStyle=dark;
  ctx.fillRect(8,22,4,8); ctx.fillRect(14,22,4,8);
  ctx.fillRect(20,22,4,8); ctx.fillRect(25,22,4,8);
  ctx.fillStyle=lt;
  ctx.fillRect(9,26,3,4); ctx.fillRect(15,26,3,4);
  ctx.fillRect(21,26,3,4); ctx.fillRect(26,26,3,4);
  ctx.fillStyle=tan;
  ctx.fillRect(24,12,5,4); ctx.fillRect(27,8,4,6); ctx.fillRect(29,6,3,4);
  ctx.fillStyle=dark; ctx.fillRect(29,6,2,2);
  save(cv,'enemy_jackal.png');
}

// Brigand (32x32)
{
  const cv=createCanvas(32,32), ctx=cv.getContext('2d');
  ctx.fillStyle='#1a1a1a'; ctx.fillRect(6,14,20,18);
  ctx.fillStyle='#2a2a2a'; ctx.fillRect(7,15,18,16);
  ctx.fillStyle='#0a0a0a';
  for(let f=0;f<4;f++) ctx.fillRect(8+f*5,16,2,16);
  ctx.fillStyle='#1a1a1a'; ctx.fillRect(2,14,6,14); ctx.fillRect(24,14,6,14);
  ctx.fillStyle='#1a1a1a'; ctx.fillRect(8,6,16,10);
  ctx.fillStyle='#2a2a2a'; ctx.fillRect(8,6,16,10);
  ctx.fillStyle='#c4906a'; ctx.fillRect(9,8,14,5);
  ctx.fillStyle='#1a1a1a'; ctx.fillRect(8,6,16,3); ctx.fillRect(8,11,16,5);
  ctx.fillStyle='#220000'; ctx.fillRect(10,9,4,3); ctx.fillRect(18,9,4,3);
  ctx.fillStyle='#ff2200'; ctx.fillRect(11,10,3,2); ctx.fillRect(19,10,3,2);
  ctx.fillStyle='#000'; ctx.fillRect(12,10,2,2); ctx.fillRect(20,10,2,2);
  ctx.fillStyle='#c0c0c0';
  ctx.fillRect(22,4,3,20); ctx.fillRect(23,10,5,2); ctx.fillRect(24,12,5,2);
  ctx.fillStyle='#e0e0e0'; ctx.fillRect(22,4,1,18);
  ctx.fillStyle='#5a3010'; ctx.fillRect(22,22,3,6);
  ctx.fillStyle='#c09030'; ctx.fillRect(20,22,7,2);
  ctx.fillStyle='#3a2808'; ctx.fillRect(6,26,20,3);
  ctx.fillStyle='#5a3810'; ctx.fillRect(8,24,5,5); ctx.fillRect(19,24,5,5);
  ctx.fillStyle='#1a0e04'; ctx.fillRect(6,28,7,4); ctx.fillRect(19,28,7,4);
  save(cv,'enemy_brigand.png');
}

// Ghoul (32x32)
{
  const cv=createCanvas(32,32), ctx=cv.getContext('2d');
  const skin='#6a8a68', dark='#3a5a38';
  ctx.fillStyle=skin; ctx.fillRect(8,16,16,12);
  ctx.fillStyle='#c8baa0';
  ctx.fillRect(7,14,4,10); ctx.fillRect(21,16,4,12); ctx.fillRect(9,20,14,4);
  ctx.fillStyle='#a89870';
  ctx.fillRect(7,22,3,4); ctx.fillRect(10,24,3,4); ctx.fillRect(22,24,3,4);
  ctx.fillStyle=skin; ctx.fillRect(10,6,12,12);
  ctx.fillStyle=dark; ctx.fillRect(10,10,12,8);
  ctx.fillStyle=skin; ctx.fillRect(11,7,10,6);
  ctx.fillStyle='#000'; ctx.fillRect(11,8,4,4); ctx.fillRect(17,8,4,4);
  ctx.fillStyle='#00ff44'; ctx.fillRect(12,9,2,3); ctx.fillRect(18,9,2,3);
  ctx.fillStyle='rgba(0,255,60,0.3)';
  ctx.fillRect(10,7,6,6); ctx.fillRect(16,7,6,6);
  ctx.fillStyle='#000'; ctx.fillRect(12,13,8,4);
  ctx.fillStyle='#fff';
  ctx.fillRect(12,13,2,2); ctx.fillRect(15,13,2,2); ctx.fillRect(18,13,2,2);
  ctx.fillStyle=skin;
  ctx.fillRect(2,16,8,8); ctx.fillRect(22,16,8,8);
  ctx.fillStyle=dark;
  ctx.fillRect(2,22,2,4); ctx.fillRect(5,23,2,4); ctx.fillRect(8,22,2,4);
  ctx.fillRect(22,22,2,4); ctx.fillRect(25,23,2,4); ctx.fillRect(28,22,2,4);
  ctx.fillStyle='rgba(60,100,60,0.5)';
  ctx.fillRect(12,7,2,2); ctx.fillRect(18,15,2,2); ctx.fillRect(9,18,2,2);
  ctx.fillStyle=skin; ctx.fillRect(8,26,6,6); ctx.fillRect(18,26,6,6);
  ctx.fillStyle=dark; ctx.fillRect(8,30,6,2); ctx.fillRect(18,30,6,2);
  save(cv,'enemy_ghoul.png');
}

// Fire elemental (32x32)
{
  const cv=createCanvas(32,32), ctx=cv.getContext('2d');
  ctx.fillStyle='rgba(255,80,0,0.15)'; ctx.fillRect(0,0,32,32);
  ctx.fillStyle='#ff4400';
  ctx.fillRect(8,22,16,10); ctx.fillRect(6,18,20,8);
  ctx.fillStyle='#ff6600';
  ctx.fillRect(8,14,16,10); ctx.fillRect(10,10,12,6);
  ctx.fillStyle='#ff8800';
  ctx.fillRect(4,14,6,8); ctx.fillRect(22,14,6,8);
  ctx.fillStyle='#ffaa00';
  ctx.fillRect(10,6,12,8); ctx.fillRect(12,2,8,6);
  ctx.fillStyle='#ffdd00';
  ctx.fillRect(14,0,4,4);
  ctx.fillRect(10,3,3,3); ctx.fillRect(19,3,3,3);
  ctx.fillRect(4,12,3,4); ctx.fillRect(25,12,3,4);
  ctx.fillRect(6,20,2,4); ctx.fillRect(24,20,2,4);
  ctx.fillStyle='#ffff80';
  ctx.fillRect(13,10,6,8); ctx.fillRect(14,6,4,6);
  ctx.fillStyle='#ffffff'; ctx.fillRect(14,8,4,4);
  ctx.fillStyle='rgba(0,0,0,0.7)';
  ctx.fillRect(12,8,3,3); ctx.fillRect(17,8,3,3);
  ctx.fillStyle='#ff0000'; ctx.fillRect(13,9,2,2); ctx.fillRect(18,9,2,2);
  ctx.fillStyle='rgba(255,255,100,0.4)';
  ctx.fillRect(10,14,4,8); ctx.fillRect(18,16,4,6);
  save(cv,'enemy_fire.png');
}

// ─── Portraits (64x64) ────────────────────────────────────────────────────────
console.log('Generating portraits...');

function portrait(name, drawFn) {
  const cv=createCanvas(64,64), ctx=cv.getContext('2d');
  ctx.fillStyle='#0a0806'; ctx.fillRect(0,0,64,64);
  ctx.strokeStyle='#c09030'; ctx.lineWidth=3; ctx.strokeRect(2,2,60,60);
  ctx.strokeStyle='#8b6820'; ctx.lineWidth=1; ctx.strokeRect(4,4,56,56);
  drawFn(ctx);
  save(cv,name);
}

portrait('portrait_guard.png', ctx => {
  ctx.fillStyle='#3a2810'; ctx.fillRect(5,5,54,54);
  brickWall(ctx,5,5,54,54,'#2a1808','#5a3a18','#4a2a10');
  ctx.fillStyle='#7a4a28'; ctx.fillRect(22,46,20,14);
  ctx.fillStyle='#9a6a40'; ctx.fillRect(14,20,36,30);
  ctx.fillStyle='#8a5a30'; ctx.fillRect(16,42,32,8);
  ctx.fillStyle='#7a4a28'; ctx.fillRect(18,48,28,4);
  ctx.fillStyle='#c8c0a8'; ctx.fillRect(10,12,44,14);
  ctx.fillStyle='#d8d0b8'; ctx.fillRect(12,14,40,10);
  ctx.fillStyle='#e8e0d0'; ctx.fillRect(10,18,44,4);
  ctx.fillStyle='#d8c8a0'; ctx.fillRect(8,16,48,6);
  ctx.fillStyle='#a0a090'; ctx.fillRect(10,22,44,4);
  ctx.fillStyle='#c0c0b0'; ctx.fillRect(10,22,44,2);
  ctx.fillStyle='#7a4a28';
  ctx.fillRect(14,30,8,8); ctx.fillRect(42,30,8,8);
  ctx.fillStyle='#0a0604'; ctx.fillRect(18,28,10,6); ctx.fillRect(36,28,10,6);
  ctx.fillStyle='#2a1208'; ctx.fillRect(19,29,8,4); ctx.fillRect(37,29,8,4);
  ctx.fillStyle='#fff8e0'; ctx.fillRect(19,29,3,3); ctx.fillRect(37,29,3,3);
  ctx.fillStyle='#1a0a02'; ctx.fillRect(22,29,4,4); ctx.fillRect(40,29,4,4);
  ctx.fillStyle='#000'; ctx.fillRect(23,30,3,3); ctx.fillRect(41,30,3,3);
  ctx.fillStyle='#ffffff'; ctx.fillRect(23,30,1,1); ctx.fillRect(41,30,1,1);
  ctx.fillStyle='#4a2810'; ctx.fillRect(17,25,12,3); ctx.fillRect(35,25,12,3);
  ctx.fillStyle='#3a1808'; ctx.fillRect(17,25,4,2); ctx.fillRect(43,25,4,2);
  ctx.fillStyle='#7a4a28'; ctx.fillRect(26,34,12,8);
  ctx.fillStyle='#6a3a1a'; ctx.fillRect(26,38,5,4); ctx.fillRect(33,38,5,4);
  ctx.fillStyle='#0a0604'; ctx.fillRect(27,39,3,3); ctx.fillRect(34,39,3,3);
  ctx.fillStyle='#5a3018'; ctx.fillRect(22,44,20,4);
  ctx.fillStyle='#3a1808'; ctx.fillRect(22,44,20,2);
  ctx.fillStyle='#7a4a28'; ctx.fillRect(22,46,20,2);
  ctx.fillStyle='rgba(30,10,5,0.3)'; ctx.fillRect(14,40,36,12);
  ctx.fillStyle='#5a2a18'; ctx.fillRect(38,26,2,10);
  ctx.fillStyle='#c08060'; ctx.fillRect(38,27,1,8);
});

portrait('portrait_innkeeper.png', ctx => {
  ctx.fillStyle='#3a2808'; ctx.fillRect(5,5,54,54);
  for(let p=0;p<6;p++){
    ctx.fillStyle=p%2===0?'#3a2808':'#4a3010';
    ctx.fillRect(5+p*9,5,8,54);
  }
  ctx.fillStyle='#c49060'; ctx.fillRect(18,46,28,16);
  ctx.fillStyle='#d4a070'; ctx.fillRect(12,18,40,32);
  ctx.fillStyle='#c08050'; ctx.fillRect(10,38,12,12); ctx.fillRect(42,38,12,12);
  ctx.fillStyle='#f0eeea'; ctx.fillRect(8,8,48,16);
  ctx.fillStyle='#ffffff'; ctx.fillRect(10,10,44,12);
  ctx.fillStyle='#e0ddd5'; ctx.fillRect(8,8,48,4);
  ctx.fillStyle='#d0ccc0'; ctx.fillRect(8,18,48,4);
  ctx.fillStyle='#c8c4b8'; ctx.fillRect(16,12,32,4);
  ctx.fillStyle='rgba(210,100,80,0.4)';
  ctx.fillRect(10,32,16,12); ctx.fillRect(38,32,16,12);
  ctx.fillStyle='#fff8e0';
  ctx.fillRect(16,26,12,7); ctx.fillRect(36,26,12,7);
  ctx.fillStyle='#5a3020'; ctx.fillRect(17,27,10,5); ctx.fillRect(37,27,10,5);
  ctx.fillStyle='#2a1008'; ctx.fillRect(19,28,7,4); ctx.fillRect(39,28,7,4);
  ctx.fillStyle='#ffffff'; ctx.fillRect(19,28,2,2); ctx.fillRect(39,28,2,2);
  ctx.fillStyle='rgba(160,80,30,0.4)';
  ctx.fillRect(14,33,14,2); ctx.fillRect(36,33,14,2);
  ctx.fillStyle='#5a3010'; ctx.fillRect(15,22,14,4); ctx.fillRect(35,22,14,4);
  ctx.fillStyle='#4a2008'; ctx.fillRect(16,22,12,2); ctx.fillRect(36,22,12,2);
  ctx.fillStyle='#4a2a08'; ctx.fillRect(14,38,36,5);
  ctx.fillStyle='#5a3010'; ctx.fillRect(16,37,28,4);
  ctx.fillStyle='#4a2a08'; ctx.fillRect(13,37,5,3); ctx.fillRect(46,37,5,3);
  ctx.fillRect(12,39,4,2); ctx.fillRect(48,39,4,2);
  ctx.fillStyle='#b07848'; ctx.fillRect(24,30,16,10);
  ctx.fillStyle='#a06838'; ctx.fillRect(24,36,6,4); ctx.fillRect(34,36,6,4);
  ctx.fillStyle='#7a3a18'; ctx.fillRect(18,44,28,5);
  ctx.fillStyle='#fff8f0'; ctx.fillRect(20,44,24,4);
  ctx.fillStyle='rgba(0,0,0,0.2)'; ctx.fillRect(28,44,2,4);
  ctx.fillStyle='#c05828'; ctx.fillRect(18,48,28,3);
  ctx.fillStyle='#c08050'; ctx.fillRect(16,50,32,8);
});

portrait('portrait_merchant.png', ctx => {
  ctx.fillStyle='#1a3a1a'; ctx.fillRect(5,5,54,54);
  for(let p=0;p<9;p++){
    ctx.fillStyle=p%2===0?'#1a3a1a':'#2a4a2a';
    ctx.fillRect(5+p*6,5,5,54);
  }
  ctx.fillStyle='#b07848'; ctx.fillRect(22,46,20,16);
  ctx.fillStyle='#c8906a'; ctx.fillRect(16,18,32,32);
  ctx.fillStyle='#b07848'; ctx.fillRect(18,44,28,6); ctx.fillRect(22,48,20,4);
  ctx.fillStyle='#9a1818'; ctx.fillRect(16,6,32,14);
  ctx.fillStyle='#bb2222'; ctx.fillRect(18,8,28,10);
  ctx.fillStyle='#cc3333'; ctx.fillRect(18,8,28,4);
  ctx.fillStyle='#881010'; ctx.fillRect(16,6,32,4);
  ctx.fillStyle='#c09030'; ctx.fillRect(30,6,2,8);
  ctx.fillStyle='#d4a840'; ctx.fillRect(28,12,6,4);
  ctx.fillStyle='#fff8e8'; ctx.fillRect(17,26,12,6); ctx.fillRect(35,26,12,6);
  ctx.fillStyle='#4a6830'; ctx.fillRect(18,27,10,4); ctx.fillRect(36,27,10,4);
  ctx.fillStyle='#1a1008'; ctx.fillRect(20,28,7,3); ctx.fillRect(38,28,7,3);
  ctx.fillStyle='#ffffff'; ctx.fillRect(20,28,2,2); ctx.fillRect(38,28,2,2);
  ctx.fillStyle='#4a2808'; ctx.fillRect(16,22,14,3); ctx.fillRect(34,22,14,3);
  ctx.fillStyle='#3a1808'; ctx.fillRect(28,21,4,2);
  ctx.fillStyle='#3a1a08'; ctx.fillRect(20,36,24,3);
  ctx.fillStyle='#4a2810'; ctx.fillRect(22,35,20,2);
  ctx.fillStyle='#a87040'; ctx.fillRect(26,30,12,12);
  ctx.fillStyle='#986030'; ctx.fillRect(26,38,5,4); ctx.fillRect(33,38,5,4);
  ctx.fillStyle='#b88050'; ctx.fillRect(28,30,8,3);
  ctx.fillStyle='#883a20'; ctx.fillRect(20,40,24,5);
  ctx.fillStyle='#aa4a28'; ctx.fillRect(22,41,20,3);
  ctx.fillStyle='rgba(255,240,220,0.5)'; ctx.fillRect(22,40,20,2);
  ctx.fillStyle='#d4a830'; ctx.fillRect(14,28,4,4);
  ctx.fillStyle='#e8c040'; ctx.fillRect(15,29,2,2);
  ctx.fillStyle='rgba(60,30,10,0.4)'; ctx.fillRect(14,22,4,20); ctx.fillRect(46,22,4,20);
});

portrait('portrait_seer.png', ctx => {
  ctx.fillStyle='#080412'; ctx.fillRect(5,5,54,54);
  ctx.fillStyle='rgba(150,100,255,0.3)';
  for(const [sx,sy] of [[10,10],[20,8],[35,12],[45,9],[15,20],[48,18],[8,30],[52,28],[25,50],[40,52]]){
    ctx.fillRect(sx,sy,2,2);
  }
  const seerGlow=ctx.createRadialGradient(32,28,5,32,28,30);
  seerGlow.addColorStop(0,'rgba(100,50,200,0.4)'); seerGlow.addColorStop(1,'rgba(50,0,100,0)');
  ctx.fillStyle=seerGlow; ctx.fillRect(5,5,54,54);
  ctx.fillStyle='#8a5a38'; ctx.fillRect(22,46,20,14);
  ctx.fillStyle='#8a5a38'; ctx.fillRect(16,22,32,28);
  ctx.fillStyle='#0a0418'; ctx.fillRect(8,6,48,22);
  ctx.fillStyle='#120828'; ctx.fillRect(10,8,44,18);
  ctx.fillStyle='#3a1266'; ctx.fillRect(8,6,48,12);
  ctx.fillStyle='#4a1a88'; ctx.fillRect(10,8,44,10);
  ctx.fillStyle='#2a0a4a'; ctx.fillRect(8,12,14,14); ctx.fillRect(42,12,14,14);
  ctx.fillStyle='rgba(0,255,180,0.2)';
  ctx.fillRect(12,22,18,10); ctx.fillRect(34,22,18,10);
  ctx.fillStyle='#40ffcc'; ctx.fillRect(16,24,12,6); ctx.fillRect(36,24,12,6);
  ctx.fillStyle='#80ffe0'; ctx.fillRect(18,25,8,4); ctx.fillRect(38,25,8,4);
  ctx.fillStyle='#c0fff0'; ctx.fillRect(20,26,5,3); ctx.fillRect(40,26,5,3);
  ctx.fillStyle='#ffffff'; ctx.fillRect(21,26,3,2); ctx.fillRect(41,26,3,2);
  ctx.fillStyle='rgba(0,0,20,0.8)'; ctx.fillRect(22,25,2,5); ctx.fillRect(42,25,2,5);
  ctx.fillStyle='#6a3a20'; ctx.fillRect(27,33,10,6);
  ctx.fillStyle='rgba(80,40,20,0.5)'; ctx.fillRect(26,36,5,3); ctx.fillRect(33,36,5,3);
  ctx.fillStyle='#2a0a30'; ctx.fillRect(22,40,20,4);
  ctx.fillStyle='#4a1a50'; ctx.fillRect(24,41,16,2);
  ctx.fillStyle='rgba(150,80,255,0.6)';
  ctx.fillText('*',24,18); ctx.fillText('+',38,15);
  ctx.fillStyle='rgba(150,80,255,0.3)';
  ctx.fillRect(17,24,6,3); ctx.fillRect(37,24,6,3);
  ctx.fillStyle='rgba(80,30,100,0.6)'; ctx.fillRect(22,44,20,3);
});

console.log('\nAll assets generated successfully!');
console.log(`Output directory: ${OUT}`);
