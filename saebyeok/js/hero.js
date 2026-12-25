/* 첫 화면: 레이어 무대와 걷는 변호사 */
(()=>{
const hero=$('#hero'),world=$('#world'),el={sky:$('#sky'),city:$('#city'),haze:$('#haze'),bridge:$('#bridge'),walker:$('#walker'),cells:$('#cells'),veil:$('#veil'),copy:$('#copy'),next:$('#next')},mist=[...document.querySelectorAll('.mist')];
const ease=t=>1-(1-t)**4,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
let vw,vh,W,H,size;
function fit(){
  vw=hero.clientWidth;vh=$('.pin').clientHeight;const tall=vw<vh*.9;
  H=tall?vh*.86:Math.max(vh,vw*1.1*9/16);W=H*16/9;
  world.style.setProperty('--w',W+'px');world.style.setProperty('--h',H+'px');size=H*.392*5/9;
}
// 걸음 하나하나가 바닥에 붙어 보이도록, 두 걸음에 나아가는 거리를 그림에서 잰 값으로 맞춤
const STRIDE=.2128*9/16,CELLS=24;
let time=0,x=M.walk.start,step=0,pause=0,cam=null,mx=0,my=0,tx=0,ty=0;
function draw(dt){
  time+=dt;
  const top=-hero.getBoundingClientRect().top,s=calm?0:clamp(top/(hero.offsetHeight-vh)),L=M.leave,D=M.depth;
  const half=size/2/W;
  if(calm)x=.66;
  else if(pause>0){if((pause-=dt)<=0)x=-half*1.2}
  else{x+=STRIDE*dt/M.walk.stepSeconds;step+=dt/M.walk.stepSeconds;if(x>1+half*1.2)pause=M.walk.rest}
  // 카메라: 걷는 사람을 화면 오른쪽 3분의 1쯤에 두고 천천히 따라감
  const room=W-vw,aim=clamp(((pause>0?0:x)*W-vw*(vw<vh*.9?.5:.62))/room)*room;
  cam=cam===null?aim:cam+(aim-cam)*(1-Math.exp(-dt*(pause>0||aim<cam?M.camera.back:M.camera.follow)));
  const k=1-Math.exp(-dt*3);mx+=(tx-mx)*k;my+=(ty-my)*k;
  const i=calm?1:ease(clamp(time/M.intro.seconds)),o=1-i,g=smooth(0,1,s);
  const put=(e,px,py,z=1)=>e.style.transform=`translate3d(${px.toFixed(2)}px,${py.toFixed(2)}px,0) scale(${z.toFixed(4)})`;
  put(el.sky,-cam*D.sky*.2-mx*M.mouse.sky,-my*M.mouse.sky-g*vh*.02,1.01+o*M.intro.zoom*.4);
  const cy=o*M.intro.cityRise*vh+g*L.cityDown*vh-my*M.mouse.city*.4,z=1+o*M.intro.zoom+g*L.zoom;
  put(el.city,-cam*D.city-mx*M.mouse.city,cy,z);
  el.haze.style.transform=`translate3d(0,${cy.toFixed(2)}px,0)`;
  const by=o*M.intro.cityRise*vh*1.6+g*L.bridgeDown*vh-my*M.mouse.bridge*.25,bx=-cam*D.bridge-mx*M.mouse.bridge;
  put(el.bridge,bx,by);
  put(el.walker,bx+x*W-size*.475,by);
  const c=calm?6:Math.floor(step*CELLS)%CELLS;
  el.cells.style.transform=`translate(${-(c%6)*100/6}%,${-Math.floor(c/6)*25}%)`;
  mist.forEach((e,n)=>{const m=M.mist[n],d=[D.city,(D.city+1)/2,D.front][n];
    put(e,-cam*d*.9+Math.sin(time*6.283/m.seconds+n*2.1)*m.drift*vw+(n%2?1:-1)*o*vw*.06,by*.5-g*L.mistUp*vh*[.55,.8,1][n],1+g*.5);
    e.style.opacity=clamp(m.opacity*(1+o*.4)+g*.4)});
  el.veil.style.opacity=calm?0:Math.max(smooth(.42,.86,s),o*.55);
  if(!calm){
    put(el.copy,0,-g*L.titleUp*vh);el.copy.style.opacity=1-smooth(.18,.5,s);el.copy.style.visibility=s>.52?'hidden':'';
    const n=smooth(.62,.92,s);el.next.style.opacity=n;put(el.next,0,(1-n)*vh*.05);
  }
}
let last=0,seen=true,raf=0,film=false;
const loop=t=>{raf=0;if(!seen||document.hidden||film)return;draw(Math.min(.05,(t-last)/1000||.016));last=t;raf=requestAnimationFrame(loop)};
const go=()=>{if(calm){draw(.016);return}if(!raf&&seen&&!document.hidden&&!film){last=performance.now();raf=requestAnimationFrame(loop)}};
addEventListener('resize',()=>{fit();cam=null;draw(0)});
document.addEventListener('visibilitychange',go);
new IntersectionObserver(e=>{seen=e[0].isIntersecting;go()}).observe(hero);   // 화면에 보일 때만 움직임
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});
fit();draw(0);
Promise.all([...document.querySelectorAll('.pin img')].map(i=>i.decode().catch(()=>{}))).then(()=>{time=0;go();window.__film=n=>{film=true;for(let i=0;i<n;i++)draw(1/60)}});
})();
