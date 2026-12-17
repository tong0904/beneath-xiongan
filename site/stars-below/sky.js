// 原创星图与卫星插画。仅尺寸改变时重画，页面静置时无需持续计算。
(() => {
  const sky = document.querySelector('#firmament'), sat = document.querySelector('#probe');
  let seed=5;
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const TAU=Math.PI*2;
  const lerp=(a,b,s)=>a+s*(b-a);
  const N=256, noiseTable=Float32Array.from({length:N*N},rand);
  const at=(x,y)=>noiseTable[(x&255)+(y&255)*N];
  const ease=x=>x*x*(3-2*x);
  function noise(x,y){
    let i=Math.floor(x),j=Math.floor(y),a=ease(x-i),b=ease(y-j);
    return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b);
  }
  function cloud(x,y){
    let a=0,b=.54;
    for(let i=0;i<7;i++){a+=noise(x,y)*b;b*=.51;x=x*2.09+53.2;y=y*2.11+7.4}
    return a;
  }
  function glow(c,x,y,r,color,alpha=1) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.save();c.globalAlpha=alpha;c.globalCompositeOperation='lighter';c.fillStyle=g;
    c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function firmament(){
    const w=sky.clientWidth,h=sky.clientHeight, s=Math.min(devicePixelRatio||1,1.5,2048/w);
    if(sky.width===Math.round(w*s)&&sky.height===Math.round(h*s))return;
    const W=sky.width=Math.round(w*s),H=sky.height=Math.round(h*s),m=w<=760;
    seed=429;
    const c=sky.getContext('2d',{alpha:false}), pixels=c.createImageData(W,H), d=pixels.data;
    const horizon=u=>m? .895+.14*(u-.8)**2 : .85+.48*(u-.72)**2;
    let p=0;
    for(let j=0;j<H;j++){
      const v=j/H;
      for(let i=0;i<W;i++){
        const u=i/W,k=horizon(u)-v;
        const nd=(m?v-.46+.48*(u-.6):v-.21+1.15*(u-.8));
        let exposed=m?.73:.34+.66*ease(Math.min(1,u*1.5));
        const base=cloud(u*6,v*3.4);
        let n=(cloud(u*14+base,v*6.2+base)-.4)*.75+.47*base;
        let nebula= Math.max(0,n-.07)*Math.exp(-nd*nd*9)*exposed;
        let mist=(.1+.9*v)*Math.pow(base,1.5);
        let air=Math.exp(-Math.abs(k)*6);
        const sun=Math.exp(-Math.abs(u-(m?.83:.66))*(m?6:9));
        let halo=Math.exp(-Math.abs(k)*76)*.8+Math.exp(-Math.abs(k)*15)*.38;
        let r=3+mist*21+nebula*63+air*9,g=10+mist*33+nebula*108+air*38,b=24+mist*48+nebula*160+air*70;
        if(k<0){
          let land=cloud(u*34,-k*150);
          const aa=Math.min(1,-k*H);r=lerp(r,5+land*8,aa);g=lerp(g,12+land*14,aa);b=lerp(b,18+land*28,aa);
          let lights=noise(u*85,-k*350)*noise(u*24,-k*55);
          if(lights>.39&&rand()>.42){
            const l=Math.pow(rand(),2)*(lights-.39)*880;
            r+=l;g+=l*.69;b+=l*.25
          }
          halo*=1-aa*.3;
        }
        const grain=rand()*6-3;
        const f=k>0?1:Math.max(0,1+k*6);
        d[p++]=(r+halo*(64+260*sun)+grain)*f+5*(1-f);
        d[p++]=(g+halo*(118+82*sun)+grain)*f+14*(1-f);
        d[p++]=(b+halo*(155-49*sun)+grain)*f+23*(1-f);
        d[p++]=255;
      }
    }
    c.putImageData(pixels,0,0);c.scale(s,s);
    for(let i=0;i<Math.min(6400,w*h/130);i++){
      let u=rand(),v=rand(),x=u*w,y=v*h;
      if(v>horizon(u))continue;
      let r=.13+Math.pow(rand(),7)*.89, a=Math.pow(rand(),.65);
      c.fillStyle=rand()>.72?'#ffdea2':'#d1e8ff';
      c.globalAlpha=a*(m?.78:.45+.55*u);
      c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.globalAlpha=1;
      if(r>.94&&a>.78){
        let size=rand()*4+3;
        glow(c,x,y,size*2,c.fillStyle,.55);
        c.globalAlpha=.68;c.beginPath();c.moveTo(x,y-size);c.lineTo(x+.55,y-.55);c.lineTo(x+size*.86,y);c.lineTo(x+.55,y+.55);c.lineTo(x,y+size);c.lineTo(x-.55,y+.55);c.lineTo(x-size*.86,y);c.lineTo(x-.55,y-.55);c.fill();c.globalAlpha=1;
      }
    }
    let x=w*(m?.83:.66), y=h*horizon(x/w);
    c.save();c.translate(x,y);c.scale(1,.1);glow(c,0,0,w*.22,'#ffc370',.6);c.restore();
    glow(c,x,y,Math.min(h*.25,w*.15),'#fbb964',.72);
    glow(c,x,y,h*.052,'#ffdfb1');
    // Two schematic orbital arcs recede behind the satellite.
    const sx=w*(m?.58:.72),sy=h*(m?.30:.46);
    for(let i=0;i<2;i++){
      const g=c.createLinearGradient(.15*w,0,w,0);
      ['#aad9ff00','#c2e2ff12','#d8eaff7a','#e2eaff33'].forEach((col,j)=>g.addColorStop(j/3,col));
      c.strokeStyle=g;c.lineWidth=.9;c.beginPath();
      c.moveTo(-w*.15,h*(.7+i*.56));
      c.bezierCurveTo(w*.25,sy-h*(1.18-i*.77),sx-w*.08,sy-h*(.44-i*.14),w*1.13,sy+h*(.52-i*.77));c.stroke();
    }
    if(!m){
      let shadow=c.createLinearGradient(0,0,.65*w,0);
      shadow.addColorStop(0,'#050d18b0');shadow.addColorStop(.47,'#030b1969');shadow.addColorStop(1,'#040b1a00');
      c.fillStyle=shadow;c.fillRect(0,0,w,h);
    }else{
      let shadow=c.createLinearGradient(0,.34*h,0,h);
      shadow.addColorStop(0,'#030b1900');shadow.addColorStop(.52,'#030b195c');shadow.addColorStop(1,'#0913253d');
      c.fillStyle=shadow;c.fillRect(0,0,w,h);
    }
  }
  function satellite(){
    let c=sat.getContext('2d');sat.width=2000;sat.height=1040;
    c.scale(2,2);c.translate(500,255);c.rotate(-.30);seed=931;
    const grad=(x0,y0,x1,y1,...colors)=>{
      const g=c.createLinearGradient(x0,y0,x1,y1);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
      return g;
    }
    const poly=(pts,fill,stroke,width=1)=>{
      c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));c.closePath();
      if(fill){c.fillStyle=fill;c.fill()}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
    }
    const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
    const disc=(x,y,w,h,fill,stroke)=>{
      c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=fill;c.fill();
      if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}
    }
    const metal=(x,w)=>grad(x,0,x+w,0,'#494759','#aeaa9e','#e1e8e8','#666a74','#343847','#89857d');
    const foil=['#39291a','#9d621a','#d79b42','#553321','#e6b659','#925a25','#ffe59e','#5f4124'];
    function gold(pts,x,y,w,h,shade){
      poly(pts,grad(x,y,x+w,y+h,...foil.slice(1,7)),'#f7d67c');
      c.save();c.clip();
      for(let i=0;i<360;i++){
        let X=x+w*rand(),Y=y+h*rand(),r=5+rand()*24,z=r*(rand()-.5);
        c.globalAlpha=.22+rand()*.55;
        poly([[X,Y],[X+r,Y+z],[X+r*rand(),Y+rand()*r*.9]],foil[Math.floor(rand()*foil.length)]);
      }
      c.globalAlpha=shade;rect(x,y,w,h,'#170e0b');
      c.restore();
    }
    for(let side of [-1,1]){
      c.save();c.scale(side,1);
      rect(60,-10,118,19,grad(0,-10,0,9,'#f3d793','#614120','#2a2830','#ffe0a1'));
      for(let i=0;i<5;i++)rect(75+i*13,-12,5,23,metal(75+i*13,5));
      c.transform(1,side*.009,side*-.23,1,0,0);
      for(let p=0;p<3;p++){
        let x=143+p*106;
        rect(x,-68,104,143,side===1?'#28384f':'#647384');
        rect(x,-69,104,140,grad(x,-68,x+44,71,'#dac799','#a5b7cb','#5c6d84','#ebddbc'));
        rect(x+2,-67,100,136,grad(x,-64,x+110,67,'#18243e','#416bb1','#314883','#172445','#416e9c'));
        for(let j=0;j<10;j++)for(let k=0;k<13;k++){
          const X=x+3+j*9.94,Y=-66+k*10.31;
          rect(X,Y,9.1,9.58,rand()>.45?'#081531a1':'#1420488a');
          rect(X+.3,Y+.3,8.65,.48,'#b6d6ff87');rect(X+4.3,Y,.45,9.4,'#e0e2ed48');
        }
        rect(x+51,-67,1.5,136,'#b9bccb9f');
        rect(x,-69,104,2,'#ffdd99');
        rect(x,70,104,1.5,side===1?'#a79371':'#ffe4a9');
        for(let s of [-1,1])for(let r of [0,1])rect(x+r*99-1,s*65-5,6,10,metal(x+r*99-1,6));
      }
      c.restore();
    }
    // Gold multi-layer insulation, a shaded radiator and schematic antenna array.
    gold([[-90,-65],[-15,-94],[90,-64],[20,-35]],-90,-94,180,60,.03);
    gold([[-90,-65],[20,-35],[20,84],[-90,53]],-90,-65,110,149,.17);
    gold([[20,-35],[90,-64],[90,55],[20,84]],20,-64,70,149,.55);
    for(let i=0;i<4;i++){
      const x=-83+i*29;
      poly([[x,-61+i*8],[x+4,-60+i*8],[x+4,53+i*8],[x,52+i*8]],metal(x,4));
    }
    for(let i=0;i<2;i++){
      const y=-47+i*88;
      poly([[-90,y],[19,y+29],[19,y+34],[-90,y+5]],'#c69650','#543416');
    }
    c.save();c.transform(1,-.39,0,1,0,0);rect(27,-10,56,85,metal(27,56));
    rect(30,-7,50,79,'#273446');
    for(let i=0;i<16;i++)rect(31,-5+i*4.8,48,1,'#b1cde283');
    c.restore();
    c.save();c.transform(1,.275,0,1,0,0);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      let x=-74+j*40,y=-30+i*35;
      rect(x,y,31,28,metal(x,34));rect(x+2,y+2,27,24,'#66512b');
      for(let a=0;a<3;a++)for(let b=0;b<3;b++)disc(x+7+a*8,y+6+b*8,3.3,3,'#c19152','#ffe7a3');
    }
    c.restore();
    for(let [x,y,r] of [[-58,-73,10],[-15,-67,19],[30,-66,10],[-83,56,9]]){
      const start=y-r*1.7;rect(x-r,start,2*r,1.7*r,metal(x-r,2*r));
      disc(x,start,r,r*.38,'#fbf3d7','#fff9e8');
      rect(x-1,start-(r===19?54:21),2,r===19?54:21,'#e8dfc5');
      disc(x,start-(r===19?54:21),2,2,'#fff9d9');
    }
    c.save();c.rotate(.18);c.translate(-1,84);
    for(let i=0;i<4;i++){
      const r=33+9*i;
      rect(-r,i*9,r*2,8,metal(-r,r*2));disc(0,i*9+8,r,r*.36,grad(0,i*9-10,1,i*9+28,'#2f3442','#768397','#ffe3ad'),'#ffe8b2');
    }
    for(let j=-2;j<=2;j++)for(let i=-3;i<=3;i++){
      if(j*j+i*i>9.1)continue;
      const x=i*15,y=37+j*6;
      disc(x,y,6,2.9,'#333239','#ca9950');disc(x,y+2.2,5,2.3,'#ffe3a6');
    }
    c.restore();
    glow(c,-85,47,46,'#ffc76e',.42);glow(c,-85,47,10,'#fff6c7');glow(c,234,-65,63,'#b0d8ff',.22);
  }
  satellite();firmament();
  new ResizeObserver(firmament).observe(sky);
})();
