// ----
const mount=document.getElementById('stage3d');
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
if('outputEncoding' in renderer)renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
mount.appendChild(renderer.domElement);

const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x3a2360,30,85);
const camera=new THREE.PerspectiveCamera(40,1.6,.1,300);
const camBase=new THREE.Vector3(0,2.60,6.20);
const camLook=new THREE.Vector3(0,1.50,0);
camera.position.copy(camBase);camera.lookAt(camLook);

// ----
scene.add(new THREE.Mesh(new THREE.SphereGeometry(90,24,16),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,
  uniforms:{top:{value:new THREE.Color(0x150c33)},mid:{value:new THREE.Color(0x5a3193)},bot:{value:new THREE.Color(0xff9d6b)}},
  vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'varying float h;uniform vec3 top;uniform vec3 mid;uniform vec3 bot;void main(){float y=clamp(h,-1.0,1.0);vec3 c=y>0.06?mix(mid,top,clamp((y-0.06)/0.6,0.0,1.0)):mix(bot,mid,clamp((y+0.12)/0.18,0.0,1.0));gl_FragColor=vec4(c,1.0);}'
})));
// ----
{
  const g=new THREE.BufferGeometry(),N=260,pos=new Float32Array(N*3);
  for(let i=0;i<N;i++){const a=Math.random()*Math.PI*2,e=Math.random()*1.1+.15,r=60;
    pos[i*3]=Math.cos(a)*Math.cos(e)*r;pos[i*3+1]=Math.sin(e)*r;pos[i*3+2]=Math.sin(a)*Math.cos(e)*r;}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xfff4c9,size:.55,sizeAttenuation:true,transparent:true,opacity:.9})));
}

// ----
scene.add(new THREE.HemisphereLight(0xa9c6ff,0x3b2a55,.58));
const moon=new THREE.DirectionalLight(0xd9e6ff,1.15);
moon.position.set(8,14,7);moon.castShadow=true;
moon.shadow.mapSize.set(1024,1024);
const shc=moon.shadow.camera;shc.left=-14;shc.right=14;shc.top=13;shc.bottom=-8;shc.near=1;shc.far=50;
scene.add(moon);
const rimL=new THREE.DirectionalLight(0xff9a5c,.55);rimL.position.set(-9,5,-8);scene.add(rimL);

// ----
const M=(c,r,fl)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?.85:r,metalness:.06,flatShading:!!fl});
const arena=new THREE.Mesh(new THREE.CylinderGeometry(8,8.6,1.5,44),M(0x4b3a6b,.9));
arena.position.y=-.75;arena.receiveShadow=true;scene.add(arena);
const grass=new THREE.Mesh(new THREE.CylinderGeometry(8,8,.24,44),M(0x4f8f63,.95));
grass.position.y=-.06;grass.receiveShadow=true;scene.add(grass);
const sand=new THREE.Mesh(new THREE.CylinderGeometry(6.9,6.9,.07,40),M(0x6f52ad,1));
sand.position.y=.06;sand.receiveShadow=true;scene.add(sand);
const midLine=new THREE.Mesh(new THREE.BoxGeometry(.18,.02,13.6),M(0xfff2b0,.5));
midLine.position.y=.11;scene.add(midLine);
// ----
const rune=new THREE.Mesh(new THREE.TorusGeometry(8.1,.09,6,64),new THREE.MeshStandardMaterial({color:0x8de8ff,emissive:0x49d3ff,emissiveIntensity:1.5,roughness:.4}));
rune.rotation.x=Math.PI/2;rune.position.y=.02;scene.add(rune);
// ----
[[-5.6,-4.6,0x3a2d58],[5.8,-4.8,0x352a52]].forEach(([x,z,c])=>{
  const h=new THREE.Mesh(new THREE.ConeGeometry(3.2,4.4,6),M(c,1,true));
  h.position.set(x,-.7,z);h.castShadow=true;h.receiveShadow=true;scene.add(h);
});
for(let i=0;i<9;i++){
  const a=i/9*Math.PI*2+.3,r=new THREE.Mesh(new THREE.IcosahedronGeometry(.45+Math.random()*.3,0),M(0x6b5a94,.95,true));
  r.position.set(Math.cos(a)*8.4,-.05,Math.sin(a)*8.4);r.rotation.set(Math.random(),Math.random(),Math.random());r.castShadow=true;scene.add(r);
}
// ----
const orbs=[];
for(let i=0;i<18;i++){
  const o=new THREE.Mesh(new THREE.SphereGeometry(.05,7,6),new THREE.MeshStandardMaterial({color:0xffd27a,emissive:0xffb833,emissiveIntensity:2.4}));
  o.position.set((Math.random()-.5)*17,Math.random()*4+.6,(Math.random()-.5)*9);
  scene.add(o);orbs.push({o,ph:Math.random()*9});
}
// ----
const crowd=[];
// 村民觀眾：用玩家同款骨骼 GLB（獨立 rig）
const CROWD_MODELS=['Barbarian','Mage','Rogue','hero_anim'];
const CROWD_TINT=[0xe6c49a,0xc8a2e8,0x9fd8a0,0xf0b0b0,0xb2c8f0,0xe8d58a,0xd0b0f0];
function buildCrowd(){
  const N=12;
  // 兩排看台：前排在前面，後排升高，全部面向賽場（微微內轉）
  [[-1,0x3b3157],[1,0x3b3157]].forEach(([sgn,col])=>{
    const f=new THREE.Mesh(new THREE.BoxGeometry(3.8,.55,1.15),M(col,.9));
    f.position.set(sgn*6.0,.275,-3.35);f.receiveShadow=true;scene.add(f);
    const b=new THREE.Mesh(new THREE.BoxGeometry(3.8,1.10,1.15),M(col,.9));
    b.position.set(sgn*6.0,.55,-4.50);b.receiveShadow=true;scene.add(b);
  });
  for(let k=0;k<N;k++){
    const side=k%2?'R':'L';
    const idx=(k-(k%2))/2, back=idx%2;
    const key=CROWD_MODELS[k%CROWD_MODELS.length];
    const src=GLB[key]||GLB.hero_anim;if(!src)continue;
    const root=THREE.SkeletonUtils.clone(src.scene);
    tintModel(root,CROWD_TINT[k%CROWD_TINT.length]);
    hideProps(root,{parts:[]});
    const box=visBox(root),sz=new THREE.Vector3();box.getSize(sz);
    const s=1.30/Math.max(.001,sz.y);
    root.scale.setScalar(s);groundModel(root,box,s);
    const holder=new THREE.Group();holder.add(root);
    const x=(side==='R'?1:-1)*(4.95+Math.floor(idx/2)*1.10);
    holder.position.set(x,back?1.10:.55,back?-4.50:-3.35);
    // 面向鏡頭偏內： |x| 越遠，內轉越多（最多 ~31°）
    holder.rotation.y=-Math.sign(x)*Math.min(.55,Math.abs(x)*.075);
    scene.add(holder);
    const clips=src.animations.length?src.animations:GLB.hero_anim.animations;
    const mixer=new THREE.AnimationMixer(root);
    const aIdle=mixer.clipAction(clipOf(clips,/Idle$/)||clips[0]);aIdle.play();
    const ch=clipOf(clips,/Cheer/)||clipOf(clips,/Jump/);
    const aCheer=ch?mixer.clipAction(ch):null;
    if(aCheer){aCheer.setLoop(THREE.LoopOnce,1);aCheer.clampWhenFinished=true;}
    mixer.setTime(Math.random()*2);
    crowd.push({g:holder,mixer,aIdle,aCheer,cheering:false,ph:Math.random()*7,side,yaw:holder.rotation.y});
  }
}
function crowdCheer(side,power){
  crowd.forEach(c=>{
    if(c.side!==side||!c.aCheer||c.cheering)return;
    if(Math.random()>power*.8)return;
    c.cheering=true;c.aIdle.stop();c.aCheer.reset().play();
    setTimeout(()=>{c.cheering=false;c.aCheer.stop();c.aIdle.reset().play();},1000);
  });
}
// ---- 比賽氣氛：隊旗、光柱、火盆、中場 VS
const fx=[],braziers=[];
// 隊旗：一個字母 + 顏色，掛在高桿上（原本滿天彩色方塊已刪）
function flagTex(letter,col){
  const cv=document.createElement('canvas');cv.width=256;cv.height=340;const x=cv.getContext('2d');
  x.fillStyle=col;x.fillRect(0,0,256,340);
  x.strokeStyle='#ffd166';x.lineWidth=20;x.strokeRect(10,10,236,320);
  x.fillStyle='#ffffff';x.font='bold 200px system-ui,-apple-system,sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText(letter,128,180);
  const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t;
}
function banner(x,z,letter,col,rotY){
  const g=new THREE.Group();
  const p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,5.2,8),M(0x2b2340,.75));
  p.position.y=2.6;p.castShadow=true;g.add(p);
  const cl=new THREE.Mesh(new THREE.PlaneGeometry(1.55,2.05),
    new THREE.MeshBasicMaterial({map:flagTex(letter,col),side:THREE.DoubleSide}));
  cl.position.set(.86,3.95,0);g.add(cl);
  const cal=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),
    new THREE.MeshStandardMaterial({color:0xffd166,emissive:0xffa000,emissiveIntensity:1.3,roughness:.4}));
  cal.position.set(0,5.3,0);g.add(cal);
  g.position.set(x,-.05,z);g.rotation.y=rotY||0;scene.add(g);
  fx.push({m:cl,kind:'flag',ph:Math.random()*6});
}
banner(-6.1,-2.2,'A','#d8281f',.35);banner(6.1,-2.2,'B','#1268d8',-.35);
[[-3.5,0xe2574c],[3.5,0x3b9fe0]].forEach(([x,col])=>{
  const cone=new THREE.Mesh(new THREE.ConeGeometry(2.7,9.2,22,1,true),
    new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.11,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  cone.position.set(x,4.2,-.5);scene.add(cone);
  fx.push({m:cone,kind:'beam',ph:Math.random()*6,base:.11});
});
[[-7.0,-1.4],[7.0,-1.4]].forEach(([x,z],i)=>{
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.2,.33,.95,10),M(0x3a3152,.8));
  base.position.set(x,-.15,z);base.castShadow=true;scene.add(base);
  const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.62,.3,.42,12),M(0x554668,.6));
  bowl.position.set(x,.32,z);scene.add(bowl);
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.35,.98,9),
    new THREE.MeshStandardMaterial({color:0xffb055,emissive:0xff7a18,emissiveIntensity:2.2,roughness:.5,transparent:true,opacity:.92}));
  flame.position.set(x,.98,z);scene.add(flame);
  const L=new THREE.PointLight(0xffa040,1.1,9,2);L.position.set(x,1.4,z);scene.add(L);
  braziers.push({flame,L,ph:i*2.1});
});
const vsPillar=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,7,10),
  new THREE.MeshBasicMaterial({color:0xfff0b0,transparent:true,opacity:.30,depthWrite:false,blending:THREE.AdditiveBlending}));
