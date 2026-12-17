'use strict';
const el=selector=>document.querySelector(selector);
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const originals=[
  ['雄安日记丨织就“地下城”定位网','新华社 · 2026 年 10 月 21 日','容东的车位规模、技术覆盖范围与“雄安行”体验','https://www2.xinhuanet.com/politics/20261021/1e3293c4ba954f58a349a14b45eb128c/c.html'],
  ['雄安“地下一座城”如何实现“可视化”？','中国新闻网 · 中国雄安官网转载 · 2025 年 4 月 1 日','星空的灵感、白色天线与辅助定位','https://www.xiongan.gov.cn/20250401/dca16e7533dd45e586e8564c1eb85518/c.html'],
  ['“5G+北斗”赋能地下精准导航','北京日报 · 北京市科委、中关村管委会转载 · 2023 年 10 月 7 日','数字地图、室内分布系统和 D2 组团测试','https://kw.beijing.gov.cn/xwdt/kcyx/xwdtcyfz/202310/t20231007_3818056.html'],
  ['在雄安和“未来”握手 · 为“地下城”装导航','冀云客户端 · 视频文字稿 PDF 第 1–3 页','2024 年 10 月 8 日路测中的 B 区 141 号车位与后续调试','https://hbjz.hebei.com.cn/doc/003/002/462/00300246241_6c41951a.pdf#page=1']
];
const lessons=[
 {
   title:'北斗卫星',icon:'orbit',heading:'天空被楼板挡住了',img:'orbit',start:20,source:0,
   intro:'在露天道路上，手机能利用卫星发来的信号估算自己的位置。可一开进地下，头顶就多了厚厚的楼板，卫星信号变弱，甚至难以接收。',
   second:'这时，手机可能还能打电话，地图上的箭头却不跟着你走。能连上移动通信网络，和能接收到足够的卫星定位信号，是两件事。',
   note:'把视线移到楼顶。那里可以先替地下车库接住来自天空的信号。'
 },
 {
   title:'楼顶天线',icon:'signal',heading:'在楼顶接住信号',img:'roof',start:27,source:0,
   intro:'科研团队把接收天线放在建筑楼顶等开阔处。这里看得见更大一片天空，天线也更容易接收到北斗卫星发来的信号。',
   second:'信号顺着线路来到室内定位设备。接下来，要把它送到分布在地下车库各处的天线，工程师想到了楼里现成的通信线路。',
   note:'接收天线只负责旅程的第一段。要把路线画到车位前，还需要地下的定位设备和数字地图。'
 },
 {
   title:'信号合路',icon:'unit',heading:'两种信号，借一条路',img:'relay',start:32,source:0,
   intro:'大型建筑里常有一张专门为手机通信铺设的网络。它把信号分送到各处的天线，叫作室内分布系统，简称“室分”。',
   second:'在容东的这套系统里，北斗室内定位设备处理楼顶接收到的信号，再把它和原有通信信号合到同一条传输线路上。这样就能利用楼里已有的 5G 室分设施，减少重复布线。',
   note:'合路让两种信号共用传输线路，到了地下还要靠天线把信号发出去。'
 },
 {
   title:'蘑菇天线',icon:'dome',heading:'抬头看那朵“小蘑菇”',img:'antenna',start:38,source:1,
   intro:'车库顶上有些白色的小圆帽，里面藏着室分天线。接入这套定位系统后，它们还能把从楼顶引来的北斗信号播发到地下通道和车位附近。',
   second:'据项目人员回忆，有一晚，大家做完信号检测走出车库，抬头看到星星。有人想到，能不能在地下也建一片星空？于是，他们从这些小天线开始试验。',
   note:'星光是为了让人看见信号而设计的特效。仅凭天线外形，无法判断一座车库有没有接入北斗定位。'
 },
 {
   title:'车位导航',icon:'pin',heading:'从一个光点到一条路线',img:'garage',start:51,source:2,
   intro:'先找到“我在哪儿”。系统综合北斗信号和手机传感器提供的移动信息，估算你的位置和移动方向。再把位置放回标有车道、出入口和车位编号的地下数字地图。',
   second:'如果记住了停车编号，就能把它设为目的地。导航根据地图上真正能通行的路规划路线，带你绕过停车区，走到车位旁。',
   note:'容东 D2 组团曾测得约 2 米的室内导航定位精度。实际效果与场地、终端和应用有关，各车库的可用情况可能不同。'
 },
 {
   title:'容东片区',heading:'五万多个车位，怎么找？',img:'garage',start:0,source:0,
   intro:'在雄安容东片区，约 400 万平方米的地下空间分区连通，覆盖 95 个社区，车位超过 5 万个。走过几排相似的立柱，就可能忘记自己从哪儿来。',
   second:'2026 年 10 月，新华社记者在容东体验“雄安行”时，开进车库后，手机地图切换到地下，定位光标跟着车辆移动，还能找到具体车位。',
   note:'据该次报道，这项技术已在容东超过 240 万平方米地下空间部署。它与约 400 万平方米的地下空间总面积是两个不同的数字。'
 },
 {
   title:'地下的星空',heading:'一个从夜空得到的灵感',img:'stars',start:43,source:1,
   intro:'容东的一次地下信号检测结束后，团队从车库回到地面。夜空里满是星星，有人提出，可以在地下也建一片“星空”吗？',
   second:'当车库顶部的一处处天线开始播发北斗信号，原本难以接收到卫星信号的地方，也渐渐有了导航服务。片中把这些节点画成星星，沿着车道一颗接一颗地点亮。',
   note:'这些亮点是创作中的比喻，车库顶上的真实天线不会像画面里这样发光。'
 },
 {
   title:'路测故事',heading:'为什么是 B 区 141 号？',img:'poster',start:63,source:3,
   intro:'2024 年 10 月 8 日，路测车开到容东片区杏秋苑 B 区 141 号车位附近。当时，手机显示的位置跟实际停车的位置还差了大约一个车位。',
   second:'据冀云客户端报道，团队反复试车、改进算法，前后更新了 200 多个版本。我们借用路测中的车位号，作为片子和寻车挑战的终点。',
   note:'挑战中的路线、车位排列与定位效果均为模拟。成绩也会受操作速度和对路线的熟悉程度影响。'
 }
];
const schedule=[
  [0,'车库迷宫',5],[10,'头顶的天线',3],[15,'星空的灵感',6],
  [20,'北斗卫星',0],[27,'楼顶接收',1],[32,'信号合路',2],
  [38,'车库播发',3],[43,'点亮星空',6],[51,'定位与地图',4],[63,'B 区 141 号',7]
];
const clockText=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
function sourceLink(i,long=false){
  const [title,meta,sub,href]=originals[i];
  return '<a class="ref" href="'+href+'" target="_blank" rel="noopener noreferrer"><span>'+title+(long?'<small>'+meta+'</small><small>'+sub+'</small>':'')+'</span>'+icon('jump')+'</a>';
}
const mediaURL=name=>'media/'+name+'.jpg';
const movie=el('#movie'),cinema=el('#cinema'),lesson=el('#lesson'),library=el('#library');
el('#books').innerHTML=originals.map((_,i)=>sourceLink(i,true)).join('');
el('#refs').onclick=()=>{library.showModal();el('#library article').scrollTop=0};
el('#story').onclick=()=>openLesson(5);
document.querySelectorAll('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  });
});
let selected=0,resume=false,active=-1;
for(const id of ['stations','tabs']){
  const box=el('#'+id);
  lessons.slice(0,5).forEach((l,i)=>{
    const b=document.createElement('button');
    b.innerHTML=(id==='stations'?'<i>'+icon(l.icon)+'</i>':'')+l.title;
    b.onclick=()=>openLesson(i);box.append(b);
  });
}
function openLesson(i){
  if(!lesson.open){
    resume=cinema.open&&!movie.paused;
    if(cinema.open)movie.pause();
  }
  selected=i;
  const l=lessons[i];
  el('#still').dataset.image=l.img;
  el('#still').src=l.img==='poster'?movie.poster:mediaURL(l.img);
  el('#overline').textContent=i<5?'信号路径　0'+(i+1)+' / 05　'+l.title:l.title;
  el('#topic').textContent=l.heading;
  el('#facts').innerHTML='<p>'+l.intro+'</p><p>'+l.second+'</p><p class="note">'+l.note+'</p>'+sourceLink(l.source);
  document.querySelectorAll('#tabs button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  el('#further span').textContent=i===7?'开始寻车挑战':(i===4?'141 号的故事':lessons[i===5?0:i===6?3:i+1].title);
  el('#clip span').textContent=clockText(l.start)+' 看片段';
  if(!lesson.open)lesson.showModal();
  el('#lesson article').scrollTop=0;
}
el('#further').onclick=()=>{
  if(selected===7){
    resume=false;lesson.close();
    if(cinema.open)cinema.close();
    el('#challenge').click();
  }else openLesson(selected===4?7:selected===5?0:selected===6?3:selected+1);
};
lesson.addEventListener('close',()=>{
  if(resume&&cinema.open)movie.play().catch(()=>{});
  resume=false;
});
el('#clip').onclick=()=>{resume=false;lesson.close();screen(lessons[selected].start)};
el('#watch').onclick=()=>screen(movie.ended?0:movie.currentTime);
el('#explain').onclick=()=>openLesson(schedule[Math.max(0,active)][2]);
cinema.addEventListener('close',()=>movie.pause());
movie.addEventListener('error',()=>{el('#error').hidden=false});
schedule.forEach(([t,label])=>{
  const b=document.createElement('button');
  b.innerHTML='<time>'+clockText(t)+'</time>'+label;
  b.onclick=()=>screen(t);el('#chapters').append(b);
});
const chapterButtons=[...document.querySelectorAll('#chapters button')];
function syncChapter(){
  const idx=schedule.reduce((j,[t],i)=>movie.currentTime>=t?i:j,0);
  if(idx===active)return;
  chapterButtons.forEach((b,j)=>b.setAttribute('aria-current',j===idx));
  active=idx;
}
movie.addEventListener('timeupdate',syncChapter);
movie.addEventListener('seeked',syncChapter);
function screen(time){
  if(!cinema.open){cinema.showModal();el('.program').scrollTop=0}
  // Safari may not know the duration on the first user-initiated play.
  if(movie.readyState>=1)movie.currentTime=time;
  else if(time)movie.addEventListener('loadedmetadata',()=>{movie.currentTime=time},{once:true});
  movie.play().catch(()=>{});syncChapter();
}
