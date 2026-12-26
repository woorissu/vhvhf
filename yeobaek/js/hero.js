/* 첫 화면: 같은 얼굴을 앞빛과 옆빛으로 찍은 사진 두 장을 겹치고, 빛이 지나간 자리만 밝은 사진을 보여줌.
   눈 → (천이 지나감) → 옆모습의 코 → 윤곽 순으로 카메라가 다가감. 화면 밖에서는 멈춤 */
(() => {
  const H = MOTION.hero, box = $('#hero'), pin = $('.pin', box), cv = $('#stage'), ov = $('#lines'), says = $$('.say', box);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), step = (a, b, v) => ease(clamp((v - a) / (b - a))), mix = (a, b, t) => a + (b - a) * t;
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false }) || cv.getContext('webgl', { antialias: false, alpha: false }), two = gl && 'createSampler' in gl;
  if (!gl || calm) box.classList.add('still');
  if (!gl) { box.classList.add('nogl'); return; }
  const IMG = ['face-front', 'face-side', 'face-profile', 'silk'], R = .75 / .918; // 사진의 가로:세로 (별표가 있던 아래 8% 는 잘라 둠)

  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;
  uniform vec2 size;uniform vec4 front,side,back,veil,veil2;uniform float light,swap,hem,time,wave,veilOn,backOn;uniform sampler2D A,B,C,S;
  vec4 pick(sampler2D t,vec2 u){vec2 e=step(vec2(0.),u)*step(u,vec2(1.));return texture2D(t,clamp(u,0.,1.))*e.x*e.y;}
  float grain(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  vec4 cloth(vec4 r,vec2 p,float ph){vec2 u=(p-r.xy)/r.zw;
    u.y+=wave*(.030*sin(u.x*6.+time*.55+ph)+.014*sin(u.x*13.-time*.8+ph));u.x+=wave*.012*sin(u.y*7.+time*.5+ph);
    return pick(S,u);}
  void main(){
    vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y),q=p/size;float ar=size.x/size.y;
    // 벽: 창에서 들어온 빛이 얼굴의 빛과 같은 방향으로 움직임
    float k=(q.x-.5)*ar*.82+(q.y-.5)*.62,c=mix(.95,-.42,light);
    float shaft=smoothstep(c-.50,c-.06,k)*(1.-smoothstep(c+.62,c+1.25,k));
    float pane=1.-.16*smoothstep(.05,.0,abs(k-c-.26));
    vec3 col=mix(vec3(.776,.727,.683),vec3(.856,.817,.779),1.-q.y*.55);
    col=mix(col,vec3(.957,.938,.915),shaft*pane*.80);
    col=mix(col,vec3(.905,.876,.846),smoothstep(.62,.0,q.x)*.55*step(1.,ar));
    vec4 b=cloth(back,p,0.);col=mix(col,b.rgb+col*(1.-b.a),backOn*.85);
    // 정면: 빛이 지나간 자리만 밝은 사진. 밝은 면부터 먼저 열리게 옆빛 사진의 밝기를 함께 씀
    vec2 u=(p-front.xy)/front.zw;vec4 a=pick(A,u),d=pick(B,u);
    float lum=dot(d.rgb,vec3(.333))/max(d.a,.01),edge=mix(1.18,-.42,light);
    float m=smoothstep(edge-.20,edge+.24,u.x+(lum-.42)*.42);
    float sw=mix(swap,smoothstep(hem-.13,hem+.13,q.x+(q.y-.5)*.10),veilOn);vec4 f=mix(d,a,m);f.a=min(a.a,d.a);f.rgb*=f.a/max(mix(d.a,a.a,m),.004);
    float soft=smoothstep(.0,.07,u.x)*smoothstep(1.,.93,u.x);f*=soft*(1.-sw);
    col=f.rgb+col*(1.-f.a);
    vec2 v=(p-side.xy)/side.zw;vec4 g=pick(C,v)*sw;g*=smoothstep(1.,.95,v.x);col=g.rgb+col*(1.-g.a);
    vec4 w=cloth(veil2,p,4.)*veilOn;col=w.rgb+col*(1.-w.a);w=cloth(veil,p,2.)*veilOn;col=w.rgb*1.02+col*(1.-w.a);
    col+=(grain(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(col,1.);
  }`;
  const make = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { box.classList.add('still', 'nogl'); return; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['size', 'front', 'side', 'back', 'veil', 'veil2', 'hem', 'light', 'swap', 'time', 'wave', 'veilOn', 'backOn', 'A', 'B', 'C', 'S'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const load = (n, i) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (two) gl.generateMipmap(gl.TEXTURE_2D); [[gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(x => gl.texParameteri(gl.TEXTURE_2D, ...x)); gl.uniform1i(U['ABCS'[i]], i); ok(); }; im.onerror = no; im.src = `img/${n}.webp`; });

  /* 카메라: [사진의 어느 점(가로, 세로)을] [화면의 어디에(가로, 세로)] [얼마나 크게] */
  const CAM = { wide: [[.5, .37, .69, .505, 1.3], [.5, .363, .69, .48, 1.78], [.19, .42, .585, .50, 1.5], [.30, .565, .625, .53, 1.66]], tall: [[.5, .37, .5, .665, .86], [.5, .363, .5, .70, .98], [.19, .42, .25, .745, .9], [.30, .56, .33, .86, .9]] };
  const LINES = { // 가는 선: [장면, 사진, 점들, 곡선으로 이을지]
    lidL: [1, [[.342, .359], [.357, .348], [.381, .3435], [.407, .3485], [.426, .359], [.4385, .376]]], lidR: [1, [[.664, .359], [.642, .348], [.616, .3435], [.591, .3485], [.572, .359], [.5585, .374]]], eyes: [1, [[.255, .3625], [.745, .3625]]],
    nose: [2, [[.2445, .303], [.2435, .325], [.2335, .35], [.2215, .37], [.2075, .388], [.1905, .407], [.1808, .421], [.1835, .435], [.1965, .4465]]], jaw: [3, [[.2318, .553], [.2325, .575], [.2425, .5925], [.262, .602], [.293, .606], [.335, .6035], [.3795, .5955], [.435, .579], [.49, .554], [.537, .520], [.566, .480]]]
  };
  let W, Hh, dpr, tall, s = -1, goal = 0, mx = .5, mouse = .5, on = false, last = 0, ready = false, clock = 0, now = -1; const c2 = ov.getContext('2d');
  const fit = () => { W = cv.clientWidth; Hh = cv.clientHeight; tall = W / Hh < .95; dpr = Math.min(devicePixelRatio || 1, tall ? 2 : 1.6); for (const c of [cv, ov]) { c.width = W * dpr | 0; c.height = Hh * dpr | 0; } gl.viewport(0, 0, cv.width, cv.height); if (ready) draw(0); };
  const rect = i => { const a = CAM[tall ? 'tall' : 'wide'], n = Math.min(2, Math.floor(i)), k = i <= 0 ? a[0] : a[n].map((v, j) => mix(v, a[n + 1][j], i - n)), h = k[4] * Hh, w = h * .75; return [k[2] * W - k[0] * w, k[3] * Hh - k[1] * h, w, h]; };
  // 스크롤 위치 → 장면 번호. 장면마다 잠시 멈춤
  const scene = v => { const n = Math.floor(v), f = v - n; return n + step(1 - H.move, 1, f); };
  function draw(dt) {
    const px = v => v.map(x => x * dpr), cut = r => [r[0], r[1], r[2], r[3] * .918], at = scene(clamp(s, 0, 3));
    clock += dt; mouse += (mx - mouse) * (1 - Math.exp(-dt * 3));
    const idle = .24 + .17 * Math.sin(clock * H.sweep * 6.283 - 1.2) + (mouse - .5) * -H.mouse, open = step(.25, .95, s), light = mix(calm ? .34 : idle, 1, open);
    const swap = s > (H.silk.from + H.silk.to) / 2 ? 1 : 0, v = clamp((s - H.silk.from) / (H.silk.to - H.silk.from)), fr = rect(Math.min(at, 1) + Math.max(0, at - 1) * .12), sd = rect(Math.max(at, 2));
    const vh = Hh * (tall ? 1.9 : 2.1), vw = vh * 1.98, bh = Hh * (tall ? .5 : 1.02), bw = bh * 2.02, vx = mix(W * 1.02, -vw * 1.02, v);
    gl.uniform2f(U.size, cv.width, cv.height); gl.uniform4fv(U.front, px(cut(fr))); gl.uniform4fv(U.side, px(cut(sd)));
    gl.uniform4fv(U.back, px([W * (tall ? .5 : .95) - bw / 2 - at * W * .05, Hh * (tall ? .52 : .13), bw, bh])); gl.uniform4fv(U.veil, px([vx, Hh * .5 - vh * .52, vw, vh])); gl.uniform4fv(U.veil2, px([vx + vw * .97, Hh * .56 + vh * .5, -vw * .94, -vh])); gl.uniform1f(U.hem, (vx + vw * .5) / W);
    gl.uniform1f(U.light, light); gl.uniform1f(U.swap, swap); gl.uniform1f(U.time, clock); gl.uniform1f(U.wave, H.wave); gl.uniform1f(U.veilOn, v > 0 && v < 1 ? 1 : 0); gl.uniform1f(U.backOn, 1 - step(.3, .9, s));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // 가는 선
    c2.clearRect(0, 0, ov.width, ov.height); c2.lineWidth = 1.15 * dpr; c2.lineCap = 'round'; c2.strokeStyle = c2.fillStyle = '#fffaf4';
    for (const [k, [n, p]] of Object.entries(LINES)) {
      const g = step(n - .16, n + .12, s), out = n < 3 ? 1 - step(n + .26, n + .46, s) : 1; if (g <= 0 || out <= 0) continue;
      const r = n === 1 ? fr : sd, xy = p.map(q => [(r[0] + q[0] * r[2]) * dpr, (r[1] + q[1] * r[3]) * dpr]), len = xy.map((q, i) => i ? Math.hypot(q[0] - xy[i - 1][0], q[1] - xy[i - 1][1]) : 0), all = len.reduce((a, b) => a + b, 0);
      c2.strokeStyle = c2.fillStyle = k === 'nose' ? '#7d5b49' : '#fffaf4'; c2.globalAlpha = out * (k === 'eyes' ? .45 : .95); c2.setLineDash([all * g, all * 2]); c2.beginPath(); c2.moveTo(...xy[0]);
      for (let i = 1; i < xy.length - 1; i++) c2.quadraticCurveTo(...xy[i], (xy[i][0] + xy[i + 1][0]) / 2, (xy[i][1] + xy[i + 1][1]) / 2); c2.lineTo(...xy.at(-1)); c2.stroke(); c2.setLineDash([]);
      if (k !== 'eyes') for (const [q, a] of [[xy[0], g * 4], [xy.at(-1), g * 4 - 3]]) { c2.globalAlpha = out * clamp(a); c2.beginPath(); c2.arc(...q, 2.6 * dpr, 0, 7); c2.fill(); }
    }
    c2.globalAlpha = 1;
    // 글
    const n = Math.round(clamp(s, 0, 3) + .06); if (!calm && n !== now) { now = n; says.forEach((e, i) => { e.classList.toggle('on', i === n); e.inert = i !== n; }); }
  }
  const read = () => { goal = clamp((scrollY - box.offsetTop) / (box.offsetHeight - innerHeight)) * 3.25; };
  const loop = t => { if (!on) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; s = s < 0 ? goal : s + (goal - s) * (1 - Math.exp(-dt * H.smooth)); draw(dt); requestAnimationFrame(loop); };
  Promise.all(IMG.map(load)).then(() => {
    ready = true; read(); s = calm ? 0 : goal; fit(); box.classList.add('lit'); new ResizeObserver(() => { read(); fit(); }).observe(pin);
    if (calm) return;
    addEventListener('scroll', read, { passive: true }); addEventListener('pointermove', e => { mx = e.clientX / innerWidth; }, { passive: true });
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(loop); } }).observe(pin);
    // 미리보기 촬영용: 장면과 시각을 직접 정함
    window.heroFrame = (scene, sec) => { on = false; s = scene; clock = sec; draw(0); };
  }).catch(() => box.classList.add('still', 'nogl'));
})();