vsPillar.position.set(0,3.6,-3.2);scene.add(vsPillar);
// 觀眾席旗海：弧形兩排小旗
(function(){
  const poleG=new THREE.CylinderGeometry(.028,.028,1,6),pennG=new THREE.ConeGeometry(.19,.56,3);
  for(let row=0;row<2;row++){
    for(let i=0;i<11;i++){
      const t=(i/10-.5);
      const x=t*(13.4+row*1.6), z=-4.9-row*1.5+t*t*1.6;
      const col=(x<0)?0xe2574c:0x3b9fe0;
      const g=new THREE.Group();
      const p=new THREE.Mesh(poleG,M(0x2b2340,.8));
      const hgt=1.5+Math.sin(i*1.7+row)*.5;p.scale.y=hgt;p.position.y=hgt/2;g.add(p);
      const fl=new THREE.Mesh(pennG,new THREE.MeshStandardMaterial({color:col,roughness:.85,emissive:col,emissiveIntensity:.3,side:THREE.DoubleSide}));
      fl.rotation.z=Math.PI/2;fl.position.set(.24,hgt-.10,0);g.add(fl);
      g.position.set(x,-.05,z);g.rotation.y=-x*.06;scene.add(g);
      fx.push({m:fl,kind:'penn',ph:Math.random()*6});
    }
  }
})();

// ----
// 10 個角色＝9 個 CC0 獨立模型 + 1 個黑騎士造型；全部赤手抓繩，冇武器矛盾
const _ENN = {
  valkyrie: ['Valkyrie', 'Her golden mane flies as she hauls the rope.'],
  sorceress: ['Frost Sorceress', 'One flick of her wand freezes you solid.'],
  huntress: ['Twin-Tail Huntress', 'She has twin tails and only one aim.'],
  priestess: ['Light Priestess', 'She blesses the rope before every pull.'],
  dancer: ['Blade Dancer', 'She is light on her feet and never lets go.'],
  knight: ['Holy Knight', 'He stands steady as a rock in silver armour.'],
  dark: ['Black Knight', 'He says nothing, and he hits hard.'],
  guard: ['Shield Guardian', 'His shield is almost as big as he is, so nobody can push him back.'],
  giant: ['Great Axe Warrior', 'He has the strength of three men.'],
  berserk: ['Berserker', 'He drinks and chops at the same time.'],
  wizard: ['Wizard', 'His robe flows and his aura is strong.'],
  arcane: ['Arcane Mage', 'Give him one book and he can take on the world.'],
  rogue: ['Rogue', 'He is faster than the blink of an eye.'],
  archer: ['Marksman', 'With his hood up, he never misses.'],
  sk_warr: ['Undead Warrior', 'Even his bones give everything they have.'],
  orc: ['Half-Orc', 'He is green, grinning and impossible to shift.'],
  ghost: ['Ghost', 'You cannot touch him, yet he still pulls the rope.'],
  sk_mage: ['Bone Mage', 'Even his bones know magic.'],
};
const _en=()=>{try{return LANG==='en'}catch(e){return false}};
const _hn=h=>(_en()&&_ENN[h.id])?_ENN[h.id][0]:h.name;
const _hb=h=>(_en()&&_ENN[h.id])?_ENN[h.id][1]:h.blurb;
const HEROES=[
{id:'knight',  name:'\u8056\u6bbf\u9a0e\u58eb', emoji:'\u{1F6E1}\uFE0F', model:'hero_anim',     tint:null,     parts:['Knight_Cape','Knight_Helmet','Round_Shield','1H_Sword'], blurb:'\u9280\u7532\u5fe0\u52c7\uff0c\u7a69\u5982\u78d0\u77f3', h:2.35, mul:1.00},
{id:'giant',   name:'\u5de8\u65a7\u6230\u58eb', emoji:'\u{1FA93}', model:'Barbarian',     tint:0xc3a98a, parts:['Barbarian_Cape','2H_Axe'],                                 blurb:'\u4e00\u500b\u4eba\u9802\u4e09\u500b', h:2.95, mul:1.18},
{id:'wizard',  name:'\u5deb\u5e2b',     emoji:'\u{1F9D9}', model:'Mage',          tint:0xbfa4ff, parts:['Mage_Cape','Mage_Hat','2H_Staff'],                        blurb:'\u6cd5\u888d\u98c4\u98c4\uff0c\u6c23\u5834\u5f37\u5927', h:2.42, mul:1.00},
{id:'rogue',   name:'\u4fe0\u76dc',     emoji:'\u{1F52A}', model:'Rogue',         tint:0x8fc7f0, parts:['Rogue_Cape','Knife'],                                    blurb:'\u8eab\u624b\u5feb\u904e\u4f60\u7728\u773c', h:2.28, mul:0.95},
{id:'archer',  name:'\u795e\u5c04\u624b',   emoji:'\u{1F3F9}', model:'Rogue_Hooded',  tint:0x9fe07a, parts:['Rogue_Cape','2H_Crossbow'],                                blurb:'\u515c\u5e3d\u4e00\u6234\uff0c\u4e00\u64ca\u5373\u4e2d', h:2.30, mul:0.97},
{id:'sk_warr', name:'\u4ea1\u9748\u6230\u58eb', emoji:'\u{1F480}', model:'Skeleton_Warrior',tint:0xbfe9ff, parts:['Skeleton_Warrior_Helmet'],                       blurb:'\u9aa8\u982d\u90fd\u6703\u51fa\u529b', h:2.42, mul:1.02},
{id:'sorceress',name:'冰霜女巫', emoji:'❄️', model:'Mage', tint:null, parts:['Mage_Cape','Mage_Hat','1H_Wand'], dress:1, dressCol:0x9fd8ff, blurb:'法杖一擺，對面就凍住', h:2.36, mul:1.0},
  {id:'orc', bare:1,     name:'半獸人',   emoji:'👹', model:'Barbarian', tint:0x62c236, parts:['Barbarian_Cape','2H_Axe','1H_Axe','Mug'], horn:1, hornCol:0xe8dcc0, mul:1.05, h:2.46, blurb:'一雙手可以拉贏五個'},
  {id:'ghost', bare:1,   name:'幽靈',     emoji:'👻', model:'Mage',      tint:0xbfe0ff, parts:['Mage_Hat','2H_Staff','Mage_Cape'], ghost:1, mul:1.0, h:2.42, blurb:'碰不到，卻拉得動'},
  {id:'sk_mage', bare:1, name:'骷髏法師', emoji:'☠️', model:'Skeleton_Mage', tint:0xd8c9ff, parts:[], mul:1.0, h:2.36, blurb:'骨頭都識魔法'},
];
// ----
const PROP_RE=/^(1H_|2H_|Knife|Throwable|Spellbook|Mug)|_Shield$|_Cape$|_Helmet$/;
function hideProps(root,cls){
  const keep=[];  // 揸繩時雙手要空出：所有武器/盾一律收起（原本劍、弓跟手貼住條繩好怪）
  root.traverse(o=>{
    if(!o.name)return;
    if(cls.bare&&/_Hat$/.test(o.name)){o.visible=false;return;}
    if(!PROP_RE.test(o.name))return;
    o.visible=keep.indexOf(o.name)>=0;
  });
}
function fitScale(cls,sz,target){
  return (target||2.42)/Math.max(.001,sz.y)*(cls.mul||1);
}
// 只計可見 mesh（隱藏的劍/盾不參與高度正規化）
function visBox(root){
  root.updateMatrixWorld(true);
  const b=new THREE.Box3(),t=new THREE.Box3();let any=false;
  root.traverse(o=>{
    if(!((o.isMesh||o.isSkinnedMesh)&&o.visible))return;
    t.setFromObject(o,true);
    if(!t.isEmpty()){b.union(t);any=true;}
  });
  return any?b:new THREE.Box3().setFromObject(root);
}
// ----
function groundModel(root,box,scale){
  const c=new THREE.Vector3();box.getCenter(c);
  root.position.set(-c.x*scale,-box.min.y*scale,-c.z*scale);
}
const getHero=id=>HEROES.find(h=>h.id===id)||HEROES[0];

