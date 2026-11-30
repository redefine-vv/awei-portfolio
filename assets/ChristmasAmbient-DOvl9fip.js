import{D as e,E as t,S as n,T as r,_ as i,b as a,c as o,d as s,i as c,o as l,s as u,u as d,v as f,w as p,y as m}from"./index-CHtxTTZ4.js";var h=[`data-renderer`,`data-still`,`data-playing`],g={key:0,class:`ambient-fallback`},_=[`src`],v=`
  precision highp float;
  varying vec2 artworkUv;
  uniform sampler2D artwork;
  uniform float time;
  const vec2 size = vec2(1672.0, 941.0);

  float softOval(vec2 p, vec2 center, vec2 radius) {
    return 1.0 - smoothstep(0.47, 1.0, length((p - center) / radius));
  }

  float distanceToArm(vec2 p) {
    vec2 shoulder = vec2(851.0, 812.0);
    vec2 arm = vec2(881.0, 744.0) - shoulder;
    float reach = clamp(dot(p - shoulder, arm) / dot(arm, arm), 0.0, 1.0);
    return distance(p, shoulder + arm * reach);
  }

  float randomCell(vec2 cell) {
    return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
  }

  float smallGesture(float seconds, float period, float phase) {
    float cycle = fract(seconds / period + phase);
    return smoothstep(0.18, 0.39, cycle) * (1.0 - smoothstep(0.46, 0.72, cycle));
  }

  float flameTongue(vec2 p, vec2 root, float height, float width, float phase) {
    float above = root.y - p.y;
    float progress = clamp(above / height, 0.0, 1.0);
    float bend = sin(phase + progress * 4.1) * progress * 13.0;
    float taper = width * (1.0 - progress) + 0.8;
    float edge = 1.0 - smoothstep(0.25, 1.0, abs(p.x - root.x - bend) / taper);
    return edge * smoothstep(-5.0, 1.0, above) * (1.0 - smoothstep(0.78, 1.0, progress));
  }

  void main() {
    vec2 p = artworkUv * size;
    bool diners = p.x > 727.0 && p.x < 1051.0 && p.y > 715.0 && p.y < 874.0;
    bool tree = p.x > 845.0 && p.x < 1520.0 && p.y > 40.0 && p.y < 829.0;
    bool fire = p.x > 633.0 && p.x < 770.0 && p.y > 734.0 && p.y < 885.0;

    if (!(diners || tree || fire)) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec2 shift = vec2(0.0);
    float coverage = 0.0;
    vec2 treeShift = vec2(0.0);

    // 四个小人各自偶尔点头，其余时间停在原姿势。挥鸡腿时让手臂绕着肩膀轻轻抬起。
    if (diners) {
      float brownHat = softOval(p, vec2(778.0, 792.0), vec2(40.0, 45.0)) * (1.0 - smoothstep(804.0, 823.0, p.y));
      float redHat = softOval(p, vec2(835.0, 782.0), vec2(36.0, 44.0)) * (1.0 - smoothstep(798.0, 821.0, p.y));
      float creamHat = softOval(p, vec2(941.0, 791.0), vec2(35.0, 40.0)) * (1.0 - smoothstep(805.0, 826.0, p.y));
      float greenHat = softOval(p, vec2(995.0, 808.0), vec2(40.0, 42.0)) * (1.0 - smoothstep(820.0, 840.0, p.y));
      float reach = 1.0 - smoothstep(742.0, 817.0, p.y);
      float raisedArm = (1.0 - smoothstep(8.0, 20.0, distanceToArm(p))) * reach;

      float brownNod = smallGesture(time, 8.8, 0.31);
      float redNod = smallGesture(time, 9.9, 0.17);
      float creamNod = smallGesture(time, 10.8, 0.86);
      float greenNod = smallGesture(time, 7.7, 0.58);
      float wave = smallGesture(time, 9.9, 0.20);

      shift += brownHat * brownNod * vec2(1.8, 1.8);
      shift += redHat * redNod * vec2(1.55, -1.8);
      shift += creamHat * creamNod * vec2(-2.25, 1.5);
      shift += greenHat * greenNod * vec2(-1.6, 2.1);
      shift += raisedArm * wave * vec2(6.9, -3.1);
      float headMovement = max(max(brownHat * brownNod, redHat * redNod), max(creamHat * creamNod, greenHat * greenNod));
      coverage = max(coverage, max(headMovement, raisedArm * wave));
    }

    // 树冠随风缓慢摆动，越接近树根，移动幅度越小。
    if (tree) {
      float crown = 1.0 - smoothstep(112.0, 654.0, p.y);
      float span = mix(104.0, 274.0, clamp((p.y - 92.0) / 506.0, 0.0, 1.0));
      float treeMask = (1.0 - smoothstep(0.62, 1.0, abs(p.x - 1177.0) / span)) * smoothstep(40.0, 70.0, p.y);
      treeShift = treeMask * crown * vec2(
        sin(time * 0.83) * 12.7 + sin(time * 1.48 + p.y * 0.017) * 2.7,
        sin(time * 0.83 + 0.8) * 1.2
      );
      shift += treeShift;
      coverage = max(coverage, treeMask * crown);
    }

    // 压低火焰底部的变化，只有火苗顶端会被风拉长和吹偏。
    if (fire) {
      float flameArea = softOval(p, vec2(702.0, 835.0), vec2(39.0, 47.0));
      float flameTip = flameArea * (1.0 - smoothstep(821.0, 866.0, p.y));
      shift += flameTip * vec2(sin(time * 8.5 + p.y * 0.085) * 6.5, sin(time * 10.2 + p.x * 0.12) * 6.0);
      coverage = max(coverage, flameArea);
    }

    vec3 color = texture2D(artwork, (p - shift) / size).rgb;
    vec3 extraLight = vec3(0.0);

    if (tree) {
      float widthAtHeight = mix(82.0, 366.0, clamp((p.y - 117.0) / 700.0, 0.0, 1.0));
      float bulbArea = (1.0 - smoothstep(0.89, 1.0, abs(p.x - 1177.0) / widthAtHeight))
        * smoothstep(113.0, 159.0, p.y) * (1.0 - smoothstep(795.0, 828.0, p.y));
      // 树灯区域在右下方和人物有交叠，挡住交叠部分可让脸部的明暗保持稳定。
      bulbArea *= max(smoothstep(1018.0, 1065.0, p.x), 1.0 - smoothstep(712.0, 750.0, p.y));
      float bulb = smoothstep(0.49, 0.93, color.r) * smoothstep(0.15, 0.53, color.r - color.b) * bulbArea;
      float timing = randomCell(floor((p - treeShift) / 31.0));
      float twinkle = pow(0.5 + 0.5 * sin(time * (1.7 + timing * 1.6) + timing * 50.0), 5.0);
      float star = softOval(p, vec2(1176.0, 98.0) + treeShift, vec2(53.0, 48.0));
      float starPulse = (0.5 + 0.5 * sin(time * 1.65)) * star;
      color *= 1.0 - bulb * (0.16 - twinkle * 0.27);
      extraLight += vec3(0.20, 0.105, 0.031) * (bulb * twinkle + starPulse * 0.55);
      coverage = max(coverage, max(bulb * 2.0, star));
    }

    if (fire) {
      float tongueA = flameTongue(p, vec2(698.0, 861.0), 33.0 + sin(time * 10.4) * 10.0, 11.0, time * 7.9);
      float tongueB = flameTongue(p, vec2(709.0, 864.0), 41.0 + sin(time * 8.1 + 1.8) * 16.0, 10.0, time * 6.5);
      float tongueC = flameTongue(p, vec2(716.0, 864.0), 25.0 + sin(time * 12.0) * 11.0, 6.5, time * 9.4);
      float tongues = max(tongueA, max(tongueB, tongueC));
      float glow = softOval(p, vec2(702.0, 852.0), vec2(47.0, 35.0)) * (0.22 + sin(time * 8.3) * 0.05);
      float embers = 0.0;

      for (int i = 0; i < 9; i++) {
        float emberId = float(i);
        float age = fract(time * (0.33 + emberId * 0.016) + emberId * 0.173);
        vec2 ember = vec2(
          703.0 + sin(emberId * 13.37) * (9.0 + age * 19.0) + age * sin(time * 2.6 + emberId) * 8.0,
          851.0 - age * (63.0 + emberId * 5.3)
        );
        float emberRadius = 4.2 - age * 1.7;
        embers += (1.0 - smoothstep(0.5, emberRadius, distance(p, ember))) * sin(age * 3.14159);
      }

      extraLight += vec3(0.65, 0.31, 0.075) * (tongues * 0.68 + glow + embers * 0.72);
      coverage = max(coverage, max(tongues, max(glow, embers)));
    }

    // 蒙版边缘透明，画面允许继续使用网页里的原始插画作底色。
    color += (1.0 - color) * extraLight;
    gl_FragColor = vec4(color, clamp(coverage * 1.65, 0.0, 1.0));
  }
`,y=c({__name:`ChristmasAmbient`,props:{artwork:{type:Object,required:!0},reducedMotion:Boolean},setup(c){let y=c,b=y.artwork.currentSrc||y.artwork.src,x=p(null),S=p(`loading`),C=p(!1),w=p(!1),T=u(()=>C.value&&w.value&&!y.reducedMotion),E={left:.371,top:.038,width:.548,height:.912},D={left:`${E.left*100}%`,top:`${E.top*100}%`,width:`${E.width*100}%`,height:`${E.height*100}%`},O=[{name:`树冠`,center:`70.4% 22%`,radius:`17% 20%`,x:`.68%`,y:`.08%`,duration:`7.6s`,delay:`-1s`},{name:`棕帽`,center:`46.5% 84.1%`,radius:`2.6% 4.8%`,x:`.11%`,y:`.19%`,duration:`8.8s`,delay:`-2.7s`},{name:`红帽`,center:`49.9% 83.1%`,radius:`2.5% 4.5%`,x:`.09%`,y:`-.19%`,duration:`9.9s`,delay:`-1.7s`},{name:`米帽`,center:`56.3% 84.1%`,radius:`2.2% 4.1%`,x:`-.13%`,y:`.16%`,duration:`10.8s`,delay:`-9.3s`},{name:`绿帽`,center:`59.5% 85.9%`,radius:`2.5% 4.4%`,x:`-.1%`,y:`.22%`,duration:`7.7s`,delay:`-4.45s`},{name:`鸡腿`,center:`52.6% 80.1%`,radius:`1.85% 4.1%`,x:`.41%`,y:`-.33%`,duration:`9.9s`,delay:`-2s`}],k=`
  attribute vec2 position;
  varying vec2 artworkUv;

  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
    vec2 regionUv = vec2(position.x, -position.y) * 0.5 + 0.5;
    artworkUv = vec2(${E.left}, ${E.top})
      + regionUv * vec2(${E.width}, ${E.height});
  }
`,A,j,M,N,P,F,I,L,R=0,z=0,B=0;function V(e,t){let n=A.createShader(e);if(A.shaderSource(n,t),A.compileShader(n),!A.getShaderParameter(n,A.COMPILE_STATUS)){let e=A.getShaderInfoLog(n);throw A.deleteShader(n),Error(e)}return n}function H(){if(!T.value)return;let e=x.value,{width:t,height:n}=e.getBoundingClientRect();if(t<1||n<1)return;let r=Math.min(window.devicePixelRatio||1,t<430?1:1.25,850/t),i=Math.round(t*r),a=Math.round(n*r);(e.width!==i||e.height!==a)&&(e.width=i,e.height=a,A.viewport(0,0,i,a))}function U(e){R&&(B+=Math.min((e-R)/1e3,.05)),R=e,e-z>26&&(A.uniform1f(P,B),A.drawArrays(A.TRIANGLES,0,3),z=e),L=requestAnimationFrame(U)}function W(){L!==void 0&&cancelAnimationFrame(L),L=void 0,R=0}function G(){T.value?S.value===`loading`?y.artwork.complete&&y.artwork.naturalWidth&&Y():S.value===`webgl`&&L===void 0&&(H(),L=requestAnimationFrame(U)):W()}function K(){F?.disconnect(),F=void 0,A&&!A.isContextLost()&&(M&&A.deleteTexture(M),N&&A.deleteBuffer(N),j&&A.deleteProgram(j)),M=void 0,N=void 0,j=void 0}function q(e){e.preventDefault(),W(),K(),S.value=`fallback`}function J(){S.value=`loading`,G()}function Y(){if(A=x.value.getContext(`webgl`,{alpha:!0,antialias:!1,depth:!1,premultipliedAlpha:!1}),!A)S.value=`fallback`;else try{let e=V(A.VERTEX_SHADER,k),t=V(A.FRAGMENT_SHADER,v);if(j=A.createProgram(),A.attachShader(j,e),A.attachShader(j,t),A.linkProgram(j),A.deleteShader(e),A.deleteShader(t),!A.getProgramParameter(j,A.LINK_STATUS))throw Error(A.getProgramInfoLog(j));A.useProgram(j),N=A.createBuffer(),A.bindBuffer(A.ARRAY_BUFFER,N),A.bufferData(A.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),A.STATIC_DRAW);let n=A.getAttribLocation(j,`position`);A.enableVertexAttribArray(n),A.vertexAttribPointer(n,2,A.FLOAT,!1,0,0),M=A.createTexture(),A.bindTexture(A.TEXTURE_2D,M),A.texParameteri(A.TEXTURE_2D,A.TEXTURE_MIN_FILTER,A.LINEAR),A.texParameteri(A.TEXTURE_2D,A.TEXTURE_MAG_FILTER,A.LINEAR),A.texParameteri(A.TEXTURE_2D,A.TEXTURE_WRAP_S,A.CLAMP_TO_EDGE),A.texParameteri(A.TEXTURE_2D,A.TEXTURE_WRAP_T,A.CLAMP_TO_EDGE),A.texImage2D(A.TEXTURE_2D,0,A.RGBA,A.RGBA,A.UNSIGNED_BYTE,y.artwork),P=A.getUniformLocation(j,`time`),A.clearColor(0,0,0,0),F=new ResizeObserver(H),F.observe(x.value),S.value=`webgl`,G()}catch{K(),S.value=`fallback`}}function X(){w.value=document.visibilityState===`visible`}return n(T,G),i(()=>{X(),document.addEventListener(`visibilitychange`,X),`IntersectionObserver`in window?(I=new IntersectionObserver(([e])=>{C.value=e.isIntersecting&&e.intersectionRatio>0},{threshold:[0,.01]}),I.observe(x.value)):C.value=!0}),f(()=>{W(),I?.disconnect(),document.removeEventListener(`visibilitychange`,X),K()}),(n,i)=>(m(),s(`div`,{class:`christmas-ambient`,"data-renderer":S.value,"data-still":c.reducedMotion,"data-playing":T.value,"aria-hidden":`true`},[o(`canvas`,{ref_key:`canvas`,ref:x,class:`christmas-ambient-canvas`,style:D,onWebglcontextlost:q,onWebglcontextrestored:J},null,544),S.value===`fallback`&&!c.reducedMotion?(m(),s(`div`,g,[(m(),s(l,null,a(O,n=>o(`img`,{key:n.name,src:r(b),alt:``,class:t([`ambient-fallback-actor`,{"ambient-fallback-crown":n.name===`树冠`}]),style:e({"--focus":n.center,"--area":n.radius,"--x":n.x,"--y":n.y,"--cycle":n.duration,"--phase":n.delay})},null,14,_)),64)),i[0]||=o(`span`,{class:`ambient-fallback-star`},null,-1),i[1]||=o(`span`,{class:`ambient-fallback-flame`},null,-1),i[2]||=o(`span`,{class:`ambient-fallback-flame is-small`},null,-1)])):d(``,!0)],8,h))}},[[`__scopeId`,`data-v-703a3947`]]);export{y as default};