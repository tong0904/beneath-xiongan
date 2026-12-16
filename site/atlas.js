'use strict';
const links=[
  "https://www.xiongan.gov.cn/2021-07/16/c_1211242531.htm",
  "https://www.xiongan.gov.cn/2022-06/20/c_1211658524.htm",
  "https://www.xiongan.gov.cn/20260814/c1a7983995e5473da96a47715376f66a/c.html",
  "https://www.xiongan.gov.cn/20260528/5c75429a0e454286aed76aed85c316a3/c.html",
  "https://www.xiongan.gov.cn/2023-06/24/c_1212237133.htm",
  "https://www.xiongan.gov.cn/20261023/542596cbfa4f4b409cf172c158dcbc97/c.html",
  "https://www.xiongan.gov.cn/20260925/75a814b0ee0549b6ba30e775dda34fc1/c.html",
  "https://www.zhengdong.gov.cn/response/9723665.jhtml",
  "https://www.xiongan.gov.cn/20260708/d0b5e871ccfc4e75902520a4838b9a77/c.html",
  "https://www.ceeia.com/XWZX/d/202109/9a19e697ad6744a3997b04ded5b0cfad.html",
  "https://www.xiongan.gov.cn/2020-11/10/c_1210880046.htm",
  "https://ggzyfw.beijing.gov.cn/xtggxazbgg/20260930/5735808.html",
  "https://news.sdust.edu.cn/info/1135/86308.htm",
  "https://amr.sz.gov.cn/attachment/0/47/47031/9598440.pdf#page=4"
];
const records=[
 ['人民雄安网','2021.07.16','启动区 NA11 路的三舱断面和水管用途'],
 ['河北日报','2022.06.20','容东片区的舱室组合与能源舱巡检'],
 ['河北日报','2026.08.14','雄安建成 167 公里综合管廊，管线集中检修'],
 ['河北日报','2026.05.28','昝岗电缆隧道的巡检机器狗与作业用时'],
 ['北京日报','2023.06.24','启动区道路与管廊同步建设，减少反复开挖'],
 ['新华每日电讯','2026.10.23','“三塔映月”由哪些建筑组成'],
 ['雄安集团基础建设公司','2026.09.25','市政道路和管网工程的建设情况'],
 ['大象新闻 · 郑东新区管委会转载','2025.11.12','波纹补偿器如何吸收热胀冷缩产生的位移'],
 ['新华社','2026.07.08','全区综合管廊的累计建成里程'],
 ['国家电网报 · 中国电器工业协会转载','2021.09.01','剧村变电站附近的电缆支架和光纤测温'],
 ['河北日报','2020.11.10','通信光缆入廊与不同管线共舱'],
 ['雄安新区公共资源交易中心','2026.09.30','供热管线补偿器位移监测的招标计划'],
 ['山东科技大学','2023.11.08','手轮与闸阀的连接和操作原理'],
 ['深圳市市场监督管理局 · PDF','2012.08.30','水压测量原理，见第 3.1 条']
];
const places={
 towers:{title:'三塔映月',where:'雄安新区 · 启动区',at:0,next:'section',
 text:'正中这座收拢到金色冠顶的楼，有个名字叫“金芦苇”。在它两旁，是雄安国贸中心双塔。三座楼下方还有一弯“月亮”，从高处更容易看清。',
 tabs:[['月亮在哪儿？','“月亮”是雄忻高铁城市航站楼顶部的新月光廊。它和三座塔楼组成了“三塔映月”的城市景观。'],['脚下是什么？','沿着画面中的街道向下看，水管和电缆都在一条能让人走进去的廊道里。工程人员可以在里面做部分检修，减少反复开挖路面。']],
 note:'三座塔楼取自真实地标。街道朝向、车流和下方管廊是为讲解重新组合的，不能据此定位实际管线。',refs:[5,4]},
 section:{title:'一条路下有几个舱？',where:'启动区 NA11 路 · 容东片区',at:5,next:'water',
 text:'地下综合管廊像一条可以走进去的长廊。隔墙把它分成若干个舱，里面敷设不同用途的管线。2026 年 8 月《河北日报》报道的 167 公里，是雄安累计建成的综合管廊里程。同一段廊内的多根管线不重复计长。部分检修可以从出入口进入廊内完成，路面就能少开挖。',
 tabs:[['启动区 NA11 路','这里有三个并排的舱，合计宽约 12 米。从地面向下到管廊顶板，约有 10 至 13 米。检修人员可以进入电力舱作业。'],['容东片区','容东的管廊有两舱到六舱等多种断面。当地报道提到的标准四舱布局，分为电力舱、综合舱、能源舱和燃气舱。']],
 note:'为让车流和管廊同时入画，剖面压缩了覆土厚度。三舱的排列顺序和大小为示意。',refs:[2,8,0,1,4]},
 water:{title:'水信舱',where:'启动区 NA11 路 · 容东片区',at:14,next:'electric',
 text:'“水”指水管，“信”指通信管线。共用的是一间舱室，各自的管线彼此分开。画面左边是带阀门的蓝色管道，右边的金属托架承托线缆。',
 tabs:[['水去哪儿？','启动区 NA11 路的水信舱里，除了生活、消防和中水管道，还有为公园、景观河流补水的管道。'],['线缆怎么走？','容东片区有把给水、再生水和通信管线放在同一个综合舱的实例。图中把线缆放在水管上方的桥架上，便于观察两条路线。'],['看懂阀门','转动手轮可以控制手动阀门开关。旁边带指针的压力表显示测量位置的水压，不能从表盘直接读出流量。']],
 note:'模型融合了两个片区的资料。桥架位置、管径、颜色和仪表读数都用于演示。',refs:[0,1,10,12,13]},
 electric:{title:'电力舱',where:'剧村变电站附近 · 地下电力舱',at:26,next:'heat',
 text:'顺着中间的检修通道往前，两边一层层横伸出来的是电缆支架。把电缆托离地面，人员就能沿通道查看线路和固定件。',
 tabs:[['顺着墙看','剧村变电站附近的电力舱里，输电电缆固定在两侧支架的下部。抬头看，支架上方还布置了装通信光缆和传感器线缆的槽盒。'],['谁来测温？','当地有把分布式光纤贴附在电缆表面的做法。光纤沿线路感知温度，让运维人员了解各段电缆运行时的温度变化。']],
 note:'片中每三根电缆用夹具束在一起，是为了展示固定方式。实际排列和层数随工程而变。',refs:[9,0]},
 heat:{title:'能源舱',where:'容东片区 · 供热管线',at:36,next:'robot',
 text:'容东有这样的能源舱，两根粗大的供热管道分列在通道两侧。热水流过，管道升温后会变长。两端的位置如果受到约束，多出来的长度往哪里去？',
 thermal:true,note:'拖动演示的是轴向补偿的一种情形，位移已放大。雄安的招标公告提及补偿器位移监测，未指明片中设备型号。原理参考郑州供热实例。',refs:[1,7,11]},
 robot:{title:'机器狗巡检',where:'昝岗片区 · 地下电缆隧道',at:48,next:'section',
 text:'这段巡检取材于一条 11.75 公里长的电缆隧道。四足巡检机器人“雄电灵犀”带着检测设备前进，能拍摄可见光画面、用红外测温，还能检测有毒有害气体。',
 tabs:[['用时对比','据当地供电公司工程师介绍，过去人工巡检一次接近 22 小时。换成 5 只机器狗同时工作，这条隧道巡检一次约需 3 至 4 小时。'],['看不见的热','肉眼很难直接判断电缆哪里更热。红外测温可以帮助寻找异常热点，为后续检查提供线索。']],
 note:'这组用时只对应昝岗的这条隧道。机器人外观按功能重新建模，片中没有使用现场监测数据。',refs:[3]}
};
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const cinema=$('#cinema'),video=$('#movie'),lesson=$('#lesson'),library=$('#library');
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const two=n=>String(n).padStart(2,'0'),stamp=n=>two(Math.floor(n/60))+':'+two(n%60);
const refs=ids=>'<div class="refs">'+ids.map(i=>'<a href="'+links[i]+'" target="_blank" rel="noopener noreferrer"><strong>'+records[i][2]+'</strong><span>'+records[i][0]+'　'+records[i][1]+'</span></a>').join('')+'</div>';
function show(dialog){
 if(!dialog.open)dialog.showModal();
 const content=dialog.querySelector('article');
 if(content)content.scrollTop=0;
 dialog.querySelector('.close').focus({preventScroll:true});
}
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{
  const b=d.getBoundingClientRect();
  if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close();
 });
});
$('#bibliography').onclick=()=>{
 $('#library article').innerHTML='<div class="libraryBody"><h2 id="sources">资料来源</h2><p>这是一条由多个真实案例组成的三维游览路线。启动区的三舱断面、容东的供热管、剧村的电力设施和昝岗的巡检机器狗，分别有现场报道可查。</p><p class="note">街景、舱室与设备由本项目建模渲染。音乐与拟音为本片制作。图中路面展开、空间比例、仪表读数和动作幅度为示意。点击下列条目可在新窗口读原文。</p>'+refs([2,8,0,1,4,5,10,9,3,6,11,7,12,13])+'</div>';
 show(library);
};
const chapters=[[0,'地面街景','towers'],[5,'管廊剖面','section'],[14,'水信舱','water'],[26,'电力舱','electric'],[36,'能源舱','heat'],[48,'巡检机器狗','robot'],[60,'为什么能少挖路','section'],[68,'回到地面','towers']];
let active=-1,resume=false;
const chapterBox=$('#chapters');
chapterBox.innerHTML=chapters.map(([t,label],i)=>'<button data-chapter="'+i+'"><time>'+stamp(t)+'</time>'+label+'</button>').join('');
function sync(){
 const t=video.currentTime;
 let idx=0;
 chapters.forEach(([at],i)=>{if(t>=at)idx=i});
 if(active===idx)return;
 active=idx;
 const b=chapterBox.children[idx];
 [...chapterBox.children].forEach((el,i)=>el.setAttribute('aria-current',i===idx?'true':'false'));
 $('#explain span').textContent='查看讲解 · '+chapters[idx][1];
 if(chapterBox.scrollWidth>chapterBox.clientWidth)chapterBox.scrollLeft=b.offsetLeft-chapterBox.children[0].offsetLeft-10;
 if($('.program').scrollHeight>$('.program').clientHeight) b.scrollIntoView({block:'nearest',inline:'nearest'});
}
function play(){video.play().catch(e=>{if(e.name==='NotSupportedError')$('#videoError').hidden=false})}
function screen(time){
 if(!cinema.open)show(cinema);
 if(video.error){$('#videoError').hidden=true;video.load()}
 if(time!=null){
   video.currentTime=time;
   if(video.readyState===0&&time>0)video.addEventListener('loadedmetadata',()=>{video.currentTime=time;sync()},{once:true});
 }
 active=-1;sync();play();
}
video.onloadedmetadata=video.ontimeupdate=video.onseeked=sync;
video.onerror=()=>{$('#videoError').hidden=false};
cinema.onclose=()=>{resume=false;video.pause()};
$('#watch').onclick=()=>screen(video.ended?0:null);
[...chapterBox.children].forEach((el,i)=>el.onclick=()=>screen(chapters[i][0]));
$('#explain').onclick=()=>openPlace(chapters[Math.max(0,active)][2]);
lesson.onclose=()=>{if(resume&&cinema.open&&!video.ended)play();resume=false};
function openPlace(key){
 const p=places[key], fromFilm=cinema.open;
 if(!lesson.open&&fromFilm){resume=!video.paused;video.pause()}
 const activity=p.thermal?
 '<div class="coil" aria-hidden="true"><span>'+('<b></b>'.repeat(12))+'</span></div><div class="thermal">低温<input type="range" min="0" max="100" value="38" aria-label="改变管道的相对温度，观察中间波纹的变化">高温</div>':
 '<div class="tabs">'+p.tabs.map(([label],i)=>'<button aria-pressed="'+(i===0)+'">'+label+'</button>').join('')+'</div>';
 $('#lesson article').innerHTML='<div class="banner"><img class="'+key+'" src="media/'+key+'.jpg" alt=""><h2 id="topic">'+p.title+'</h2></div><div class="lessonBody"><div class="where">'+icon('pin')+p.where+'</div><p>'+p.text+'</p><div class="experiment">'+activity+'<p id="observation" aria-live="polite"></p></div><p class="note">'+p.note+'</p><details><summary>查阅原文（'+p.refs.length+'）</summary>'+refs(p.refs)+'</details><div class="lessonFoot"><button class="smallplay">'+icon('play')+(fromFilm?'返回影片':'看这段 '+stamp(p.at))+'</button><button class="related">继续看 · '+(p.next==='section'?'管廊剖面':places[p.next].title)+'</button></div></div>';
 const obs=$('#observation');
 if(p.thermal){
   const range=$('.thermal input');
   range.oninput=()=>{
    const n=Number(range.value);
    $('.coil span').style.width=(53-n*.31)+'%';
    obs.textContent=n>60?'升温后，两侧的管道向中间伸长，波纹段被压短，吸收这部分位移。':n<30?'降温后，两侧管道回缩，波纹之间的间距变大。':'拖动滑杆改变温度，观察中间的波纹补偿器怎样伸缩。';
   };range.oninput();
 }else{
    const tabs=all('.tabs button');
    tabs.forEach((b,i)=>b.onclick=()=>{tabs.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));obs.textContent=p.tabs[i][1]});
    obs.textContent=p.tabs[0][1];
 }
 $('#lesson details').ontoggle=e=>{if(e.target.open)e.target.scrollIntoView({block:'nearest'})};
 $('.smallplay').onclick=()=>{lesson.close();if(!fromFilm)screen(p.at)};
 $('.related').onclick=()=>openPlace(p.next);
 show(lesson)
}
all('[data-place]').forEach(b=>b.onclick=()=>openPlace(b.dataset.place));

requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add('painted')));