// ----
const b64ToBuf=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;};
const GLB={};
const NEEDED=[...new Set(HEROES.map(h=>h.model))];
const loader=new THREE.GLTFLoader();
function loadAll(){
  return Promise.all(NEEDED.map(k=>new Promise((res,rej)=>{
// ----
    loader.parse(b64ToBuf(M3D[k]),'',g=>{GLB[k]=g;res();},rej);
  }))).then(()=>initKenneyMap()).then(()=>{});
}
const clipOf=(set,re)=>{for(const c of set){if(re.test(c.name))return c;}return null;};

// ----
let _kmap=null;
function kTexture(){ return _kmap; }
async function initKenneyMap(){
  if(!KCOLOR)return;
  await new Promise(res=>{
    const im=new Image();
    im.onload=()=>{
      const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
      c.getContext('2d').drawImage(im,0,0);
      _kmap=new THREE.CanvasTexture(c);
      _kmap.flipY=false;_kmap.needsUpdate=true;
      _kmap.magFilter=THREE.NearestFilter;_kmap.minFilter=THREE.LinearMipMapLinearFilter;
      res();
    };
    im.onerror=()=>{console.warn('Kenney colormap 載入失敗');res();};
    im.src=KCOLOR;
  });
}
function tintModel(root,tint){
  root.traverse(o=>{
    if(o.isMesh){
      o.castShadow=true;o.frustumCulled=false;
      const ms=Array.isArray(o.material)?o.material:[o.material];
      ms.forEach(m=>{
        if(!m)return;
        if(!m.map&&typeof KCOLOR==='string'&&KCOLOR){   // Kenney Mini：貼圖外置，手動補上共用色板
          if(m.color)m.color.setHex(0xffffff);
          m.map=kTexture();m.needsUpdate=true;
        }
      });
      if(tint!=null){
        o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();
        const ms2=Array.isArray(o.material)?o.material:[o.material];
        ms2.forEach(m=>{m.color=new THREE.Color(tint);});
      }
    }
  });
}
// ----
function addWings(root,color,worldY){
// ----
  const g=new THREE.Group();
  const k=1/Math.max(.001,root.scale.x);
// ----
  const starMat=new THREE.MeshStandardMaterial({color:0xffd166,emissive:0xff9d00,emissiveIntensity:.55,roughness:.4});
  for(let n=0;n<6;n++){
    const sp=new THREE.Mesh(new THREE.SphereGeometry(.06,8,7),starMat);
    const a=n/6*Math.PI*2;
    sp.position.set(Math.cos(a)*.27,Math.sin(a)*.05,Math.sin(a)*.27);
    g.add(sp);
  }
  const big=new THREE.Mesh(new THREE.SphereGeometry(.075,8,7),starMat);
  big.position.y=.14;g.add(big);
  g.position.set(0,(worldY||2.0)*k,0);
  g.scale.setScalar(k);
  root.add(g);
  return g;
}


