const fs=require('fs'),esbuild=require('esbuild');
let code=fs.readFileSync('src/main.js','utf8').replace("const scene=new","const mobile=matchMedia('(pointer:coarse)').matches;const scene=new").replace('devicePixelRatio,1.7,2000/w','devicePixelRatio,mobile?1.35:1.7,2000/w').replace('sun.shadow.mapSize.set(2048,2048)','sun.shadow.mapSize.setScalar(mobile?1024:2048)').replace('textureWidth:640,textureHeight:448','textureWidth:mobile?320:640,textureHeight:mobile?224:448').replace('0x654c3b','0x654c3b').replace('浏览器未能启用 WebGL 2，请用开启硬件加速的 Edge 或 Chrome 打开。','浏览器无法启动 3D 场景。请将网页链接复制到 Safari、Chrome 或 Edge 中打开。').replace("if(!route.length)flash","if(!route.length)flash").replace("let defaultFov","if(!document.fullscreenEnabled)$('full').hidden=true;let defaultFov");
code+="\ndocument.getElementById('loading')?.remove();view.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;dirty=true});";
let html=fs.readFileSync('src/index.html','utf8').replace('user-scalable=no','viewport-fit=cover').replace('<title>', '<meta name="theme-color" content="#231e1a"><meta name="description" content="一起逛逛双人阁楼，坐在窗边看树影，点灯切换昼夜。"><title>').replace('起身　↑','起身').replace(/<script>.*?<\/script>/,'<div id="loading">正在前往Akira·Will的房间...</div><script defer src="./loft.js"></script>').replace('</style>',`
body{font-size:16px;overscroll-behavior:none;-webkit-user-select:none}
#loading{position:fixed;inset:0;display:grid;place-items:center;background:#251f1a;color:#ffe1ad;letter-spacing:1.5px;text-align:center;line-height:1.6;padding:12px;font-size:clamp(15px,4.7vw,18px)}
#view{height:100vh;height:100dvh}
#list button,#helpBox p,#stand,#hint,#loc{font-size:14px}
#list button span{display:none}#views,#list{left:calc(var(--gap) + env(safe-area-inset-left))}#views,#tools{top:calc(var(--gap) + env(safe-area-inset-top))}
#tools,#helpBox,#plan{right:calc(var(--gap) + env(safe-area-inset-right))}.pop{top:calc(var(--gap) + 56px + env(safe-area-inset-top));max-height:calc(100dvh - 92px - env(safe-area-inset-top) - env(safe-area-inset-bottom))}
#pad{left:calc(21px + env(safe-area-inset-left));bottom:calc(19px + env(safe-area-inset-bottom))}
@media(pointer:coarse){#hint{font-size:13px;bottom:calc(139px + env(safe-area-inset-bottom))}#stand{bottom:calc(21px + env(safe-area-inset-bottom))}#tools button{width:39px}#list button{min-height:44px}}
@media(pointer:coarse) and (max-height:510px){#hint{bottom:calc(17px + env(safe-area-inset-bottom))}body{--gap:12px}#plan{padding:10px}#map{width:min(240px,52dvh)}#list button{min-height:39px;padding:8px 13px}}
@media(max-width:340px){#views svg:first-child{display:none}#tools button{width:34px}}
</style>`);
let path='docs/';
fs.mkdirSync(path,{recursive:true});
fs.mkdirSync('offline',{recursive:true});
fs.copyFileSync('src/room.svg','docs/room.svg');
html=html.replace('<title>', '<link rel="icon" href="./room.svg" type="image/svg+xml"><meta name="author" content="YuumiyaRK, GPT6.3"><title>').replace('滑动屏幕环顾。</p></div>','滑动屏幕环顾。</p><footer id="credit">创作者 · YuumiyaRK 和 GPT6.3</footer></div>').replace('</style>',`
#credit{border-top:1px solid #ffffff33;margin-top:16px;padding-top:14px;color:#ffdaa1;font:500 14px/1.55 system-ui,sans-serif}
@media(max-width:460px){#stand{left:65%}}
</style>`);
const copy={
'双人阁楼 · 3D 漫游':'ふたりのロフト · 3D散歩',
'双人阁楼':'ふたりのロフト',
'正在前往Akira·Will的房间...':'アキラ・ウィルの部屋へ。。。',
'切换位置':'視点を切り替える',
'平面图':'間取り図',
'切换灯光':'照明の切り替え',
'全屏':'全画面',
'操作说明':'操作ガイド',
'漫游操作':'操作方法',
'拖动鼠标环顾，滚轮调整视野。点击空地走过去，也可以用 WASD 或方向键移动，按住 Shift 加速。':'ドラッグで見回し、ホイールでズームします。床をクリックするか、WASD キーまたは矢印キーで移動できます。Shift キーを押しながら移動すると速くなります。',
'点击床或座椅坐下，点击灯具开关灯光。按 E 与正前方的物件互动，按空格起身。':'ベッドや椅子をクリックすると座れます。照明をクリックすると明かりが切り替わります。E キーで正面のものを操作し、スペースキーで立ち上がります。',
'点左上角切换位置。按 R 回到全景，M 查看平面图，L 切换灯光，F 全屏，H 隐藏或显示界面。':'左上のメニューで視点を切り替えます。R で全景に戻り、M で間取り図、L で照明、F で全画面、H で操作パネルの表示を切り替えます。',
'触屏可用左下角摇杆移动，滑动屏幕环顾。':'スマホでは左下のスティックで移動し、スワイプで見回せます。家具はタップで操作できます。',
'创作者 · YuumiyaRK 和 GPT6.3':'制作 · YuumiyaRK と GPT6.3',
'房间平面图':'部屋の間取り図','点击空地移动':'床を選んで移動',
'移动':'移動','拖动环顾':'ドラッグで見回す','点击物品互动':'クリックで操作','摇杆移动　·　滑动环顾　·　点按互动':'スティックで移動　スワイプで見回す　タップで操作',
'起身':'立ち上がる','回到全景':'全景に戻る','关灯':'明かりを消す','开灯':'明かりをつける',
'暖灯已打开':'明かりをつけました','夜间模式':'夜モード',
'坐在床边':'ベッドに腰かける','坐到书桌前':'机の前に座る','坐在矮凳上':'スツールに座る','坐在窗边':'窓辺の椅子に座る',
'全景':'全景','入口':'入口','绿植区':'観葉植物のそば','滑板区':'スケートボードの前','回看入口':'入口を振り返る','窗边双椅':'窓辺の椅子','漫游':'散歩中','坐姿':'着席中',
'请按 F11 进入浏览器全屏':'F11 キーで全画面に切り替えられます','这里已经很近了':'すぐそばにいます','窗边':'窓辺','点击床、座椅或灯具互动':'ベッドや椅子、照明を選んでください',
'浏览器无法启动 3D 场景。请将网页链接复制到 Safari、Chrome 或 Edge 中打开。':'3D 画面を表示できません。Safari、Chrome、Edge のいずれかで開いてください。',
'一起逛逛双人阁楼，坐在窗边看树影，点灯切换昼夜。':'ふたりのロフトを自由に散歩。窓辺の椅子に座ったり、照明を切り替えたりしてみましょう。'
};
function bootstrap(dict){
  const button=document.getElementById('language'),key='south-rookies-room.ui.language';
  let zh=false;
  try{zh=localStorage.getItem(key)==='zh-CN'}catch{}
  const tr=k=>zh?k:dict[k]??k;
  const labels=[];
  const reader=document.createTreeWalker(document.getElementById('hud'),NodeFilter.SHOW_TEXT);
  for(let node;node=reader.nextNode();){
    const raw=node.data,txt=raw.trim();
    if(txt in dict&&node.parentElement.id!=='loc')labels.push(()=>node.data=raw.replace(txt,tr(txt)));
  }
  for(const el of document.querySelectorAll('[title], [aria-label]')){
    for(const attr of ['title','aria-label']){
      let raw=el.getAttribute(attr);
      if(!raw)continue;
      const txt=raw.split(' (')[0];
      labels.push(()=>el.setAttribute(attr,raw.replace(txt,tr(txt))))
    }
  }
  function apply(){
    document.documentElement.lang=zh?'zh-CN':'ja';
    document.title=tr('双人阁楼 · 3D 漫游');
    document.querySelector('meta[name="description"]').content=tr('一起逛逛双人阁楼，坐在窗边看树影，点灯切换昼夜。');
    const load=document.getElementById('loading');
    if(load)load.textContent=tr('正在前往Akira·Will的房间...');
    for(const update of labels)update();
    button.textContent=zh?'日本語':'中文';
    button.lang=zh?'ja':'zh-CN';
    button.title=zh?'切换到日文':'中国語に切り替える';
    button.setAttribute('aria-label',button.title);
    document.dispatchEvent(new Event('loft-language'));
  }
  button.onclick=()=>{zh=!zh;try{localStorage.setItem(key,zh?'zh-CN':'ja')}catch{}apply()};
  window.loftText=tr;
  apply();
}
html=html.replace('<html lang="zh-CN">','<html lang="ja">').replace('<title>双人阁楼 · 3D 漫游</title>','<title>ふたりのロフト · 3D散歩</title>').replace('content="一起逛逛双人阁楼，坐在窗边看树影，点灯切换昼夜。"','content="'+copy['一起逛逛双人阁楼，坐在窗边看树影，点灯切换昼夜。']+'"').replace('<div id="tools" class="glass">','<div id="tools" class="glass"><button id="language" lang="zh-CN" translate="no">中文</button>').replace('正在前往Akira·Will的房间...','アキラ・ウィルの部屋へ。。。').replace('<script defer','<script>('+bootstrap.toString()+')('+JSON.stringify(copy)+')</script><script defer').replace('</style>',`
:lang(ja) body{font-family:system-ui,"Hiragino Kaku Gothic ProN","Yu Gothic UI",Meiryo,sans-serif}
#tools #language{font-weight:600;font-size:14px;min-width:60px;height:34px;margin:0 1px;color:#ffdc9e;background:#f7d19618;border:1px solid #ffe3ad35;border-radius:10px;white-space:nowrap}
#tools #language:hover{background:#f7d19635}
#views{white-space:nowrap;font-size:15px}
#list{width:224px}#list button{font-size:14px}
#helpBox p{overflow-wrap:anywhere;line-height:1.68}
#hint,#message{width:max-content;max-width:calc(100vw - 22px);text-align:center}
#message{white-space:normal}
@media(max-width:810px){#views i,#loc{display:none}body{--gap:12px}#views{padding:0 11px;font-size:14px;gap:6px}}
@media(max-width:460px){body{--gap:9px}#views{letter-spacing:0;max-width:calc(100vw - 244px);padding:0 8px;font-size:13px;gap:4px}#views svg:first-child{display:none}#tools button{width:35px}#tools #language{min-width:53px;font-size:13px}#hint{padding:10px;font-size:12px;white-space:normal}#views b{overflow:hidden;text-overflow:ellipsis}#views .sm{flex-shrink:0}}
@media(max-width:348px){#tools button{width:32px}#views{max-width:calc(100vw - 220px)}#views svg:first-child{display:block}#views b{display:none}#hint{font-size:12px}}
@media(max-height:500px){#helpBox{width:435px}}
</style>`);
code=code.replace("const $=id=>","const tr=window.loftText; const $=id=>")
.replace("浏览器无法启动 3D 场景。请将网页链接复制到 Safari、Chrome 或 Edge 中打开。","'+tr('浏览器无法启动 3D 场景。请将网页链接复制到 Safari、Chrome 或 Edge 中打开。')+'")
.replace("function setZoom(v)", "let currentLocation='全景'; function locationLabel(k){currentLocation=k;$('loc').textContent=tr(k)}function setZoom(v)")
.replaceAll("$('loc').textContent='漫游'","locationLabel('漫游')").replace("$('loc').textContent==='漫游'","currentLocation==='漫游'")
.replace("$('loc').textContent='坐姿'","locationLabel('坐姿')").replace("$('loc').textContent=name","locationLabel(name)")
.replace("el.textContent=t;el.style.opacity","el.dataset.label=t;el.textContent=tr(t);el.style.opacity")
.replace("el.textContent=h.label()","el.textContent=tr(h.label())")
.replace("d.fillText('窗边',","d.fillText(tr('窗边'),").replace("d.fillText('入口',","d.fillText(tr('入口'),")
.replace("b.innerHTML=name+'<span>'+('0'+(i+1))+'</span>'","b.textContent=tr(name)")
.replace("b.innerHTML=name+'<span>0'+(i+1)+'</span>'","b.textContent=tr(name)");
code+=`
function refreshLabels(){
  locationLabel(currentLocation);
  document.querySelectorAll('#list button').forEach((b,i)=>b.textContent=tr(presets[i][0]));
  const m=$('message');if(m.dataset.label)m.textContent=tr(m.dataset.label);
  hover(null);drawMap()
}
document.addEventListener('loft-language',refreshLabels);
refreshLabels()
`;
if(code.includes("$('loc').textContent="+"'")||code.includes("b.innerHTML=name"))throw Error("unconverted labels");

fs.writeFileSync(path+'index.html',html);
const js=esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false,legalComments:'inline',target:'es2020'}).outputFiles[0].text;
fs.writeFileSync(path+'loft.js','requestAnimationFrame(()=>requestAnimationFrame(()=>{\\n'.replace('\\n','\n')+js+'\n}));'+'\n/* Three.js\n'+fs.readFileSync(require('path').resolve(require.resolve('three'),'../../LICENSE'),'utf8')+'*/');

const offline=html.replace('<link rel="icon" href="./room.svg" type="image/svg+xml">','').replace('<script defer src="./loft.js"></script>',()=>'<script>'+fs.readFileSync(path+'loft.js','utf8').replace(/<\/script/gi,'<\\/script')+'</script>');
fs.writeFileSync('offline/loft.html',offline);
