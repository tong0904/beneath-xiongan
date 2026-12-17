// B141 车库挑战。米制三维顶点经过同一透视相机投影到 Canvas。
// 场地为虚构布局，两轮使用完全相同的道路，第二轮在路网上逐步寻路。
(() => {
  const dialog=el('#game'), board=el('#board'),ctx=board.getContext('2d',{alpha:false});
  const keyButtons=[...document.querySelectorAll('.keys button')],go=el('#go'),extra=el('#extra');
  const deltas={up:[0,-1],down:[0,1],right:[1,0],left:[-1,0]};
  const arrows={up:'↑',down:'↓',right:'→',left:'←'};
  const keyMap={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
  const accessible=[[1,3,6],[0,2,5],[1,4,6],[2,5],[0,3,6],[1,4]];
  const start=[1,6],goal=[5,2],xd=7.2,zd=10, colors=['#54c1dc','#ffc572','#e9919a'];
  const number=(x,y)=>108+(6-y)*7+x,zone=y=>y>=5?0:y>=2?1:2;
  const address=(x,y)=>'ABC'[zone(y)]+' '+number(x,y);
  const isGoal=(x,y)=>x===goal[0]&&y===goal[1];
  const can=(x,y,d)=>{
    const [dx,dy]=deltas[d];
    if(x+dx<0||x+dx>6||y+dy<0||y+dy>6)return false;
    return dy===0||accessible[Math.min(y,y+dy)].includes(x);
  };
  function path(x,y){
    const queue=[[x,y,[]]],seen=new Set();
    for(let i=0;i<queue.length;i++){
      const [a,b,route]=queue[i],id=number(a,b);
      if(seen.has(id))continue;
      seen.add(id);
      if(isGoal(a,b))return route;
      for(const [d,[dx,dy]] of Object.entries(deltas)){
        if(can(a,b,d))queue.push([a+dx,b+dy,route.concat(d)]);
      }
    }
    return [];
  }
  let W=0,H=0,dpr=1,scale=1,CX=0,CZ=0,pos=start,camera=start,route=[],trace=[],round=0,moves=0,scores=[];
  let state='ready',baseTime=0,budget=0,tween=null,frame=0,timer=0,pointer=null,hintTimer=0;
  const reduceMotion=window.matchMedia('(prefers-reduced-motion:reduce)');
  function project(x,z,h=0){
    let X=x-CX,Z=z-CZ;
    const s=scale*62/Math.max(12,62-Z*.64-h*.768375);
    return [W*.5+X*s,H*.53+(Z*.768375-h*.64)*s,s];
  }
  function shape(pts,fill,edge,width=1){
    ctx.beginPath();
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()}
  }
  const poly=(v,fill,edge,width)=>shape(v.map(([x,z,h])=>project(x,z,h)),fill,edge,width);
  function grad(a,b,colors){
    const g=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function floor(x1,z1,x2,z2,fill,h=0){
    poly([[x1,z1,h],[x2,z1,h],[x2,z2,h],[x1,z2,h]],fill);
  }
  function box(x,z,h,dx,dz,dy,top,front,side){
    const x1=x-dx*.5,x2=x+dx*.5,z1=z-dz*.5,z2=z+dz*.5,H=h+dy;
    let e=x>CX?x1:x2;
    poly([[e,z1,h],[e,z1,H],[e,z2,H],[e,z2,h]],side);
    poly([[x1,z2,h],[x2,z2,h],[x2,z2,H],[x1,z2,H]],front);
    floor(x1,z1,x2,z2,top,H);
  }
  function bloom(x,y,w,h,color){
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function line(points,color,width,dashes=[]){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dashes);ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.stroke();ctx.setLineDash([]);
  }
  function idTag(text,x,y,s,color,destination){
    const f=Math.max(10,Math.min(18,s*.72)),width=f*3.95,height=f*1.6;
    ctx.font='600 '+f+'px "Helvetica Neue",Arial,sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.beginPath();ctx.roundRect(x-width/2,y-height*.5,width,height,f*.25);
    ctx.fillStyle=destination?'#ffd17d':'#0a1726f5';ctx.fill();
    ctx.lineWidth=1;ctx.strokeStyle=color;ctx.stroke();
    ctx.fillStyle=destination?'#1d1820':color;ctx.fillText(text,x,y+.6);
  }
  function highway(x,z,open){
    const left=x-1.57,right=x+1.57;
    // The small islands contain a pair of parallel cars when the cross aisle is closed.
    if(open){
      floor(left,z-8,right,z-2,'#344759');
      for(const xx of [left,right])floor(xx-.045,z-8,xx+.045,z-2,'#b5c7cc98');
      for(let j=0;j<3;j++)floor(x-.04,z-7.6+2*j,x+.04,z-6.7+2*j,'#acb7c57a');
    }else{
      floor(left,z-7.87,right,z-2.16,'#1c3043');
      floor(x-1.45,z-7.74,x+1.45,z-7.65,'#bdccd5aa');
      for(const xx of [left,right])floor(xx-.045,z-7.74,xx+.045,z-2.18,'#9cacbbaa');
      for(let j=0;j<6;j++)floor(x-1.43+j*.47,z-2.2,x-1.04+j*.47,z-2.05,'#dbb068');
    }
    floor(right+.09,z-7.87,x+xd-1.66,z-2.16,'#23354a');
    for(const xx of [x+1.87,x+5.33])floor(xx-.04,z-7.8,xx+.045,z-2.12,'#abc2d0c7');
    floor(x+1.87,z-7.84,x+5.33,z-7.75,'#afc0c999');
    floor(x+1.87,z-2.2,x+5.33,z-2.12,'#b4c8d1cc');
    for(let k=0;k<3;k++)floor(x+1.3+k*1.98,z-.044,x+2.45+k*1.98,z+.044,'#bbcbd475');
  }
  const paints=[
    ['#f4f9fc','#adbcc6','#76899a','#405264'],
    ['#89a9c3','#496a96','#2e4b70','#172c4d'],
    ['#ef9685','#b24f47','#833536','#4f2430'],
    ['#73baba','#357c82','#195866','#133641'],
    ['#aab6c1','#5b7185','#3d4c60','#233348'],
    ['#ffe1a1','#efae51','#b17629','#733d1d']
  ];
  function car(x,z,index,tall,goalCar){
    const [X,Y,s]=project(x,z),paint=paints[index];
    if(X<-s*2.6||X>W+s*2.6||Y<-s*3||Y>H+s*4)return;
    const [light,main,dark,shade]=paint,h=tall?1.67:1.45;
    bloom(X,Y+s*.3,s*2.3,s*3,'#000d');
    floor(x-1.18,z-2.1,x+1.18,z+2.52,'#06101e80');
    for(let k of [-1,1]){
      box(x+k*.94,z+1.65,.06,.31,.79,.68,'#1c2632','#08111a','#111722');
      box(x+k*.92,z-1.62,.06,.32,.77,.6,'#1c2632','#08111a','#111722');
    }
    let prev=[];
    function ring(w,d,y,offset,bevel,fill,sides,front){
      const l=x-w,r=x+w,b=z-d+offset,f=z+d+offset,v=bevel;
      const next=[[l+v,b,y],[r-v,b,y],[r,b+v,y],[r,f-v,y],[r-v,f,y],[l+v,f,y],[l,f-v,y],[l,b+v,y]];
      if(prev.length){
        for(const i of [0,1,7,2,6,3,5,4]){
          const j=(i+1)%8;
          poly([prev[i],prev[j],next[j],next[i]],i===4?front:(i===2||i===6?sides:fill));
        }
      }
      prev=next;
    }
    ring(.98,2.18,.15,0,.24);
    ring(1.04,2.24,.65,0,.29,dark,shade,dark);
    ring(1.01,2.16,.81,0,.24,main,dark,main);
    ring(.97,tall?1.92:1.71,.91,tall?-.15:-.11,.17,main,main,grad([X-s,Y],[X+s,Y],[main,light,main]));
    ring(.83,tall?1.53:1.18,h-.09,-.19,.19,'#21384a','#101f30',grad([X,Y-s],[X,Y+s],['#0e2138','#2c4e6a','#0e2436']));
    ring(.8,tall?1.49:1.14,h,-.19,.26,light,light,light);
    poly(prev,grad([X-s,Y-s],[X+s,Y+s],[main,light,main,dark]));
    if(!tall){
      floor(x-.67,z-.58,x+.67,z+.48,'#203951',h+.01);
      floor(x-.63,z-.51,x+.63,z-.45,'#abc9e54d',h+.015);
    }
    for(const k of [-1,1]){
      const xk=x+k*.68,xe=x+k*.96;
      poly([[xk-k*.25,z+2.25,.45],[xe,z+2.19,.46],[xe,z+2.16,.65],[xk-k*.23,z+2.25,.63]],'#df605d');
      poly([[xk-k*.19,z+2.25,.56],[xe,z+2.18,.58],[xe,z+2.18,.62],[xk-k*.19,z+2.25,.61]],'#ffb4a1');
      box(x+k*1.045,z+.96,.83,.33,.18,.12,main,shade,dark);
      if(goalCar){
        const [a,b]=project(xk,z+2.28,.57);bloom(a,b,s*.81,s*.67,'#ff853699');
      }
    }
    poly([[x-.3,z+2.25,.38],[x+.3,z+2.25,.38],[x+.3,z+2.25,.59],[x-.3,z+2.25,.59]],'#9ab1c8');
    poly([[x-.85,z+2.2,.19],[x+.85,z+2.2,.19],[x+.78,z+2.2,.27],[x-.78,z+2.2,.27]],'#0e202f');
  }
  function column(x,z,col){
    const [X,Y,s]=project(x,z);
    if(X<-s||X>W+s||Y<-s||Y>H+s*4)return;
    floor(x-.46,z-.8,x+.49,z+.39,'#101923a6');
    box(x,z,0,.63,.66,.66,'#3e6177','#273e59','#172a3b');
    box(x,z,.66,.52,.55,1.85,'#8d9eaf','#6b8398','#435c72');
    box(x,z,1.25,.54,.57,.72,col,col,'#304557');
    box(x,z,2.52,.7,.75,.14,'#abc0cf','#6a8195','#435c6f');
    box(x,z,.32,.64,.67,.13,'#ffc86a','#f1bc61','#bb8549');
  }
  function routeLine(points,nav){
    if(points.length<2)return;
    const pts=points.map(([x,y])=>project(x*xd,y*zd,.01));
    const s=scale;
    ctx.lineJoin='round';ctx.lineCap='round';
    if(nav){
      line(pts,'#36271b88',s*.9);
      line(pts,'#ffb84c48',s*.67);
      line(pts,'#ffcc71',s*.32);
      line(pts,'#fff7df',s*.11,[s*.78,s*.66]);
    }else line(pts,'#82def3cd',s*.15,[s*.16,s*.45]);
    ctx.lineCap='butt';
  }
  function marker(px,pz){
    const [x,y,s]=project(px*xd,pz*zd);
    bloom(x,y,s*2.1,s*1.7,'#25c8ff91');
    ctx.beginPath();ctx.ellipse(x,y,s*1.06,s*.8,0,0,Math.PI*2);
    ctx.strokeStyle='#8fe6ffab';ctx.lineWidth=1.75;ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,Math.max(9,s*.61),0,Math.PI*2);
    ctx.fillStyle='#11aee2';ctx.fill();ctx.strokeStyle='#e8fcff';ctx.lineWidth=2.7;ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,Math.max(3,s*.21),0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();
  }
  function render(){
    if(!dialog.open||!W||!H)return;
    // Ease the camera in from the perimeter so the playable lanes fill the frame.
    const margin=Math.min(20.6,W*.414/scale);
    CX=Math.max(-2.4+margin,Math.min(49.2-margin,camera[0]*xd+.6));
    CZ=Math.max(Math.min(12,H*.21/scale),Math.min(60-H*.28/scale,camera[1]*zd));
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#091522';ctx.fillRect(0,0,W,H);
    const left=-2.4,right=6*xd+6;
    floor(left,-8.45,right,62.65,'#18293a');
    for(let y=0;y<7;y++){
      let z=y*zd;
      if(project(0,z+2.8)[1]<-20||project(0,z-8.5,3)[1]>H)continue;
      floor(left,z-2,right,z+2,grad(project(0,z-2),project(0,z+2),['#314255','#415467','#2a3d50']));
      for(let x=0;x<7;x++){
        const X=x*xd;
        highway(X,z,can(x,y,'up'));
        let [a,b,s]=project(X+3.5,z);
        bloom(a,b,4*s,3*s,'#96d8ff1f');
      }
      for(const a of [left+.38,right-.44]){
        floor(a,z-8,a+.07,z+2,'#e1b86a');
        floor(a+.16,z-8,a+.23,z+2,'#e1b86a');
      }
    }
    routeLine(trace,false);
    if(round===1){
      let points=[pos];
      for(const k of route){
        let [x,y]=points[points.length-1],[dx,dy]=deltas[k];
        points.push([x+dx,y+dy]);
      }
      if(tween)points.unshift(camera);
      routeLine(points,true);
    }
    for(let y=0;y<7;y++){
      const z=y*zd,col=colors[zone(y)];
      if(project(0,z+2.2)[1]<-30||project(0,z-8.4,3)[1]>H)continue;
      if(y===0)box(22.5,-8.5,0,50,.5,2.8,'#7894ac','#30445c','#0f2639');
      for(let x=0;x<7;x++){
        let X=x*xd,id=number(x,y),special=isGoal(x,y);
        const [xx,yy,s]=project(X,z);
        if(xx<-10*s||xx>W+5*s)continue;
        if(!can(x,y,'up'))car(X,z-5.1,(id*11+2)%5,id%2===1,false);
        if(special||id%5!==3)car(X+3.58,z-5.07,special?5:(id*17+Math.floor(id/7))%5,id%4===0,special);
        else{
          for(const n of [-1,1])box(X+3.58+n*.74,z-7.41,0,.82,.15,.12,'#eebd71','#171c26','#171c26');
        }
        column(X+1.84,z-7.05,col);
        let [a,b,t]=project(X+3.58,z-2.03,.06);
        if(special)bloom(a,b,t*2.34,t*1.1,'#ffcd6698');
        idTag(address(x,y),a,b,t,col,special);
        if(!can(x,y,'up'))box(X,z-2.38,.02,2.73,.17,.12,'#edbd68','#172331','#111b25');
      }
      column(left,z-1.7,col);column(right,z-1.7,col);
    }
    box(22.5,62.6,0,50,.44,.88,'#56718a','#1f3449','#213749');
    // Show the exact bay associated with the current junction.
    const [px,py,ps]=project(camera[0]*xd,camera[1]*zd);
    if(!tween){
      const [ex,ey]=project(pos[0]*xd+3.6,pos[1]*zd-2);
      line([[px,py],[ex,py],[ex,ey+ps*.65]],'#9fe7ff99',1.5,[3,3]);
    }
    const mask=ctx.createRadialGradient(W*.5,H*.53,Math.min(W,H)*.14,W*.5,H*.53,Math.hypot(W,H)*.54);
    mask.addColorStop(0,'#03102300');mask.addColorStop(.59,'#020e1e1c');mask.addColorStop(1,'#010c1cc9');
    ctx.fillStyle=mask;ctx.fillRect(0,0,W,H);
    marker(...camera);
  }
  function fit(){
    if(!dialog.open)return;
    W=board.clientWidth;H=board.clientHeight;dpr=Math.min(devicePixelRatio||1,2);
    board.width=W*dpr;board.height=H*dpr;
    scale=Math.max(12,Math.min(W/22,H/16.8,30));render();
  }
  function time(){
    const elapsed=budget+(state==='active'?performance.now()-baseTime:0);
    return elapsed/1000;
  }
  const showTime=t=>t.toFixed(1)+' 秒';
  function tick(){el('#clock').textContent=showTime(time())}
  function instruction(){
    if(state!=='active')return;
    let text='先往上找 B 区，右边的号码更大';
    if(isGoal(...pos))text='已到达 B 区 141 号车位';
    else if(round===1&&route.length)text='跟着金线走　'+arrows[route[0]]+'　还需 '+route.length+' 步';
    else if(pos[1]===2)text=pos[0]<5?'找到这排了，往右走':'走过头了，往左走';
    else if(pos[1]<2)text='已到 C 区，向下返回 B 区';
    else if(pos[1]<5)text='已到 B 区，141 号在更上面';
    if(!can(...pos,'up')&&pos[1]>2&&round===0)text='上方有车位，沿横向车道找路口';
    if(moves>=18&&round===0&&route.length)text='小提示　下一步试试 '+arrows[route[0]];
    el('#instruction').textContent=text;
  }
  function refresh(){
    el('#where').textContent='当前位置　'+address(...pos);
    el('#steps').textContent=moves+' 步';
    el('#round').textContent=round===0?'第一轮 · 自主寻车':'第二轮 · 模拟导航';
    el('#stop').disabled=state!=='active';
    el('#reset').disabled=state==='ready';
    el('#stop').style.opacity=el('#stop').disabled?.45:1;
    el('#reset').style.opacity=el('#reset').disabled?.45:1;
    keyButtons.forEach(b=>{
      const d=b.dataset.key;
      b.disabled=state!=='active'||!can(...pos,d);
      b.classList.toggle('suggest',state==='active'&&round===1&&d===route[0]);
    });
    el('#instruction').hidden=state!=='active';
    instruction();tick();
  }
  function cancelMotion(){
    cancelAnimationFrame(frame);clearInterval(timer);clearTimeout(hintTimer);tween=null;camera=pos;
  }
  function overlay(mode,heading,content,label,action,option,other){
    state=mode;cancelMotion();refresh();render();
    el('#curtain').hidden=false;
    el('#level').textContent=mode==='ready'?'寻车挑战　/　模拟车库':mode==='done'?'挑战完成':'B 区 141 号';
    el('#prompt').textContent=heading;
    el('#result').innerHTML=content;
    go.textContent=label;go.onclick=action;extra.hidden=!option;extra.textContent=option||'';extra.onclick=other||null;
    el('#curtain').scrollTop=0;
    go.focus({preventScroll:true});
  }
  function reset(n){
    round=n;pos=start;camera=start;moves=0;trace=[start];route=path(...start);budget=0;
    if(n===0)scores=[];
  }
  function intro(){
    reset(0);
    overlay('ready','找到 141 号车位','<p>从蓝点出发，沿车道向上走，找到 B 区的 141 号车位。每按一次方向键，前进一个路口。</p><p class="quiet">第一轮自己找，第二轮跟着金色导航线走。两轮从同一处出发，看看用时相差多少。</p>','开始第一轮',activate,'先看看车位的故事',()=>{dialog.close();openLesson(7)});
  }
  function activate(){
    el('#curtain').hidden=true;state='active';baseTime=performance.now();timer=setInterval(tick,100);
    board.focus({preventScroll:true});
    refresh();render();
  }
  function pause(){
    if(state!=='active')return;
    if(isGoal(...pos)){finish();return}
    budget=time()*1000;
    overlay('paused','计时已暂停','你在 '+address(...pos)+' 附近，已经走了 '+moves+' 步。','继续寻车',activate,'重新开始',intro);
  }
  function finish(){
    const elapsed=time();
    budget=elapsed*1000;scores.push({t:elapsed,moves});
    if(round===0){
      overlay('reached','找到车了！','<p>第一次用了 <b>'+showTime(elapsed)+'</b>，共走 '+moves+' 步。</p><p class="quiet">回到同一个起点。这一次，跟着金线走，金色箭头会提示下一个方向。</p>','开启模拟导航',()=>{reset(1);activate()});
    }else{
      let diff=+(scores[0].t.toFixed(1)-scores[1].t.toFixed(1)).toFixed(1);
      let info=diff===0?'两次用时相同':(diff>0?'导航这轮快了 ':'自主这轮快了 ')+showTime(Math.abs(diff));
      let html='<div class="times">'+scores.map(({t,moves},i)=>'<span>'+(i?'模拟导航':'自主寻车')+'<b>'+showTime(t)+'</b>'+moves+' 步</span>').join('')+'</div>';
      overlay('done',info,html+'<p class="quiet">同一路线走两次，熟悉路况也会影响用时。这里的成绩仅供游戏比较。</p>','再玩一次',intro,'看看北斗如何指路',()=>{dialog.close();openLesson(0)});
    }
  }
  function animate(t){
    if(!tween)return;
    const u=reduceMotion.matches?1:Math.min(1,Math.max(0,t-tween.t)/185),v=u*u*(3-2*u);
    camera=pos.map((x,i)=>tween.prev[i]+(x-tween.prev[i])*v);
    if(u===1)tween=null;
    render();
    if(tween)frame=requestAnimationFrame(animate);
    else if(isGoal(...pos)&&state==='active')finish();
  }
  function move(d){
    if(state!=='active'||!d||isGoal(...pos))return;
    clearTimeout(hintTimer);
    if(!can(...pos,d)){
      el('#instruction').textContent='这里走不通，试试亮着的方向键';
      hintTimer=setTimeout(instruction,1200);return;
    }
    cancelAnimationFrame(frame);tween={prev:camera,t:performance.now()};
    const [dx,dy]=deltas[d];pos=[pos[0]+dx,pos[1]+dy];trace.push(pos);moves++;
    route=path(...pos);refresh();frame=requestAnimationFrame(animate);
  }
  el('#challenge').onclick=()=>{
    if(!dialog.open)dialog.showModal();
    fit();intro();
  };
  el('#stop').onclick=pause;
  el('#reset').onclick=intro;
  dialog.addEventListener('close',()=>{cancelMotion();state='ready'});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)pause()});
  window.addEventListener('blur',()=>{if(dialog.open)pause()});
  keyButtons.forEach(b=>b.onclick=()=>move(b.dataset.key));
  document.addEventListener('keydown',e=>{
    if(!dialog.open)return;
    const d=Object.hasOwn(keyMap,e.key)?keyMap[e.key]:null;
    if(state==='active'&&d&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
      e.preventDefault();if(!e.repeat||!tween)move(d);
    }
  });
  board.addEventListener('pointerdown',e=>{
    if(state!=='active')return;
    board.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY,e.pointerId];
  });
  board.addEventListener('pointerup',e=>{
    if(!pointer||pointer[2]!==e.pointerId)return;
    const box=board.getBoundingClientRect();
    let dx=e.clientX-pointer[0],dy=e.clientY-pointer[1];pointer=null;
    if(Math.hypot(dx,dy)<12){
      let [x,y]=project(pos[0]*xd,pos[1]*zd);
      dx=e.clientX-box.left-x;dy=e.clientY-box.top-y;
      if(Math.hypot(dx,dy)<15)return;
    }
    move(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down');
  });
  new ResizeObserver(fit).observe(board);
})();