function _wingGeo(){
  const s=new THREE.Shape();
  s.moveTo(0,0);s.quadraticCurveTo(.30,.46,.70,.54);
  s.quadraticCurveTo(.54,.28,.62,.10);
  s.quadraticCurveTo(.46,.15,.42,-.02);
  s.quadraticCurveTo(.26,-.01,.19,-.15);
  s.quadraticCurveTo(.10,-.04,0,0);
  return new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false});
}
function addMonster(root,cls){
  if(cls.ghost){
    root.traverse(o=>{if(o.isMesh&&o.material){const ms=Array.isArray(o.material)?o.material:[o.material];
      ms.forEach(m=>{m.transparent=true;m.opacity=.50;m.depthWrite=false;m.side=THREE.DoubleSide;m.emissive=new THREE.Color(0x9fd8ff);m.emissiveIntensity=.65;});}});
  }
  if(cls.wing||cls.horn){
    root.updateMatrixWorld(true);
    const bb=_bodyBox(root),H=Math.max(.4,bb.max.y-bb.min.y),CX=(bb.min.x+bb.max.x)/2,CZ=(bb.min.z+bb.max.z)/2;
    const k=1/Math.max(.001,root.scale.x);          // 同 addDress 一樣：世界尺寸換算成 model-local
    if(cls.wing){
      const mat=new THREE.MeshStandardMaterial({color:cls.wingCol==null?0x5a5f6e:cls.wingCol,roughness:.86,
        metalness:.02,side:THREE.DoubleSide,transparent:!!cls.ghost,opacity:cls.ghost?.5:1});
      [-1,1].forEach(s=>{
        const w=new THREE.Mesh(_wingGeo(),mat);
        w.position.set((CX+s*H*.10)*k,(bb.min.y+H*.62)*k,(CZ-H*.15)*k);
        w.scale.set(s*H*.44*k,H*.44*k,H*.44*k);
        w.rotation.set(.10,s*.45,0);
        w.castShadow=true;root.add(w);
      });
    }
    if(cls.horn){                                  // 掛 root（同翼一樣做法）：位置直接由身體外框頂部計
      const mat=new THREE.MeshStandardMaterial({color:cls.hornCol==null?0x2b2b33:cls.hornCol,roughness:.6,metalness:.05});
      [-1,1].forEach(s=>{
        for(let n=0;n<Math.max(1,cls.horn);n++){
          const tall=H*(.17+n*.02), rad=H*(.088-n*.014);
          const c=new THREE.Mesh(new THREE.ConeGeometry(rad,tall,9),mat);
          c.position.set((CX+s*H*(.075+n*.035))*k,(bb.max.y-tall*.45+H*.02)*k,(CZ+H*.01)*k);
          c.rotation.set(-.10,0,-s*(.55+n*.18));
          c.castShadow=true;root.add(c);
        }
      });
    }
  }
}
// ---- 女角色造型：KayKit 包冇女性身形，靠髮型＋裙＋顏色分（掛喺 root，用 1/scale 補償）
function _bodyBox(root){
  root.updateMatrixWorld(true);
  const b=new THREE.Box3();
  root.traverse(o=>{if((o.isMesh||o.isSkinnedMesh)&&o.visible){const t=new THREE.Box3().setFromObject(o,true);if(!t.isEmpty())b.union(t);}});
  return b.isEmpty()?new THREE.Box3().setFromObject(root):b;
}
function _headMetrics(root){
  root.updateMatrixWorld(true);
  const bb=_bodyBox(root);
  const hb=boneOf({model:root},'head')||boneOf({model:root},'neck');
  const wp=new THREE.Vector3();
  if(hb){hb.getWorldPosition(wp);}else{wp.set(0,bb.max.y-(bb.max.y-bb.min.y)*.22,0);}
  const span=Math.max(.12,bb.max.y-wp.y);          // 頸骨 → 頭頂
  return{bottom:bb.min.y,top:bb.max.y,neck:wp.y,rh:span*.60,
         cx:(bb.min.x+bb.max.x)/2,cz:(bb.min.z+bb.max.z)/2,kw:1/Math.max(.001,root.scale.x)};
}
function addHair(root,cls){
  return; /* 程序頭髮喺 KayKit 大頭 chibi 上做唔靚（會變頭盔／兔耳），暫時關閉：要真頭髮要換有女性模型嘅素材包 */
  if(cls.hair==null)return;
  const m=_headMetrics(root),R=m.rh,W=m.kw;
  const cy=m.neck+R*.55;                            // 頭中心（世界座標）
  const mat=new THREE.MeshStandardMaterial({color:cls.hair,roughness:.82,metalness:.02});
  const P=(geo,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x*W,y*W,z*W);
    o.rotation.set(rx||0,ry||0,rz||0);o.scale.setScalar(W);o.castShadow=true;root.add(o);return o;};
  P(new THREE.SphereGeometry(R,18,13,0,Math.PI*2,0,Math.PI*.72),m.cx,cy+R*.18,m.cz);
  P(new THREE.SphereGeometry(R*.97,18,10,0,Math.PI,0,Math.PI*.64),m.cx,cy+R*.12,m.cz,0,-Math.PI/2,0);
  P(new THREE.CylinderGeometry(R*.99,R*.70,R*1.9,14,1,true),m.cx,cy-R*.75,m.cz-R*.42);
  P(new THREE.CapsuleGeometry(R*.19,R*1.0,4,8),m.cx-R*.93,cy-R*.75,m.cz+R*.10,0,0,.10);
  P(new THREE.CapsuleGeometry(R*.19,R*1.0,4,8),m.cx+R*.93,cy-R*.75,m.cz+R*.10,0,0,-.10);
  const fr=P(new THREE.SphereGeometry(R*.64,14,10,0,Math.PI*2,0,Math.PI*.56),m.cx,cy+R*.44,m.cz+R*.42,.68);
  fr.scale.set(W*1.05,W*.9,W);
  if(cls.tail){
    P(new THREE.CapsuleGeometry(R*.25,R*1.1,4,10),m.cx,cy-R*1.35,m.cz-R*.55,.10,0,0);
    P(new THREE.SphereGeometry(R*.18,10,8),m.cx,cy-R*1.95,m.cz-R*.58);
  }
}
function addDress(root,cls){
  if(!cls.dress)return;
  const m=_headMetrics(root),H=Math.max(.4,m.top-m.bottom),W=m.kw;
  const hb=boneOf({model:root},'hips');
  const v=new THREE.Vector3();
  const hipY=hb?(hb.getWorldPosition(v),v.y):(m.bottom+H*.42);
  const hgt=H*.26, top=hipY+H*.14;
  const mat=new THREE.MeshStandardMaterial({color:cls.dressCol==null?0x6a4a8a:cls.dressCol,roughness:.92,metalness:.03,side:THREE.DoubleSide});
  const g=new THREE.Mesh(new THREE.CylinderGeometry(H*.115,H*.175,hgt,16,1,true),mat);
  g.position.set(m.cx*W,(top-hgt*.5)*W,m.cz*W);
  g.scale.setScalar(W);g.castShadow=true;root.add(g);
}
// ----
const teams={L:[],R:[]};
const ROPE_X=4.15,ROPE_Y=1.00,ROPE_Z=.54;
const XS=[1.05,1.95,2.85,3.75],ZS=[.05,-.03,.07,-.02];  // 同一排沿繩站（原本刻意前後錯開，令繩穿過身體）
// 無內建 clip 的模型（Quaternius 女角）rest pose 係 T-pose：用兩骨 IK 把手垂低
function relaxPose(c){
  const ul=boneOf(c,'upperarml'),ur=boneOf(c,'upperarmr');
  if(!ul||!ur)return;
  const wm=o=>{o.updateWorldMatrix(true,true);return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);};
  const pl=wm(ul),pr=wm(ur),sx=pl.x>=pr.x?1:-1;
  [[ul,'lowerarml',sx,pl],[ur,'lowerarmr',-sx,pr]].forEach(([u,ln,s,p])=>{
    aimBone(u,p.x+s*.30,p.y-.42,p.z+.10);            // 手肘 → 外下方
    const e=wm(boneOf(c,ln));
    aimBone(boneOf(c,ln),e.x+s*.10,e.y-.45,e.z+.30);  // 前臂 → 下前方
  });
}

function makeHero(cls,side,i){
  const src=GLB[cls.model]||GLB.hero_anim;
  const root=THREE.SkeletonUtils.clone(src.scene);
  tintModel(root,cls.tint);
  hideProps(root,cls);
  const box=visBox(root),sz=new THREE.Vector3();box.getSize(sz);
  const scale=fitScale(cls,sz,2.05);
  root.scale.setScalar(scale);
  groundModel(root,box,scale);
  const wings=cls.halo?addWings(root,0xffb0ea,cls.h*0.64+0.04):null;
  addHair(root,cls);addDress(root,cls);addMonster(root,cls);
  if(!(GLB[cls.model]&&GLB[cls.model].animations.length))relaxPose({model:root});
  const holder=new THREE.Group();
  holder.rotation.y=side==='L'?Math.PI/2:-Math.PI/2;  // 面向對手、沿繩方向站（原本面向鏡頭，所以永遠似「企定定」唔似扯）
  holder.add(root);scene.add(holder);
// ----
  const clips=GLB[cls.model].animations.length?GLB[cls.model].animations:GLB.hero_anim.animations;
  const mixer=new THREE.AnimationMixer(root);
  const idleClip=clipOf(clips,/holding-both$/)||clipOf(clips,/Idle$/)||clipOf(clips,/^idle$/i)||clips[0];
  const atkClip=clipOf(clips,/1H_Melee_Attack_Chop$/)||clipOf(clips,/attack-melee-right/)||idleClip;
  const cheerClip=clipOf(clips,/^Cheer$/)||clipOf(clips,/emote-yes/);
  const aIdle=mixer.clipAction(idleClip);aIdle.play();
  const c={
    cls,root:holder,model:root,mixer,aIdle,wings,side,
    atkAction:mixer.clipAction(atkClip||idleClip),
    cheerAction:cheerClip?mixer.clipAction(cheerClip):null,
    phase:Math.random()*7,cheering:false,jolt:0,
    home:new THREE.Vector3(side==='L'?-XS[i]:XS[i],0,ZS[i])
  };
  c.atkAction.setLoop(THREE.LoopOnce,1);c.atkAction.clampWhenFinished=true;
  mixer.addEventListener('finished',e=>{
    if(e.action===c.atkAction&&!c.cheering){c.aIdle.reset().crossFadeFrom(c.atkAction,.22,false).play();}
  });
  holder.position.copy(c.home);
  holder.rotation.y=(side==='L'?Math.PI/2:-Math.PI/2)+(cls.rot||0);
  return c;
}
function updateTags(){
  const hl=getHero(picks.L||'knight'),hr=getHero(picks.R||'sk_warr');
  const tL=document.querySelector('.left .tag'),tR=document.querySelector('.right .tag');
  if(tL&&tL.firstChild&&tL.firstChild.nodeType===3)tL.firstChild.nodeValue='Team A \u00B7 '+hl.emoji+' '+_hn(hl)+' ';
  if(tR&&tR.firstChild&&tR.firstChild.nodeType===3)tR.firstChild.nodeValue='Team B \u00B7 '+hr.emoji+' '+_hn(hr)+' ';
}
function buildTeams(chosenId,enemyId){
  teams.L.forEach(c=>scene.remove(c.root));teams.R.forEach(c=>scene.remove(c.root));
  teams.L=[];teams.R=[];
  const hl=getHero(chosenId),hr=getHero(enemyId);
  updateTags();
  for(let i=0;i<XS.length;i++){
    teams.L.push(makeHero(hl,'L',i));
    teams.R.push(makeHero(hr,'R',i));
  }
}

