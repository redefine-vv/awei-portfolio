<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import artworkUrl from './christmas-night.webp';

const props = defineProps({ reducedMotion: Boolean });
const canvas = ref(null);
const renderer = ref('loading');
const inView = ref(false);
const documentVisible = ref(false);
const playing = computed(() => inView.value && documentVisible.value && !props.reducedMotion);

// 设置动效在原图里的覆盖范围。画布只放在这一区域，着色器仍沿用完整原图的坐标。
const effectBounds = { left: .371, top: .038, width: .548, height: .912 };
const canvasPosition = {
  left: `${effectBounds.left * 100}%`,
  top: `${effectBounds.top * 100}%`,
  width: `${effectBounds.width * 100}%`,
  height: `${effectBounds.height * 100}%`,
};

// 设备无法使用 WebGL 时，从同一张插画取局部图块。中心和范围均为相对原图的百分比。
const fallbackActors = [
  { name: '树冠', center: '70.4% 22%', radius: '17% 20%', x: '.68%', y: '.08%', duration: '7.6s', delay: '-1s' },
  { name: '棕帽', center: '46.5% 84.1%', radius: '2.6% 4.8%', x: '.11%', y: '.19%', duration: '8.8s', delay: '-2.7s' },
  { name: '红帽', center: '49.9% 83.1%', radius: '2.5% 4.5%', x: '.09%', y: '-.19%', duration: '9.9s', delay: '-1.7s' },
  { name: '米帽', center: '56.3% 84.1%', radius: '2.2% 4.1%', x: '-.13%', y: '.16%', duration: '10.8s', delay: '-9.3s' },
  { name: '绿帽', center: '59.5% 85.9%', radius: '2.5% 4.4%', x: '-.1%', y: '.22%', duration: '7.7s', delay: '-4.45s' },
  { name: '鸡腿', center: '52.6% 80.1%', radius: '1.85% 4.1%', x: '.41%', y: '-.33%', duration: '9.9s', delay: '-2s' },
];

const vertexSource = `
  attribute vec2 position;
  varying vec2 artworkUv;

  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
    vec2 regionUv = vec2(position.x, -position.y) * 0.5 + 0.5;
    artworkUv = vec2(${effectBounds.left}, ${effectBounds.top})
      + regionUv * vec2(${effectBounds.width}, ${effectBounds.height});
  }
`;

// 动画坐标使用原图尺寸 1672 × 941。先移动原图像素，再在局部叠加灯光和火星。
const fragmentSource = `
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
`;

let image;
let gl;
let program;
let texture;
let vertices;
let timeUniform;
let resizeObserver;
let viewportObserver;
let frameId;
let lastFrame = 0;
let lastDraw = 0;
let elapsed = 0;

function compileShader(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message);
  }

  return shader;
}

function resizeCanvas() {
  if (!playing.value) return;
  const layer = canvas.value;
  const { width, height } = layer.getBoundingClientRect();
  if (width < 1 || height < 1) return;

  // 小屏用 1 倍像素密度。窗口尺寸未变时复用画布，省去重新分配显存。
  const density = Math.min(window.devicePixelRatio || 1, width < 430 ? 1 : 1.25, 850 / width);
  const rasterWidth = Math.round(width * density);
  const rasterHeight = Math.round(height * density);
  if (layer.width === rasterWidth && layer.height === rasterHeight) return;
  layer.width = rasterWidth;
  layer.height = rasterHeight;
  gl.viewport(0, 0, rasterWidth, rasterHeight);
}

function draw(now) {
  if (lastFrame) elapsed += Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;

  // 一帧绘制所有局部。高刷新屏保留流畅运动，同时给手机限制画布更新频率。
  if (now - lastDraw > 26) {
    gl.uniform1f(timeUniform, elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    lastDraw = now;
  }

  frameId = requestAnimationFrame(draw);
}

function stopPlayback() {
  if (frameId !== undefined) cancelAnimationFrame(frameId);
  frameId = undefined;
  lastFrame = 0;
}

function syncPlayback() {
  if (!playing.value) {
    stopPlayback();
    return;
  }

  if (renderer.value === 'loading') {
    if (image?.naturalWidth) initialize();
    else if (!image) loadArtwork();
    return;
  }

  if (renderer.value === 'webgl' && frameId === undefined) {
    resizeCanvas();
    frameId = requestAnimationFrame(draw);
  }
}

function releaseResources() {
  resizeObserver?.disconnect();
  resizeObserver = undefined;

  if (gl && !gl.isContextLost()) {
    if (texture) gl.deleteTexture(texture);
    if (vertices) gl.deleteBuffer(vertices);
    if (program) gl.deleteProgram(program);
  }

  texture = undefined;
  vertices = undefined;
  program = undefined;
}

// 图形驱动暂时失效时切换到 CSS，浏览器恢复上下文后再将插画上传到显存。
function onContextLost(event) {
  event.preventDefault();
  stopPlayback();
  releaseResources();
  renderer.value = 'fallback';
}

function onContextRestored() {
  renderer.value = 'loading';
  syncPlayback();
}

function onArtworkError() {
  renderer.value = 'unavailable';
}

function initialize() {
  gl = canvas.value.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: false,
  });

  if (!gl) {
    renderer.value = 'fallback';
    return;
  }

  try {
    const vertex = compileShader(gl.VERTEX_SHADER, vertexSource);
    const fragment = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
    program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));

    gl.useProgram(program);
    vertices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    timeUniform = gl.getUniformLocation(program, 'time');
    gl.clearColor(0, 0, 0, 0);

    resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas.value);
    renderer.value = 'webgl';
    syncPlayback();
  } catch {
    releaseResources();
    renderer.value = 'fallback';
  }
}

