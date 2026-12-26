/* 페이지 맨 위의 빛: 부드러운 석고 결 위로 스튜디오 조명이 지나감. 화면 밖에서는 멈춤.
   WebGL 을 못 쓰는 기기에서는 css 의 그러데이션이 그대로 보임 */
(() => {
  const M = MOTION.light, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;uniform vec2 size;uniform vec2 lamp;uniform float depth;
  float fold(float x){float s=.5+.5*sin(x);return s*s*(3.-2.*s);}
  float height(vec2 p){
    p.x+=.42*sin(p.y*.85+.4)+.10*sin(p.y*2.1+1.7);
    float a=fold(p.x*1.55+.5*sin(p.y*.6));
    float b=fold(p.x*3.3-p.y*.75+1.9)*.24;
    float c=sin(p.y*1.15-p.x*.55)*.22;
    return a*.92+b*smoothstep(.0,1.,a)+c;
  }
  float grain(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){
    vec2 uv=gl_FragCoord.xy/size.y; uv.x-=size.x/size.y; uv.x+=1.05; vec2 p=uv*2.35;
    float e=.012,h=height(p);
    vec3 n=normalize(vec3((h-height(p+vec2(e,0.)))/e*depth,(h-height(p+vec2(0.,e)))/e*depth,1.));
    vec3 l=normalize(vec3(lamp,.62));
    float d=dot(n,l),wrap=clamp((d+.28)/1.28,0.,1.);
    float sheen=pow(clamp(dot(n,normalize(l+vec3(0.,0.,1.))),0.,1.),22.)*.10;
    float shade=smoothstep(0.,1.,wrap)*.86+h*.10;
    vec3 dark=vec3(.655,.594,.552),mid=vec3(.888,.853,.820),lit=vec3(.985,.973,.958);
    vec3 c=mix(dark,mid,smoothstep(.0,.55,shade));c=mix(c,lit,smoothstep(.45,1.,shade));
    c+=sheen+(grain(gl_FragCoord.xy)-.5)*.012;
    gl_FragColor=vec4(c,1.);
  }`;
  document.querySelectorAll('canvas[data-light]').forEach(cv => {
    const gl = cv.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return cv.remove();
    const make = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return cv.remove();
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), size = U('size'), lamp = U('lamp'), depth = U('depth');
    let mx = 0, my = 0, x = 0, y = 0, on = false, id = 0;
    const draw = t => {
      x += (mx - x) * M.smooth; y += (my - y) * M.smooth;
      gl.uniform2f(lamp, -.62 + Math.sin(t / 1000 * M.speed * 2) * M.swing + x * M.mouse, .42 + Math.cos(t / 1000 * M.speed * 1.3) * .16 + y * M.mouse * .5);
      gl.uniform1f(depth, M.depth); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const fit = () => { const k = Math.min(devicePixelRatio || 1, 1.5) * .8; cv.width = Math.max(2, cv.clientWidth * k | 0); cv.height = Math.max(2, cv.clientHeight * k | 0); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(size, cv.width, cv.height); draw(performance.now()); };
    const loop = t => { if (!on) return; draw(t); id = requestAnimationFrame(loop); };
    new ResizeObserver(fit).observe(cv); fit(); cv.classList.add('on');
    if (calm) return;
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = .5 - e.clientY / innerHeight; }, { passive: true });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(id); if (on) id = requestAnimationFrame(loop); }).observe(cv);
  });
})();