// ----
const _bp=new THREE.Vector3(),_bc=new THREE.Vector3(),_bd=new THREE.Vector3();
const _bq=new THREE.Quaternion(),_bqm=new THREE.Quaternion(),_bql=new THREE.Quaternion();
function aimBone(bone,tx,ty,tz){
  if(!bone)return null;
  const child=bone.children.find(o=>o.isBone);
  if(!child)return;
  bone.updateWorldMatrix(true,true);
  _bp.setFromMatrixPosition(bone.matrixWorld);
  _bc.setFromMatrixPosition(child.matrixWorld);
  _bd.copy(_bc).sub(_bp).normalize();
  _bc.set(tx-_bp.x,ty-_bp.y,tz-_bp.z).normalize();
  if(_bd.dot(_bc)>.9999)return;
  _bq.setFromUnitVectors(_bd,_bc);
  bone.parent.getWorldQuaternion(_bqm);
  _bql.copy(_bqm).invert().multiply(_bq).multiply(_bqm);
  bone.quaternion.premultiply(_bql);
  bone.updateWorldMatrix(true,true);
  return _bp.setFromMatrixPosition(bone.matrixWorld).clone();
}
function braceLegs(c,px,side){
  const dir=side==='L'?1:-1;
  [['upperlegl','lowerlegl',.42],['upperlegr','lowerlegr',-.34]].forEach(([un,ln,fwd])=>{
    const ub=boneOf(c,un),lb=boneOf(c,ln);
    if(!ub||!lb)return;
    const kx=px+dir*fwd, kz=c.home.z+(fwd>0?.04:.20);
    const kn=aimBone(ub,kx,.30,kz);
    if(kn)aimBone(lb,kx,.02,kz);
  });
}
// 兩骨 IK：肩→肘→手，手一定貼在繩上（法餘弦解肘位，用 pole 控制肘方向）
const _ikS=new THREE.Vector3(),_ikE0=new THREE.Vector3(),_ikH0=new THREE.Vector3(),
      _ikD=new THREE.Vector3(),_ikP=new THREE.Vector3(),_ikT=new THREE.Vector3(),_ikR=new THREE.Vector3();
// KayKit 用 upperarml / handslotl；Quaternius / Mixamo 用 UpperArm.L / LeftArm。
// 一次過建索引，把兩套命名都對應到同一組 key。
const _boneAlt={leftarm:'upperarml',leftforearm:'lowerarml',leftlowerarm:'lowerarml',lefthand:'handl',
  rightarm:'upperarmr',rightforearm:'lowerarmr',rightlowerarm:'lowerarmr',righthand:'handr',
  leftupleg:'upperlegl',leftthigh:'upperlegl',leftleg:'lowerlegl',leftshin:'lowerlegl',
  rightupleg:'upperlegr',rightthigh:'upperlegr',rightleg:'lowerlegr',rightshin:'lowerlegr'};
function _boneIdx(root){
  const idx={};
  root.traverse(o=>{
    if(!o.isBone)return;
    let k=o.name.toLowerCase().replace(/^mixamorig[:_]?/,'').replace(/[^a-z0-9]/g,'');
    if(k&&!(k in idx))idx[k]=o;
  });
  for(const a in _boneAlt){const t=_boneAlt[a];if(!(t in idx)&&(a in idx))idx[t]=idx[a];}
  return idx;
}
function boneOf(c,n){
  c._b=c._b||{};
  if(n in c._b)return c._b[n];
  let hit=c.model.getObjectByName(n);
  if(!hit){c._bi=c._bi||_boneIdx(c.model);hit=c._bi[n]||null;}
  return (c._b[n]=hit);
}
function ik2(ub,lb,hb,tx,ty,tz,pole,hax){
  if(!ub||!lb)return;
  ub.updateWorldMatrix(true,false);lb.updateWorldMatrix(true,false);
  _ikS.setFromMatrixPosition(ub.matrixWorld);
  _ikE0.setFromMatrixPosition(lb.matrixWorld);
  let L2;
  if(hb){hb.updateWorldMatrix(true,false);_ikH0.setFromMatrixPosition(hb.matrixWorld);L2=_ikE0.distanceTo(_ikH0);}
  const L1=_ikS.distanceTo(_ikE0);
  if(L1<1e-4)return;
  if(!hb)L2=L1;
  _ikD.set(tx-_ikS.x,ty-_ikS.y,tz-_ikS.z);
  let d=_ikD.length();if(d<1e-4)return;
  _ikD.divideScalar(d);
  d=Math.min(Math.max(d,Math.abs(L1-L2)+.02),L1+L2-.02);
  const a=(d*d+L1*L1-L2*L2)/(2*d),hh=Math.sqrt(Math.max(0,L1*L1-a*a));
  _ikP.copy(pole).addScaledVector(_ikD,-pole.dot(_ikD));
  if(_ikP.lengthSq()<1e-6)_ikP.set(0,-1,0).addScaledVector(_ikD,-_ikD.y);
  _ikP.normalize();
  _ikR.copy(_ikS).addScaledVector(_ikD,a).addScaledVector(_ikP,hh);
  aimBone(ub,_ikR.x,_ikR.y,_ikR.z);
  aimBone(lb,tx,ty,tz);
  if(hb){const ax=tx+(hax||1)*.11;aimBone(hb,ax,ty,tz);}
}
const _pole=new THREE.Vector3(),_ropeP=new THREE.Vector3();
// KayKit 手骨：wrist → hand → handslotl（道具槽＝掌心位置，無手指骨）。
// 掌心長度每個角色不同（跟身高縮放），首次使用時量一次。
function palmLen(c,k){
  const key='_palm'+k;if(c[key])return c[key];
  const h=boneOf(c,'hand'+k),s=boneOf(c,'handslot'+k);let v=.11;
  if(h&&s){h.updateWorldMatrix(true,false);s.updateWorldMatrix(true,false);
    v=new THREE.Vector3().setFromMatrixPosition(h.matrixWorld)
      .distanceTo(new THREE.Vector3().setFromMatrixPosition(s.matrixWorld));}
  return c[key]=Math.max(.05,Math.min(.30,v));
}
// 手掌方向：向下偏前，橫跨繩身（垂直於繩），腕在繩後上方 → 視覺上「包住」條繩
const _flH=Math.hypot(.85,.52),_fY=-.85/_flH,_fZ=.52/_flH;
function gripRope(c,px,side){
  const dir=side==='L'?1:-1;
  if(!boneOf(c,'upperarml'))return;      // Kenney Mini：靠 holding-both 動作，唔用 IK
  // 前手（靠中心）同後手錯開，睇落似真係一前一後揸住條繩
  [['l',px+dir*.30,dir],['r',px-dir*.06,-dir]].forEach(([k,hx])=>{
    const u=Math.min(.985,Math.max(.015,(hx+ROPE_X-off)/(2*ROPE_X)));
    ropeCurve.getPoint(u,_ropeP);
    const palm=palmLen(c,k)-.025;   // 夾少少入繩，睇落係包住條繩而唔係佛住
    const wx=_ropeP.x, wy=_ropeP.y-_fY*palm, wz=_ropeP.z-_fZ*palm;
    _pole.set(-dir*.55,-.72,.40);
    ik2(boneOf(c,'upperarm'+k),boneOf(c,'lowerarm'+k),boneOf(c,'hand'+k),wx,wy,wz,_pole,dir);
    // 掌心對準繩軸，而非手腕對準繩軸（原本造成繩穿手腕）
    aimBone(boneOf(c,'hand'+k),wx,wy+_fY*.30,wz+_fZ*.30);
  });
}

