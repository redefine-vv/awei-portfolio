import{C as e,S as t,_ as n,a as r,b as i,c as a,d as o,f as s,g as c,h as l,i as u,l as d,m as f,n as p,o as m,p as h,r as g,s as _,t as v,u as y,v as b,x,y as S}from"./index-CXrQWOwK.js";var C=new URL(`christmas-night-ChZFgI5S.webp`,import.meta.url).href,w=[`data-renderer`,`data-still`,`data-playing`],T={key:0,class:`ambient-fallback`},E=[`src`],D=`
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
`,O=v({__name:`ChristmasAmbient`,props:{reducedMotion:Boolean},setup(e){let r=e,a=S(null),o=S(`loading`),c=S(!1),d=S(!1),v=g(()=>c.value&&d.value&&!r.reducedMotion),y={left:.371,top:.038,width:.548,height:.912},b={left:`${y.left*100}%`,top:`${y.top*100}%`,width:`${y.width*100}%`,height:`${y.height*100}%`},O=[{name:`树冠`,center:`70.4% 22%`,radius:`17% 20%`,x:`.68%`,y:`.08%`,duration:`7.6s`,delay:`-1s`},{name:`棕帽`,center:`46.5% 84.1%`,radius:`2.6% 4.8%`,x:`.11%`,y:`.19%`,duration:`8.8s`,delay:`-2.7s`},{name:`红帽`,center:`49.9% 83.1%`,radius:`2.5% 4.5%`,x:`.09%`,y:`-.19%`,duration:`9.9s`,delay:`-1.7s`},{name:`米帽`,center:`56.3% 84.1%`,radius:`2.2% 4.1%`,x:`-.13%`,y:`.16%`,duration:`10.8s`,delay:`-9.3s`},{name:`绿帽`,center:`59.5% 85.9%`,radius:`2.5% 4.4%`,x:`-.1%`,y:`.22%`,duration:`7.7s`,delay:`-4.45s`},{name:`鸡腿`,center:`52.6% 80.1%`,radius:`1.85% 4.1%`,x:`.41%`,y:`-.33%`,duration:`9.9s`,delay:`-2s`}],k=`
  attribute vec2 position;
  varying vec2 artworkUv;

  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
    vec2 regionUv = vec2(position.x, -position.y) * 0.5 + 0.5;
    artworkUv = vec2(${y.left}, ${y.top})
      + regionUv * vec2(${y.width}, ${y.height});
  }
`,A,j,M,N,P,F,I,L,R,z=0,B=0,V=0;function H(e,t){let n=j.createShader(e);if(j.shaderSource(n,t),j.compileShader(n),!j.getShaderParameter(n,j.COMPILE_STATUS)){let e=j.getShaderInfoLog(n);throw j.deleteShader(n),Error(e)}return n}function U(){if(!v.value)return;let e=a.value,{width:t,height:n}=e.getBoundingClientRect();if(t<1||n<1)return;let r=Math.min(window.devicePixelRatio||1,t<430?1:1.25,850/t),i=Math.round(t*r),o=Math.round(n*r);(e.width!==i||e.height!==o)&&(e.width=i,e.height=o,j.viewport(0,0,i,o))}function W(e){z&&(V+=Math.min((e-z)/1e3,.05)),z=e,e-B>26&&(j.uniform1f(F,V),j.drawArrays(j.TRIANGLES,0,3),B=e),R=requestAnimationFrame(W)}function G(){R!==void 0&&cancelAnimationFrame(R),R=void 0,z=0}function K(){v.value?o.value===`loading`?A?.naturalWidth?Z():A||Q():o.value===`webgl`&&R===void 0&&(U(),R=requestAnimationFrame(W)):G()}function q(){I?.disconnect(),I=void 0,j&&!j.isContextLost()&&(N&&j.deleteTexture(N),P&&j.deleteBuffer(P),M&&j.deleteProgram(M)),N=void 0,P=void 0,M=void 0}function J(e){e.preventDefault(),G(),q(),o.value=`fallback`}function Y(){o.value=`loading`,K()}function X(){o.value=`unavailable`}function Z(){if(j=a.value.getContext(`webgl`,{alpha:!0,antialias:!1,depth:!1,premultipliedAlpha:!1}),!j)o.value=`fallback`;else try{let e=H(j.VERTEX_SHADER,k),t=H(j.FRAGMENT_SHADER,D);if(M=j.createProgram(),j.attachShader(M,e),j.attachShader(M,t),j.linkProgram(M),j.deleteShader(e),j.deleteShader(t),!j.getProgramParameter(M,j.LINK_STATUS))throw Error(j.getProgramInfoLog(M));j.useProgram(M),P=j.createBuffer(),j.bindBuffer(j.ARRAY_BUFFER,P),j.bufferData(j.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),j.STATIC_DRAW);let n=j.getAttribLocation(M,`position`);j.enableVertexAttribArray(n),j.vertexAttribPointer(n,2,j.FLOAT,!1,0,0),N=j.createTexture(),j.bindTexture(j.TEXTURE_2D,N),j.texParameteri(j.TEXTURE_2D,j.TEXTURE_MIN_FILTER,j.LINEAR),j.texParameteri(j.TEXTURE_2D,j.TEXTURE_MAG_FILTER,j.LINEAR),j.texParameteri(j.TEXTURE_2D,j.TEXTURE_WRAP_S,j.CLAMP_TO_EDGE),j.texParameteri(j.TEXTURE_2D,j.TEXTURE_WRAP_T,j.CLAMP_TO_EDGE),j.texImage2D(j.TEXTURE_2D,0,j.RGBA,j.RGBA,j.UNSIGNED_BYTE,A),F=j.getUniformLocation(M,`time`),j.clearColor(0,0,0,0),I=new ResizeObserver(U),I.observe(a.value),o.value=`webgl`,K()}catch{q(),o.value=`fallback`}}function Q(){A=new Image,A.addEventListener(`load`,K,{once:!0}),A.addEventListener(`error`,X,{once:!0}),A.src=C}function $(){d.value=document.visibilityState===`visible`}return n(v,K),s(()=>{$(),document.addEventListener(`visibilitychange`,$),`IntersectionObserver`in window?(L=new IntersectionObserver(([e])=>{c.value=e.isIntersecting&&e.intersectionRatio>0},{threshold:[0,.01]}),L.observe(a.value)):c.value=!0}),h(()=>{G(),L?.disconnect(),document.removeEventListener(`visibilitychange`,$),A?.removeEventListener(`load`,K),A?.removeEventListener(`error`,X),q()}),(n,r)=>(f(),_(`div`,{class:`christmas-ambient`,"data-renderer":o.value,"data-still":e.reducedMotion,"data-playing":v.value,"aria-hidden":`true`},[u(`canvas`,{ref_key:`canvas`,ref:a,class:`christmas-ambient-canvas`,style:b,onWebglcontextlost:J,onWebglcontextrestored:Y},null,544),o.value===`fallback`&&!e.reducedMotion?(f(),_(`div`,T,[(f(),_(p,null,l(O,e=>u(`img`,{key:e.name,src:i(C),alt:``,class:x([`ambient-fallback-actor`,{"ambient-fallback-crown":e.name===`树冠`}]),style:t({"--focus":e.center,"--area":e.radius,"--x":e.x,"--y":e.y,"--cycle":e.duration,"--phase":e.delay})},null,14,E)),64)),r[0]||=u(`span`,{class:`ambient-fallback-star`},null,-1),r[1]||=u(`span`,{class:`ambient-fallback-flame`},null,-1),r[2]||=u(`span`,{class:`ambient-fallback-flame is-small`},null,-1)])):m(``,!0)],8,w))}},[[`__scopeId`,`data-v-25a614b4`]]),k=new URL(`santa-sleigh-DwFE0Xib.webp`,import.meta.url).href,A=[`data-ready`,`data-still`],j={class:`santa-flight`},M=[`src`],N=5200,P=3150,F=v({__name:`SantaFlyby`,props:{reducedMotion:Boolean},emits:[`finished`],setup(e,{emit:n}){let r=e,c=n,d=S(null),m=S(!1),g=Array.from({length:18},(e,t)=>{let n=.1+t*.042,r=Math.round(n*N),i=2870+t*31%9*102;return{endTime:r+i,style:{"--drop-progress":n,"--drop-delay":`${r}ms`,"--drop-duration":`${i}ms`,"--bill-scale":.82+t*3%7*.062,"--breeze":(t*67%23-10)/12,"--turn":`${t%2?34:-29}deg`,"--flutter-duration":`${1100+t*7%9*83}ms`,"--still-x":`${20+11*Math.floor(t/3)}%`,"--still-y":`${49+t*7%19}%`}}}),v=r.reducedMotion?g.filter((e,t)=>t%3==1):g,y=Math.max(...g.map(({endTime:e})=>e))+160,b,x=!1;async function C(){let e=d.value;if(!(m.value||x||!e?.naturalWidth)){try{await e.decode?.()}catch{if(!e.complete||!e.naturalWidth)return}m.value||x||(m.value=!0,await o(),x||(b=window.setTimeout(()=>c(`finished`),r.reducedMotion?P:y)))}}return s(C),h(()=>{x=!0,window.clearTimeout(b)}),(n,r)=>(f(),_(`div`,{class:`santa-sky`,"data-ready":m.value,"data-still":e.reducedMotion,style:t({"--flight-duration":`${N}ms`}),"aria-hidden":`true`},[u(`div`,j,[u(`img`,{ref_key:`sprite`,ref:d,class:`santa-sleigh`,src:i(k),width:`960`,height:`320`,fetchpriority:`high`,alt:``,draggable:`false`,onLoad:C,onError:r[0]||=e=>c(`finished`)},null,40,M)]),(f(!0),_(p,null,l(i(v),(e,n)=>(f(),_(`div`,{key:n,class:`santa-bill`,style:t(e.style)},[...r[1]||=[a(`<span class="santa-bill-paper" data-v-58c644fb><span class="bill-side bill-front" data-v-58c644fb><span class="bill-corner" data-v-58c644fb>100</span><span class="bill-portrait" data-v-58c644fb></span><span class="bill-denomination" data-v-58c644fb><small data-v-58c644fb>USD</small><strong data-v-58c644fb>$100</strong></span></span><span class="bill-side bill-back" data-v-58c644fb><span class="bill-corner" data-v-58c644fb>100</span><span class="bill-engraving" data-v-58c644fb></span><span class="bill-denomination" data-v-58c644fb><small data-v-58c644fb>USD</small><strong data-v-58c644fb>$100</strong></span></span></span>`,1)]],4))),128))],12,A))}},[[`__scopeId`,`data-v-58c644fb`]]),I={key:0,class:`skip-link`,href:`#christmas`},L={key:1,class:`site-header`},R={key:2,class:`christmas-navigation`,"aria-label":`返回上一级`},z=[`data-snow-active`],B={class:`christmas-artwork`},V={class:`snowfall`,"aria-hidden":`true`},H={class:`shell christmas-content`},U=[`aria-disabled`],W={class:`santa-announcement`,role:`status`},G=v({__name:`ChristmasPreview`,props:{embedded:Boolean},setup(n){let o=typeof window>`u`?null:window.matchMedia(`(prefers-reduced-motion: reduce)`),g=S(o?.matches??!1),v=S(null),w=S(!0),T=S(!0),E=S(!1),D=S(``),A,j;function M(e){g.value=e.matches,E.value&&K()}function N(){T.value=!document.hidden}s(()=>{o?.addEventListener(`change`,M),document.addEventListener(`visibilitychange`,N),N(),`IntersectionObserver`in window&&(j=new IntersectionObserver(([e])=>{w.value=e.isIntersecting}),j.observe(v.value))});function P(){A||(A=new Image,A.fetchPriority=`low`,A.src=k)}h(()=>{o?.removeEventListener(`change`,M),document.removeEventListener(`visibilitychange`,N),j?.disconnect(),A=void 0});function G(){if(E.value)return;let e=v.value,t=document.querySelector(`.site-header`)?.getBoundingClientRect().bottom??0;e&&e.getBoundingClientRect().top<t-1&&e.scrollIntoView({block:`start`,behavior:`instant`}),E.value=!0,D.value=g.value?`圣诞老人和美元纸钞出现在夜空。`:`圣诞老人正乘雪橇飞过夜空，洒下美元纸钞。`}function K(){E.value=!1,D.value=``}let q=Array.from({length:44},(e,t)=>{let n=t%4,r=17-n*2.8+t%5*1.1,i=(t*53+9)%97/97;return{"--x":`${(t*43+7)%101}%`,"--size":`${1.8+n*1.25}px`,"--drift":`${t*29%89-44}px`,"--opacity":.34+n*.15,"--flake-filter":n===3?`blur(.7px)`:`none`,"--duration":`${r}s`,"--delay":`${-r*i}s`,"--still-y":`${(t*59+4)%100}%`}});return(o,s)=>(f(),_(p,null,[n.embedded?m(``,!0):(f(),_(`a`,I,`跳至正文`)),n.embedded?m(``,!0):(f(),_(`header`,L,[...s[0]||=[a(`<div class="shell site-nav" data-v-a3064c13><a class="wordmark" href="../../#top" aria-label="阿伟作品集，回到首页" data-v-a3064c13><span class="brand-mark" aria-hidden="true" data-v-a3064c13></span><span data-v-a3064c13>阿伟作品集</span></a><nav aria-label="站点导航" data-v-a3064c13><a href="../../#works" data-v-a3064c13>作品</a><a href="../../#services" data-v-a3064c13>服务</a></nav><a class="nav-action" href="../../#services" data-v-a3064c13> 查看方案 <span class="icon-arrow" aria-hidden="true" data-v-a3064c13></span></a></div>`,1)]])),n.embedded?(f(),_(`nav`,R,[...s[1]||=[u(`div`,{class:`shell`},[u(`a`,{href:`#/software`},[u(`span`,{class:`icon-arrow`,"aria-hidden":`true`}),d(`返回开发作品列表`)])],-1)]])):m(``,!0),(f(),r(c(n.embedded?`section`:`main`),{id:n.embedded?void 0:`christmas`,class:x([`christmas-stage`,{"christmas-stage--embedded":n.embedded}]),"data-reduced":g.value,tabindex:n.embedded?void 0:-1},{default:b(()=>[u(`div`,{ref_key:`sceneVisual`,ref:v,class:`christmas-visual`,"data-snow-active":w.value&&T.value},[u(`div`,B,[u(`img`,{class:`christmas-art`,src:C,alt:`雪夜里亮着灯的圣诞树和木屋，几个动漫小人围着篝火分享烤鸡。`,width:`1672`,height:`941`,fetchpriority:`high`,decoding:`async`,onLoad:P},null,32),y(O,{"reduced-motion":g.value},null,8,[`reduced-motion`])]),s[2]||=u(`div`,{class:`christmas-shade`,"aria-hidden":`true`},null,-1),u(`div`,V,[(f(!0),_(p,null,l(i(q),(e,n)=>(f(),_(`span`,{key:n,class:`snowflake`,style:t(e)},null,4))),128))]),E.value?(f(),r(F,{key:0,"reduced-motion":g.value,onFinished:K},null,8,[`reduced-motion`])):m(``,!0)],8,z),u(`div`,H,[s[4]||=u(`div`,{class:`christmas-copy`},[u(`h1`,null,`圣诞快乐`),u(`p`,null,`雪夜有灯火，也有朋友相聚。`),u(`button`,{class:`christmas-link`,type:`button`,disabled:``},[d(` 探索作品 `),u(`span`,{class:`icon-arrow`,"aria-hidden":`true`})])],-1),u(`button`,{class:`santa-control`,type:`button`,"aria-disabled":E.value,onClick:G},[...s[3]||=[u(`span`,{class:`santa-control-spark`,"aria-hidden":`true`},null,-1),d(` 召唤圣诞老人 `,-1)]],8,U),u(`span`,W,e(D.value),1)])]),_:1},8,[`id`,`class`,`data-reduced`,`tabindex`]))],64))}},[[`__scopeId`,`data-v-a3064c13`]]);export{G as default};