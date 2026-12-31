// Abone (8. sn, 2,1 sn) ve beğeni (10. sn, 3,6 sn) hatırlatması; begen() ikisini de çizer, yalnız beğeni için o.abone=false. Sağdaki Shorts düğmelerinden ve alttaki başlık alanından uzak durur.
const EL=new Path2D('M30 90 V46 L49 9 C52 3 61 3 64 10 C67 16 66 24 62 38 H87 C96 38 101 45 99 53 L91 84 C89 91 85 94 78 94 H35 C32 94 30 93 30 90 Z'),KOL=new Path2D('M5 44 H18 C21 44 23 46 23 49 V90 C23 93 21 95 18 95 H5 C2 95 0 93 0 90 V49 C0 46 2 44 5 44 Z');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),yum=x=>{x=cl(x);return x*x*(3-2*x)};
const ZIL=new Path2D('M50 8 C55 8 58 11 58 16 C73 20 80 32 80 47 V63 L89 76 C91 79 89 82 86 82 H14 C11 82 9 79 11 76 L20 63 V47 C20 32 27 20 42 16 C42 11 45 8 50 8 Z'),DIL=new Path2D('M38 88 H62 C61 95 56 99 50 99 C44 99 39 95 38 88 Z');
function abone(g,t,o){const sure=2.1,a=t-(o.t0??10)+2;if(a<0||a>sure)return;
 const x=o.x??470,y=o.y??1365,yazi='Abone ol',s=54,B=.75,gir=cl(a/.38),c=1+2.2*Math.pow(gir-1,3)+1.2*Math.pow(gir-1,2),cik=yum((sure-a)/.25),p=a-B,k=yum(p/.12),bas=p<0?-.05*yum((p+.2)/.2):.09*Math.exp(-p*6)*Math.cos(p*15);
 g.save();g.globalAlpha=yum(a/.2)*cik;g.translate(x,y+(1-c)*70);g.scale(1+bas,1+bas);
 g.font=`800 ${s}px Inter`;g.textBaseline='middle';g.textAlign='left';const ik=92,w=g.measureText(yazi).width+ik+112,h=124;
 g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;g.shadowOffsetY=8;g.fillStyle=`rgba(${10+215*k|0},${14+18*k|0},${24+16*k|0},${.82+.16*k})`;g.beginPath();g.roundRect(-w/2,-h/2,w,h,h/2);g.fill();g.shadowColor='transparent';
 g.lineWidth=4;g.strokeStyle=`rgba(255,255,255,${.35+.55*k})`;g.stroke();
 if(p>0&&p<.6){const q=p/.6,e=30*(1-Math.pow(1-q,3));g.strokeStyle=`rgba(255,80,80,${1-q})`;g.lineWidth=8*(1-q);g.beginPath();g.roundRect(-w/2-e,-h/2-e,w+2*e,h+2*e,h/2+e);g.stroke()}
 g.save();g.translate(-w/2+40+ik/2,-2);g.translate(0,-40);g.rotate(p>0?.38*Math.sin(p*20)*Math.exp(-p*2.6):0);g.translate(0,40);g.scale(ik/100,ik/100);g.translate(-50,-53);
 g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#fff';for(const q of[ZIL,DIL]){g.fillStyle=`rgba(255,255,255,${k})`;g.fill(q);g.stroke(q)}g.restore();
 g.fillStyle='#fff';g.fillText(yazi,-w/2+40+ik+28,4);g.restore()}
export function begen(g,t,o={}){if(o.abone!==false)abone(g,t,o);const t0=o.t0??10,sure=o.sure??3.6,a=t-t0;if(a<0||a>sure)return;
 const x=o.x??470,y=o.y??1365,yazi=o.yazi??'Beğenmeyi unutma',s=54,B=.95; // B: basma anı
 const gir=cl(a/.38),c=1+2.2*Math.pow(gir-1,3)+1.2*Math.pow(gir-1,2),cik=yum((sure-a)/.35);
 g.save();g.globalAlpha=yum(a/.2)*cik;g.translate(x,y+(1-c)*70+(1-cik)*30);
 g.font=`800 ${s}px Inter`;g.textBaseline='middle';g.textAlign='left';const tw=g.measureText(yazi).width,ik=92,w=tw+ik+112,h=124;
 const p=a-B,bas=p<0?-.10*yum((p+.22)/.22):.18*Math.exp(-p*5)*Math.cos(p*15),k=yum(p/.12);
 g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;g.shadowOffsetY=8;g.fillStyle='rgba(10,14,24,.82)';g.beginPath();g.roundRect(-w/2,-h/2,w,h,h/2);g.fill();g.shadowColor='transparent';
 g.lineWidth=4;g.strokeStyle=`rgba(255,${255-45*k|0},${255-192*k|0},${.35+.55*k})`;g.stroke();
 g.save();g.translate(-w/2+40+ik/2,-2);
 if(p>0&&p<.6){const q=p/.6,e=1-Math.pow(1-q,3);g.strokeStyle='#ffd23f';g.lineCap='round';g.lineWidth=7*(1-q);for(let i=0;i<8;i++){const n=i/8*6.283+.2,r0=54+30*e,r1=r0+22*(1-q);g.beginPath();g.moveTo(Math.cos(n)*r0,Math.sin(n)*r0);g.lineTo(Math.cos(n)*r1,Math.sin(n)*r1);g.stroke()}}
 const sal=p>.9?.10*Math.sin((p-.9)*9)*Math.exp(-(p-.9)*1.6):0;g.rotate(-bas*.9-sal);g.scale(1+bas,1+bas);g.scale(ik/100,ik/100);g.translate(-50,-50);
 g.lineJoin='round';g.lineWidth=7;for(const q of[EL,KOL]){g.fillStyle=`rgba(255,210,63,${k})`;g.strokeStyle=k>.5?'#ffd23f':'#fff';g.fill(q);g.stroke(q)}g.restore();
 g.fillStyle='#fff';g.fillText(yazi,-w/2+40+ik+28,4);g.restore()}