// ===== ??=====
const ropePts=Array.from({length:15},()=>new THREE.Vector3(0,ROPE_Y,ROPE_Z));
let ropeCurve=new THREE.CatmullRomCurve3(ropePts);
// 繩：麻繩紋理（斜向纖維）+ 凹凸
function ropeTexture(){
  const cv=document.createElement('canvas');cv.width=64;cv.height=64;const x=cv.getContext('2d');
  x.fillStyle='#9a6c39';x.fillRect(0,0,64,64);
  x.lineWidth=9;x.strokeStyle='#77501f';
  for(let i=-64;i<128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+46,64);x.stroke();}
  x.lineWidth=3.5;x.strokeStyle='#c99b5e';
  for(let i=-64;i<128;i+=16){x.beginPath();x.moveTo(i+9,0);x.lineTo(i+55,64);x.stroke();}
  const t=new THREE.CanvasTexture(cv);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(30,1);t.anisotropy=4;
  return t;
}
const ropeMat=new THREE.MeshStandardMaterial({color:0xffffff,map:ropeTexture(),roughness:.85,metalness:0});
ropeMat.bumpMap=ropeMat.map;ropeMat.bumpScale=.02;
const ropeMesh=new THREE.Mesh(new THREE.TubeGeometry(ropeCurve,48,.066,10,false),ropeMat);
ropeMesh.castShadow=true;scene.add(ropeMesh);
const knots=[];for(let i=0;i<2;i++){const k=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),ropeMat);scene.add(k);knots.push(k);}
const _knotV=new THREE.Vector3();
// 中場「戰況旗」：高桿 + 大三角旗（自動指住領先一方）+ 地面光環 + 光柱
const FS=.72;                                   // 戰況旗縮小
const flag=new THREE.Group();flag.scale.set(FS,FS,FS);scene.add(flag);
const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,3.1,10),M(0xffd166,.32));pole.position.y=1.55;pole.castShadow=true;flag.add(pole);
const cap=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),new THREE.MeshStandardMaterial({color:0xfff3b8,emissive:0xffb020,emissiveIntensity:1.5,roughness:.3}));
cap.position.y=3.16;flag.add(cap);
const cloth=new THREE.Mesh(new THREE.ConeGeometry(.74,1.5,3),new THREE.MeshBasicMaterial({color:0xe23b32,side:THREE.DoubleSide,toneMapped:false}));
cloth.rotation.z=-Math.PI/2;cloth.position.set(.66,2.45,0);cloth.castShadow=true;flag.add(cloth);
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.05,.07,10,36),new THREE.MeshBasicMaterial({color:0xc9a227,transparent:true,opacity:.9}));
ring.rotation.x=-Math.PI/2;ring.position.y=.05;flag.add(ring);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.42,.48,8,16,1,true),
  new THREE.MeshBasicMaterial({color:0xc9a227,transparent:true,opacity:.10,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
beam.position.y=3.4;flag.add(beam);

// ----
let off=0,vel=0,shake=0,strainL=0,strainR=0;
const dust=[];const dustGeo=new THREE.SphereGeometry(.13,7,6);
function pullImpulse(side,power){
  vel+=(side==='L'?-1:1)*.62*power;
  shake=power;
  if(side==='L')strainL=1;else strainR=1;
  // 拉嘅一邊用力後仰，對方被扯得向前傾：jolt 由大衰減到 0，就係「一扯─回穩」
  (side==='L'?teams.L:teams.R).forEach((c,i)=>{if(!c.cheering)c.jolt=1.15*power*(1-i*.12);});
  (side==='L'?teams.R:teams.L).forEach((c,i)=>{if(!c.cheering)c.jolt=-.85*power*(1-i*.12);});
  (side==='L'?teams.L:teams.R).forEach(c=>{
    if(c.cheering)return;
    c.atkAction.reset();c.atkAction.crossFadeFrom(c.aIdle,.12,false).play();
  });
  crowdCheer(side,power);
  for(let i=0;i<8;i++){
    const s=side==='L'?-1:1;
    const p=new THREE.Mesh(dustGeo,new THREE.MeshStandardMaterial({color:0xc9b6ff,roughness:1,transparent:true,opacity:.85}));
    p.position.set(s*(2.3+Math.random()*3.2),.2,-1.2+Math.random()*2.4);
    p.scale.setScalar(.6+Math.random()*.9);scene.add(p);
    dust.push({p,v:new THREE.Vector3(-s*(.02+Math.random()*.05),.02+Math.random()*.03,(Math.random()-.5)*.02),life:1});
  }
}
let last=performance.now();
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,(now-last)/1000)||0;last=now;
  const t=now/1000;
  const target=Math.max(-1.0,Math.min(.72,(sR-sL)*.34));
  vel+=(target-off)*.075;vel*=.82;off+=vel;
  shake*=.86;strainL*=.955;strainR*=.955;
  const tension=Math.min(1,Math.abs(sR-sL)/4);
  if(tension>.25&&Math.random()<tension*.25){
    const s=tension>.6?(Math.random()<.5?-1:1):(Math.random()<.5?-1:1);
    const p=new THREE.Mesh(dustGeo,new THREE.MeshStandardMaterial({color:0xd8c9ff,roughness:1,transparent:true,opacity:.5}));
    p.position.set(s*(2.0+Math.random()*3.0),.16,-1.0+Math.random()*2.0);
    p.scale.setScalar(.35+Math.random()*.5);scene.add(p);
    dust.push({p,v:new THREE.Vector3(-s*.01,.03+Math.random()*.02,0),life:.8});
  }
  const sag=.20*(1-tension)+.04;
  for(let i=0;i<15;i++){
    const u=i/14,x=-ROPE_X+off+u*ROPE_X*2;
    const vib=Math.sin(u*9+t*22)*.035*tension+Math.sin(u*22+t*40)*.012*Math.abs(vel);
    ropePts[i].set(x,ROPE_Y-Math.sin(Math.PI*u)*sag+vib,ROPE_Z+Math.sin(Math.PI*u)*.14);
  }
  ropePts[0].y=ROPE_Y;ropePts[14].y=ROPE_Y;
  ropeCurve=new THREE.CatmullRomCurve3(ropePts);
  ropeMesh.geometry.dispose();
  ropeMesh.geometry=new THREE.TubeGeometry(ropeCurve,48,.066,10,false);
  ropeCurve.getPoint(.012,_knotV);knots[0].position.copy(_knotV);
  ropeCurve.getPoint(.988,_knotV);knots[1].position.copy(_knotV);
  const mid=ropeCurve.getPoint(.5,new THREE.Vector3());
  flag.position.copy(mid).setY(mid.y-.55);
  const lead=sL>sR?1:sR>sL?-1:0;                 // 邊隊領先
  const leadCol=lead===0?0xc9a227:(lead>0?0xe23b32:0x2f7de0);
  flag.scale.x=(lead>0?-1:1)*FS;                  // A 在左：領先 A 就指向左
  const diff=sL-sR;                                            // 領先幅度越大，旗越靠近那一方
  const shift=diff===0?0:Math.sign(diff)*Math.min(2.6,.55+.70*Math.abs(diff));
  flag.position.x=mid.x-shift;                                 // A 在左：領先 A 就往左靠
  flag.rotation.z=Math.sin(t*3.4)*.02+vel*.06;                 // 保持垂直，只留微擺
  const heat=lead===0?.30:.55+.40*Math.min(1,Math.abs(sR-sL)/3);
  cloth.material.color.setHex(leadCol);
  ring.material.color.setHex(leadCol);ring.material.opacity=.55+heat*.45;
  ring.scale.setScalar(1+Math.sin(t*3.2)*.07+Math.min(.35,Math.abs(vel)*.5));
  beam.material.color.setHex(leadCol);beam.material.opacity=.05+heat*.13;

  ['L','R'].forEach(side=>{
    const sgn=side==='L'?1:-1,strain=side==='L'?strainL:strainR;
    const won=winSide===side,lost=winSide&&winSide!==side;
    teams[side].forEach((c,i)=>{
      c.mixer.timeScale=lost?.55:1;
      if(won&&!c.cheering){
        c.cheering=true;
        const a=c.cheerAction||c.atkAction;
        a.reset();a.setLoop(THREE.LoopRepeat,Infinity);a.crossFadeFrom(c.aIdle,.25,false).play();
      }
      if(!won&&c.cheering)c.cheering=false;
      const mine=side==='L'?sL:sR,theirs=side==='L'?sR:sL;
      const drag=mine<theirs?.88:1;   /* 輸緊嘅一邊被拖，跟得鬆少少 */
      const px=c.home.x+off*drag;
      const flyY=(c.cls.fly||0)+Math.sin(t*2.2+c.phase)*.09;
      c.root.position.set(px,flyY,c.home.z+.20);
// ----
      c.root.rotation.z=sgn*(-(strain*.05))+(lost?-.12:0);
// ----
const heave=Math.sin(t*3.2+c.phase)*(.03+tension*.06);
// ----
      c.mixer.update(dt);
      c.model.rotation.x=(side==='L'?-1:1)*(.30+strain*.20+heave*1.2)+(side==='L'?-1:1)*c.jolt*.17;
      c.model.position.y=-.10*(.4+Math.min(1,tension))-Math.abs(c.jolt)*.05;
      c.jolt*=.90;
      if(c.wings)c.wings.rotation.y=t*1.9;
      if(!won){gripRope(c,px,side);braceLegs(c,px,side);}
    });
  });
// ----
  orbs.forEach((o,i)=>{o.o.position.y+=Math.sin(t*1.6+o.ph)*.004;
    o.o.material.emissiveIntensity=1.6+Math.sin(t*3+i)*.8;});
  rune.material.emissiveIntensity=1.2+Math.sin(t*2.2)*.5;
  crowd.forEach((c,i)=>{const e=(c.side==='L'?strainL:strainR);
    c.g.position.y=Math.abs(Math.sin(t*3.4+c.ph))*(.02+e*.14);
    c.g.rotation.y=c.yaw+Math.sin(t*1.1+c.ph)*.10;
    if(c.mixer)c.mixer.update(dt);
    c.g.rotation.y=Math.sin(t*1.2+c.ph)*.25;});
  fx.forEach(f=>{
    if(f.kind==='beam'){f.m.material.opacity=f.base*(.7+.3*Math.sin(t*2.2+f.ph));}
    else if(f.kind==='penn'){f.m.rotation.y=Math.sin(t*4.1+f.ph)*.55;}
    else{f.m.rotation.y=Math.sin(t*1.5+f.ph)*.08;}
  });
  braziers.forEach(b=>{
    const fl=.86+Math.sin(t*11+b.ph)*.1+Math.sin(t*23.7+b.ph)*.05;
    b.flame.scale.set(1,fl,1);
    b.flame.material.emissiveIntensity=1.9+fl*.9;
    b.L.intensity=.85+fl*.55;
  });
  vsPillar.material.opacity=.22+.12*Math.sin(t*2.6);
  for(let i=dust.length-1;i>=0;i--){
    const d=dust[i];d.life-=dt*1.1;
    d.p.position.add(d.v);d.p.scale.multiplyScalar(1.012);
    d.p.material.opacity=Math.max(0,d.life)*.85;
    if(d.life<=0){scene.remove(d.p);d.p.material.dispose();dust.splice(i,1);}
  }
  const push=Math.min(.55,Math.abs(vel)*1.6);
  camera.position.set(camBase.x+(Math.random()-.5)*shake*.16,camBase.y+(Math.random()-.5)*shake*.1,camBase.z-push);
  camera.lookAt(camLook);
  renderer.render(scene,camera);
}
function fit(){
// ----
const stage=document.getElementById('stage');
  stage.style.width='';
  const r0=mount.getBoundingClientRect();
  const want=Math.round(Math.max(240,r0.height)*(window.innerWidth>=2300?3.0:2.4));
  if(r0.width>want)stage.style.width=want+'px';
  const r=mount.getBoundingClientRect();
  const w=Math.max(240,Math.round(r.width)),h=Math.max(150,Math.round(r.height));
// ----
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,1800/w));  // 大屏（4K 黑板）封頂 1800 寬渲染，遠處睇唔出分別但慳一半 GPU
renderer.setSize(w,h,true);
  const a=w/h;
  camera.aspect=a;camera.updateProjectionMatrix();