function loadArtwork() {
  image = new Image();
  image.addEventListener('load', syncPlayback, { once: true });
  image.addEventListener('error', onArtworkError, { once: true });
  image.src = artworkUrl;
}

function syncDocumentVisibility() {
  documentVisible.value = document.visibilityState === 'visible';
}

watch(playing, syncPlayback);

onMounted(() => {
  // 页面隐藏或动画区域滚出视口时停掉绘制，回到视口后从当前进度播放。
  syncDocumentVisibility();
  document.addEventListener('visibilitychange', syncDocumentVisibility);

  if ('IntersectionObserver' in window) {
    viewportObserver = new IntersectionObserver(([entry]) => {
      inView.value = entry.isIntersecting && entry.intersectionRatio > 0;
    }, { threshold: [0, 0.01] });
    viewportObserver.observe(canvas.value);
  } else {
    inView.value = true;
  }
});

onUnmounted(() => {
  stopPlayback();
  viewportObserver?.disconnect();
  document.removeEventListener('visibilitychange', syncDocumentVisibility);
  image?.removeEventListener('load', syncPlayback);
  image?.removeEventListener('error', onArtworkError);
  releaseResources();
});
</script>

<template>
  <div
    class="christmas-ambient"
    :data-renderer="renderer"
    :data-still="reducedMotion"
    :data-playing="playing"
    aria-hidden="true"
  >
    <canvas
      ref="canvas"
      class="christmas-ambient-canvas"
      :style="canvasPosition"
      @webglcontextlost="onContextLost"
      @webglcontextrestored="onContextRestored"
    ></canvas>
    <!-- 还可以用渐变遮罩和 CSS 移动原图的各个局部，保留柔和边缘。 -->
    <div v-if="renderer === 'fallback' && !reducedMotion" class="ambient-fallback">
      <img
        v-for="actor in fallbackActors"
        :key="actor.name"
        :src="artworkUrl"
        alt=""
        class="ambient-fallback-actor"
        :class="{ 'ambient-fallback-crown': actor.name === '树冠' }"
        :style="{
          '--focus': actor.center,
          '--area': actor.radius,
          '--x': actor.x,
          '--y': actor.y,
          '--cycle': actor.duration,
          '--phase': actor.delay,
        }"
      />
      <span class="ambient-fallback-star"></span>
      <span class="ambient-fallback-flame"></span>
      <span class="ambient-fallback-flame is-small"></span>
    </div>
  </div>
</template>

<style scoped>
.christmas-ambient,
.ambient-fallback,
.ambient-fallback-actor {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.christmas-ambient-canvas {
  position: absolute;
  display: block;
  max-width: none;
  pointer-events: none;
}

.christmas-ambient[data-still="true"],
.christmas-ambient:not([data-renderer="webgl"]) .christmas-ambient-canvas {
  visibility: hidden;
}

.ambient-fallback-actor {
  max-width: none;
  mask-image: radial-gradient(ellipse var(--area) at var(--focus), #000 43%, #000c 63%, transparent 100%);
  animation: ambient-gesture var(--cycle) var(--phase) ease-in-out infinite;
}

.ambient-fallback-crown {
  animation: ambient-crown var(--cycle) var(--phase) ease-in-out infinite;
}

.ambient-fallback-star {
  position: absolute;
  top: 10.4%;
  left: 70.35%;
  width: 5%;
  aspect-ratio: 1;
  background: radial-gradient(circle, #ffd78a75, #ffc27820 32%, transparent 68%);
  transform: translate(-50%, -50%);
  animation: ambient-star 2.7s ease-in-out infinite alternate;
}

.ambient-fallback-flame {
  position: absolute;
  left: 41.8%;
  top: 91.2%;
  width: 1.4%;
  height: 5%;
  transform-origin: 50% 100%;
  clip-path: polygon(0 100%, 6% 72%, 52% 42%, 64% 0, 90% 49%, 100% 76%, 89% 100%);
  background: linear-gradient(0deg, #fff7b9, #ffab40 45%, #fb562700);
  animation: ambient-flame .55s ease-in-out infinite alternate;
}

.ambient-fallback-flame.is-small {
  left: 41.3%;
  top: 91.5%;
  width: 1%;
  animation-delay: -.24s;
}

.christmas-ambient[data-playing="false"] .ambient-fallback > * {
  animation-play-state: paused;
}

@keyframes ambient-star {
  from { opacity: .22; }
  to { opacity: .85; }
}

@keyframes ambient-gesture {
  0%, 18%, 72%, 100% { transform: translate(0, 0); }
  39%, 46% { transform: translate(var(--x), var(--y)); }
}

@keyframes ambient-crown {
  0%, 100% { transform: translate(calc(var(--x) * -1), 0); }
  50% { transform: translate(var(--x), var(--y)); }
}

@keyframes ambient-flame {
  from { transform: translate(-50%, -100%) rotate(-12deg) scaleY(.59); opacity: .38; }
  to { transform: translate(-50%, -100%) rotate(13deg) scaleY(1.05); opacity: .83; }
}
</style>