// ----
const d=(6.5/2)/Math.tan(camera.fov*Math.PI/360);
// ----
camBase.set(0,3.05*d/8.9,d);
  camLook.y=1.25*d/8.9;
}
addEventListener('resize',fit);setTimeout(fit,0);setTimeout(fit,250);fit();
if(window.ResizeObserver)new ResizeObserver(fit).observe(mount);

// ----
const pickEl=document.getElementById('pick');
const gridEl=document.getElementById('pickgrid');
const pvHost=document.getElementById('pvhost');
const pvName=document.getElementById('pvname');
let pvOn=true;
const picks={L:null,R:null};
let step='L';
let pr=null,ps=null,pc=null,pm=null,pAngle=0,pRoot=null;
function initPreview(){
  pr=new THREE.WebGLRenderer({antialias:true,alpha:true});
  pr.setPixelRatio(Math.min(devicePixelRatio||1,2));
  pr.setSize(pvHost.clientWidth,Math.max(200,pvHost.clientHeight),false);
  if('outputEncoding' in pr)pr.outputEncoding=THREE.sRGBEncoding;
  pvHost.appendChild(pr.domElement);
  ps=new THREE.Scene();
  ps.add(new THREE.HemisphereLight(0xffe9c9,0x3a2a5a,.85));
  const dl=new THREE.DirectionalLight(0xffffff,1.25);dl.position.set(2,5,4);ps.add(dl);
  const dl2=new THREE.DirectionalLight(0x9fd0ff,.55);dl2.position.set(-3,2,-3);ps.add(dl2);
  pc=new THREE.PerspectiveCamera(30,pvHost.clientWidth/Math.max(1,pvHost.clientHeight),.1,60);
  pc.position.set(0,1.32,4.95);pc.lookAt(0,1.12,0);
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.34,.14,40),new THREE.MeshStandardMaterial({color:0x2e2557,roughness:.9}));
  disc.position.y=-.1;ps.add(disc);
  const halo=new THREE.Mesh(new THREE.TorusGeometry(1.55,.035,6,56),new THREE.MeshStandardMaterial({color:0x9fe8ff,emissive:0x4fd3ff,emissiveIntensity:2}));
  halo.rotation.x=Math.PI/2;halo.position.y=.02;ps.add(halo);
}
function showPreview(id){
  if(!GLB.hero_anim)return;
  if(!pr)initPreview();
  const cls=getHero(id);
  if(pRoot){ps.remove(pRoot);pRoot=null;}
  if(pm){pm.stopAllAction();pm=null;}
  const src=GLB[cls.model]||GLB.hero_anim;
  const root=THREE.SkeletonUtils.clone(src.scene);
  tintModel(root,cls.tint);
  hideProps(root,cls);
  const box=visBox(root),sz=new THREE.Vector3();box.getSize(sz);
  const scale=fitScale(cls,sz);
  root.scale.setScalar(scale);
  groundModel(root,box,scale);
  root.position.y+=cls.fly||0;
  if(cls.halo)addWings(root,0xffb0ea,cls.h+0.04);
  addHair(root,cls);addDress(root,cls);addMonster(root,cls);
  if(!(GLB[cls.model]&&GLB[cls.model].animations.length))relaxPose({model:root});
  ps.add(root);pRoot=root;
  // ---- 鏡頭按實際身高自動取景（避免頭／腳被切）
  const bb=new THREE.Box3().setFromObject(root);
  const hh=Math.max(.6,bb.max.y-bb.min.y),cy=(bb.max.y+bb.min.y)/2;
  const dist=Math.max(3.0,(hh*.58)/Math.tan(pc.fov*Math.PI/360));
  pc.position.set(0,cy+hh*.12,dist);pc.lookAt(0,cy,0);pc.updateProjectionMatrix();
// ----
  const clips=GLB[cls.model].animations.length?GLB[cls.model].animations:GLB.hero_anim.animations;
  pm=new THREE.AnimationMixer(root);
  const idle=clipOf(clips,/Idle$/)||clips[0];
  if(idle)pm.clipAction(idle).play();
  pvName.textContent=cls.emoji+' '+_hn(cls);
  pr.render(ps,pc);
}
function updateBar(){
  const tip=document.getElementById('pbarTip');if(!tip)return;
  const nm=id=>{const h=getHero(id);return id&&h?h.emoji+' '+_hn(h):'\u2014\u2014';};
  tip.innerHTML=i18('A：','A: ')+'<b>'+nm(picks.L)+'</b>'+i18('　B：','  B: ')+'<b>'+nm(picks.R)+'</b>';
  updateStandoff();
}
function updateStandoff(){
  const fill=(el,id,side)=>{
    if(!el)return;
    const h=id?getHero(id):null;
    el.classList.toggle('got',!!h);
    el.classList.toggle('act',step===side);
    const f=el.querySelector('.sdface'),n=el.querySelector('.sdname'),bl=el.querySelector('.sdblurb');
    if(f){f.textContent=h?h.emoji:'?';if(h&&f.dataset.last!==id){f.dataset.last=id||'';f.classList.remove('pop');void f.offsetWidth;f.classList.add('pop');}}
    if(n)n.textContent=h?_hn(h):(step===side?i18('等你揀！','Your pick!'):i18('未揀','Not picked'));
    if(bl)bl.textContent=h?_hb(h):'';
  };
  fill(document.getElementById('sdA'),picks.L,'L');
  fill(document.getElementById('sdB'),picks.R,'R');
  const r=document.getElementById('sdRound');
  if(r)r.textContent=(picks.L&&picks.R)?i18('兩隊就緒！','Both ready!'):i18('第 ','Team ')+(step==='L'?'1':'2')+i18(' / 2 隊',' of 2');
}
function selectHero(id){
  if(!getHero(id))return;
  picks[step]=id;
  updateBar();
  [...gridEl.children].forEach(b=>b.classList.toggle('on',b.dataset.id===id));
  showPreview(id);
}
// ----
function setStep(s){
  step=s;
  const T=(id,v)=>document.getElementById(id)&&(document.getElementById(id).textContent=v);
  T('pickTitle', s==='L' ? i18('🛡️ Team A（紅）揀自己嘅英雄','🛡️ Team A (red) — pick your hero')
                        : i18('⚔️ Team B（藍）揀自己嘅英雄','⚔️ Team B (blue) — pick your hero'));
  const pt=document.getElementById('pvteam');
  if(pt){pt.textContent = s==='L' ? i18('🛡️ Team A 英雄','🛡️ Team A hero') : i18('⚔️ Team B 英雄','⚔️ Team B hero');
         pt.className = s==='L' ? 'tL' : 'tR';}
  T('gobtn', s==='L' ? i18('Team B 揀人 →','Team B picks →') : i18('開始拔河 →','Start! →'));
  updateBar();
  const bb=document.getElementById('backbtn');if(bb)bb.style.display=s==='L'?'none':'inline-block';
  selectHero(picks[s]||(s==='L'?'knight':'sk_warr'));
}
window.openBank=function(){
  const a=document.getElementById('adminPage');
  if(a)a.classList.add('on');
  const rb=document.getElementById('retbtn');if(rb)rb.style.display='none';
  window.scrollTo(0,0);
  if(typeof listQ==='function')listQ();
  if(typeof qPrev==='function')qPrev();
};
window.closeAdmin=function(){
  const a=document.getElementById('adminPage');if(a)a.classList.remove('on');
  window.backToPick();
};
window.backToPick=function(){if(window.musicStop)try{musicStop();}catch(e){}
  const rb=document.getElementById('retbtn');if(rb)rb.style.display='none';
  pickEl.classList.remove('gone');document.body.classList.remove('game');pvOn=true;
  window.scrollTo(0,0);
  if(pr){fitPreviewBox();pr.render(ps,pc);}
};
// 左上角 logo = 回首頁（揀英雄），並清走上一局殘留嘅訊息／計時
window.logoHome=function(){
  if(typeof stopTimer==='function'){stopTimer('L');stopTimer('R');}
  const m=document.getElementById('msg');
  if(m){m.textContent='';m.classList.remove('win');m.classList.remove('lose');}
  window.backToPick();
  setStep('L');
};
// 開賽倒數：3 → 2 → 1 → 開場哨 → 計時開始
function countdown3(cb){
  const ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(circle at 50% 42%,#1b1136f2,#05040ff8);';
  const num=document.createElement('div');
  num.style.cssText='font-size:min(40vh,340px);font-weight:900;line-height:1;color:#ffd166;text-shadow:0 0 60px #ffd16699,0 10px 0 #8a5300;';
  const lab=document.createElement('div');
  lab.style.cssText='margin-top:10px;font-size:min(5.5vh,36px);font-weight:900;letter-spacing:3px;color:#ffe9a8;';
  ov.appendChild(num);ov.appendChild(lab);document.body.appendChild(ov);
  let n=3;
  const pop=(el,frames,ms)=>el.animate&&el.animate(frames,{duration:ms,easing:'ease-out'});
  (function tick(){
    if(n>0){
      num.textContent=n;lab.textContent=i18('預備…','Ready…');
      num.style.color=n===1?'#ff9f43':'#ffd166';
      pop(num,[{transform:'scale(1.6)',opacity:0},{transform:'scale(1)',opacity:1},{transform:'scale(.86)',opacity:.92}],820);
      if(window.beep)beep(520,.12); else if(typeof beep==='function')beep(520,.12);
      n--;setTimeout(tick,850);
    }else{
      num.textContent=i18('開始！','GO!');num.style.color='#7ef29d';
      lab.textContent=i18('計時開始','Timer starts');
      pop(num,[{transform:'scale(.55)'},{transform:'scale(1.15)'}],240);
      if(window.whistle)window.whistle();
      setTimeout(()=>{
        if(ov.animate)ov.animate([{opacity:1},{opacity:0}],{duration:320});
        setTimeout(()=>{ov.remove();cb&&cb();},330);
      },380);
    }
  })();
}
window.countdown3=countdown3;
function startNow(){
  const rb0=document.getElementById('retbtn');if(rb0)rb0.style.display='none';
  pvOn=false;pickEl.classList.add('gone');document.body.classList.add('game');window.scrollTo(0,0);
  buildTeams(picks.L||'knight',picks.R||'sk_warr');
  const go=()=>{if(typeof reset==='function')reset();else setTimeout(()=>{},0);};
  let tl=0;try{tl=+TLIMIT||0;}catch(e){}
  if(tl>0){
    ['L','R'].forEach(sd=>{try{stopTimer(sd);}catch(e){}
      const cq=document.getElementById(sd==='L'?'qL':'qR'),oq=document.getElementById(sd==='L'?'oL':'oR');
      if(cq)cq.textContent='';if(oq)oq.innerHTML='';});
    countdown3(()=>{if(window.musicStart)try{musicStart();}catch(e){}go();});
  } else setTimeout(()=>{if(window.musicStart)try{musicStart();}catch(e){}go();},200);
}
function fitPreviewBox(){
  const w=pvHost.clientWidth,h=pvHost.clientHeight;
  if(!w||!h)return;
  const dpr=pr.getPixelRatio();
  if(pr.domElement.width!==Math.round(w*dpr)||pr.domElement.height!==Math.round(h*dpr)){
    pr.setSize(w,h,false);pc.aspect=w/h;pc.updateProjectionMatrix();}
}
function previewLoop(){
  requestAnimationFrame(previewLoop);
  if(!pvOn||!pr)return;
  fitPreviewBox();
  pAngle+=.016;
  if(pRoot)pRoot.rotation.y=Math.sin(pAngle*.85)*.42;
  if(pm)pm.update(.016);
  pr.render(ps,pc);
}
function buildCards(){
  gridEl.innerHTML='';
  HEROES.forEach(h=>{
  const b=document.createElement('button');
  b.className='pcard';b.dataset.id=h.id;
  b.innerHTML='<span class="pe">'+h.emoji+'</span><b>'+_hn(h)+'</b><small>'+_hb(h)+'</small>';
  b.onclick=()=>selectHero(h.id);
  gridEl.appendChild(b);
  });
}
buildCards();
window.rebuildPickCards=function(){buildCards();updateBar();updateTags();setStep(step);};
document.getElementById('gobtn').onclick=()=>{ if(step==='L')setStep('R'); else startNow(); };
document.getElementById('backbtn').onclick=()=>setStep('L');
// ----
loadAll().then(()=>{
  buildCrowd();
  pvHost.innerHTML='';
  setStep('L');
  previewLoop();
  buildTeams('knight','sk_warr');
}).catch(err=>{
// ----
});
requestAnimationFrame(loop);
// ----
['◆','◆','◆'].forEach((c,i)=>{const d=document.createElement('div');d.className='cloud';d.textContent=c;d.style.top=(20+i*40)+'px';d.style.animationDuration=(26+i*12)+'s';d.style.animationDelay=(-i*9)+'s';document.body.appendChild(d);});
document.getElementById('topic').onchange=reset;listQ();reset();
window.pickInfo=function(side){const c=getHero(picks[side]);return c?{emoji:c.emoji,name:_hn(c)}:null;};
window.pickHero=selectHero;window.pickStep=setStep;window.startHeroGame=startNow;
window.__t=teams;  // debug
window.__step=(k=1)=>{for(let i=0;i<k;i++)loop(performance.now()+i*16);};  // headless rAF paused
window.__dbg={scene,camera,renderer,THREE};

