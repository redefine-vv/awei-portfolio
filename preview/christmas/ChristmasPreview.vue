<script setup>
import { defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue';
import mobileArtwork from './christmas-night-mobile.webp';
import sleighImage from './santa-sleigh.webp';

// 雪景正文先渲染，两个动效组件各自在需要时加载。
const ChristmasAmbient = defineAsyncComponent(() => import('./ChristmasAmbient.vue'));
const SantaFlyby = defineAsyncComponent(() => import('./SantaFlyby.vue'));

// 嵌入作品集时复用外层导航。单独打开本地预览时仍有自己的导航。
defineProps({ embedded: Boolean });

const motionPreference = typeof window === 'undefined'
  ? null
  : window.matchMedia('(prefers-reduced-motion: reduce)');
const reducedMotion = ref(motionPreference?.matches ?? false);
const sceneVisual = ref(null);
const artworkImage = ref(null);
const decodedArtwork = ref('');
const visualInView = ref(true);
const pageVisible = ref(true);
const santaActive = ref(false);
const santaAnnouncement = ref('');
let sleighPreload;
let visualObserver;
let artworkDecode = 0;

// 读取系统动效设置。切换设置时结束这一次飞行，下次召唤按新设置播放。
function syncMotionPreference(event) {
  reducedMotion.value = event.matches;
  if (santaActive.value) finishSanta();
}

function updatePageVisibility() {
  pageVisible.value = !document.hidden;
}

onMounted(() => {
  motionPreference?.addEventListener('change', syncMotionPreference);
  document.addEventListener('visibilitychange', updatePageVisibility);
  updatePageVisibility();
  showDecodedArtwork();
  // 滑过雪景后暂停飘雪，滚回画面时继续。
  if ('IntersectionObserver' in window) {
    visualObserver = new IntersectionObserver(([entry]) => {
      visualInView.value = entry.isIntersecting;
    });
    visualObserver.observe(sceneVisual.value);
  }
});

// 小图和清晰图使用同一构图。等浏览器解码完成才换图，也把实际选中的图片用于局部动效。
async function showDecodedArtwork() {
  const image = artworkImage.value;
  if (!image?.complete || !image.naturalWidth || !image.currentSrc) return;

  const source = image.currentSrc;
  const decode = ++artworkDecode;
  try {
    await image.decode?.();
  } catch {
    if (!image.complete || !image.naturalWidth) return;
  }

  if (decode !== artworkDecode || source !== image.currentSrc) return;
  decodedArtwork.value = source;
  preloadSleigh();
}

// 主画面加载后再低优先级预取雪橇，优先让用户看见雪夜。
function preloadSleigh() {
  if (sleighPreload) return;
  sleighPreload = new Image();
  sleighPreload.fetchPriority = 'low';
  sleighPreload.src = sleighImage;
}

onUnmounted(() => {
  artworkDecode++;
  motionPreference?.removeEventListener('change', syncMotionPreference);
  document.removeEventListener('visibilitychange', updatePageVisibility);
  visualObserver?.disconnect();
  sleighPreload = undefined;
});

// 同一时间只播放一趟。手机如果已经滚过画面，就先把夜空带回视野。
function summonSanta() {
  if (santaActive.value) return;
  const sky = sceneVisual.value;
  const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
  if (sky && sky.getBoundingClientRect().top < headerBottom - 1) {
    sky.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  santaActive.value = true;
  santaAnnouncement.value = reducedMotion.value
    ? '圣诞老人和美元纸钞出现在夜空。'
    : '圣诞老人正乘雪橇飞过夜空，洒下美元纸钞。';
}

function finishSanta() {
  santaActive.value = false;
  santaAnnouncement.value = '';
}

// 雪花的位置、远近和落速由序号决定。负延时让打开页面时画面里已经有雪。
const snowflakes = Array.from({ length: 44 }, (_, index) => {
  const depth = index % 4;
  const duration = 17 - depth * 2.8 + (index % 5) * 1.1;
  const timePassed = ((index * 53 + 9) % 97) / 97;

  return {
    '--x': `${(index * 43 + 7) % 101}%`,
    '--size': `${1.8 + depth * 1.25}px`,
    '--drift': `${(index * 29) % 89 - 44}px`,
    '--opacity': 0.34 + depth * 0.15,
    '--flake-filter': depth === 3 ? 'blur(.7px)' : 'none',
    '--duration': `${duration}s`,
    '--delay': `${-duration * timePassed}s`,
    '--still-y': `${(index * 59 + 4) % 100}%`,
  };
});
</script>

<template>
  <!-- 这里的导航供独立预览使用。嵌入页面显示返回作品列表的入口。 -->
  <a v-if="!embedded" class="skip-link" href="#christmas">跳至正文</a>
  <header v-if="!embedded" class="site-header">
    <div class="shell site-nav">
      <a class="wordmark" href="../../#top" aria-label="阿伟作品集，回到首页">
        <span class="brand-mark" aria-hidden="true"></span>
        <span>阿伟作品集</span>
      </a>
      <nav aria-label="站点导航">
        <a href="../../#works">作品</a>
        <a href="../../#services">服务</a>
      </nav>
      <a class="nav-action" href="../../#services">
        查看方案 <span class="icon-arrow" aria-hidden="true"></span>
      </a>
    </div>
  </header>
  <nav v-if="embedded" class="christmas-navigation" aria-label="返回上一级">
    <div class="shell">
      <a href="#/software"><span class="icon-arrow" aria-hidden="true"></span>返回开发作品列表</a>
    </div>
  </nav>

  <component
    :is="embedded ? 'section' : 'main'"
    :id="embedded ? undefined : 'christmas'"
    class="christmas-stage"
    :class="{ 'christmas-stage--embedded': embedded }"
    :data-reduced="reducedMotion"
    :tabindex="embedded ? undefined : -1"
  >
    <!-- 背景插画、局部动效、遮罩和雪花依次叠放。雪橇只在召唤时加入。 -->
    <div ref="sceneVisual" class="christmas-visual" :data-snow-active="visualInView && pageVisible">
      <div class="christmas-artwork" :data-art-ready="Boolean(decodedArtwork)">
        <img
          class="christmas-art-preview"
          src="./christmas-card.webp"
          alt=""
          width="720"
          height="405"
          fetchpriority="high"
        />
        <picture class="christmas-picture">
          <source media="(max-width: 620px)" :srcset="mobileArtwork" />
          <img
            ref="artworkImage"
            class="christmas-art"
            src="./christmas-night.webp"
            alt="雪夜里亮着灯的圣诞树和木屋，几个动漫小人围着篝火分享烤鸡。"
            width="1672"
            height="941"
            fetchpriority="high"
            decoding="async"
            @load="showDecodedArtwork"
          />
        </picture>
        <ChristmasAmbient
          v-if="decodedArtwork"
          :key="decodedArtwork"
          :artwork="artworkImage"
          :reduced-motion="reducedMotion"
        />
      </div>
      <div class="christmas-shade" aria-hidden="true"></div>
      <div class="snowfall" aria-hidden="true">
        <span
          v-for="(flake, index) in snowflakes"
          :key="index"
          class="snowflake"
          :style="flake"
        ></span>
      </div>
      <SantaFlyby v-if="santaActive" :reduced-motion="reducedMotion" @finished="finishSanta" />
    </div>

    <!-- 节日文案和按钮放在同一个容器内，方便修改首屏文字。 -->
    <div class="shell christmas-content">
      <div class="christmas-copy">
        <h1>圣诞快乐</h1>
        <p>雪夜有灯火，也有朋友相聚。</p>
        <!-- 保留按钮外观，开发好下一步内容后再接入跳转。 -->
        <button class="christmas-link" type="button" disabled>
          探索作品 <span class="icon-arrow" aria-hidden="true"></span>
        </button>
      </div>

      <button class="santa-control" type="button" :aria-disabled="santaActive" @click="summonSanta">
        <span class="santa-control-spark" aria-hidden="true"></span>
        召唤圣诞老人
      </button>
      <span class="santa-announcement" role="status">{{ santaAnnouncement }}</span>
    </div>
  </component>
</template>

<style scoped>
.christmas-navigation {
  border-bottom: 1px solid #a69b822b;
  background-color: #0b1321;
  color: #eddfc6;
}

.christmas-navigation a {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  min-height: 48px;
  font-size: 14px;
  font-weight: 650;
}

.christmas-navigation a:hover { color: #ffe5a9; }
.christmas-navigation .icon-arrow { transform: rotate(180deg); }

/* 首屏在页面里正常占据空间。可通过 --scene-height 调整首屏高度。 */
.christmas-stage {
  --scene-top: var(--header);
  --scene-height: max(clamp(610px, calc(100svh - var(--scene-top)), 980px), calc(100vw / 1.9));
  --art-ratio: 1672 / 941;
  --gold: #ffe4b0;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: grid;
  min-height: var(--scene-height);
  background-color: #070e19;
  color: #fff5e2;
}

/* 作品集里的返回栏高 49px，也计入首屏空间，方便直接点到召唤按钮。 */
.christmas-stage--embedded { --scene-top: calc(var(--header) + 49px); }

.christmas-visual,
.christmas-shade,
.snowfall {
  position: absolute;
  inset: 0;
}

.christmas-visual {
  overflow: hidden;
}

.christmas-artwork {
  position: absolute;
  inset-inline-end: 0;
  inset-block-start: 50%;
  width: max(100%, calc(var(--scene-height) * (var(--art-ratio))));
  aspect-ratio: var(--art-ratio);
  transform: translateY(-50%);
}

.christmas-picture,
.christmas-art-preview {
  position: absolute;
  inset: 0;
}

.christmas-art,
.christmas-art-preview {
  width: 100%;
  height: 100%;
  max-width: none;
}

.christmas-art { opacity: 0; }
.christmas-artwork[data-art-ready="true"] .christmas-art { opacity: 1; }

/* 桌面首屏在左上保留暗部，方便在画面里同时看清标题和晚餐。 */
.christmas-shade {
  background:
    radial-gradient(ellipse at 6% 27%, rgba(5, 10, 19, .91), rgba(5, 10, 19, .67) 23%, rgba(5, 10, 19, .08) 51%, transparent 70%),
    linear-gradient(0deg, rgba(5, 10, 19, .26), transparent 14%);
  pointer-events: none;
}

.christmas-content {
  position: relative;
  display: grid;
  grid-template-rows: 1fr auto;
  align-items: start;
  padding-block: clamp(60px, calc(var(--scene-height) * .16), 160px) 24px;
}

.christmas-copy {
  max-width: 34rem;
  padding-block-end: 24px;
}

.christmas-copy h1 {
  font-family: "Songti SC", "Noto Serif CJK SC", SimSun, serif;
  font-size: clamp(64px, 7vw, 112px);
  font-weight: 700;
  font-synthesis: weight;
  line-height: 1.12;
  letter-spacing: .04em;
  color: #fff4df;
  text-shadow: 0 9px 40px #060a14;
}

.christmas-copy p {
  margin-block: 22px 34px;
  color: #f6ead5;
  font-size: clamp(16px, 1.58vw, 23px);
  line-height: 1.55;
  letter-spacing: .06em;
  text-shadow: 0 3px 17px #060a14;
}

.christmas-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 13px;
  min-height: 48px;
  padding: 9px 22px;
  border: 1px solid rgba(255, 214, 153, .75);
  border-radius: 999px;
  background: #ffdda7;
  color: #242017;
  font-size: 14px;
  font-weight: 650;
  transition: background-color .2s ease, transform .2s ease;
}

.christmas-link:not(:disabled):hover {
  transform: translateY(-2px);
  background: #ffeac8;
}

.christmas-link:disabled { cursor: default; }

/* 雪花独立于文字和按钮，动画只改变位置，不参与页面排版。 */
.snowfall {
  container-type: size;
  pointer-events: none;
}

.snowflake {
  position: absolute;
  top: -10px;
  left: var(--x);
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: #f2f6ff;
  opacity: var(--opacity);
  filter: var(--flake-filter);
  animation: snowfall var(--duration) var(--delay) linear infinite;
}

.christmas-visual[data-snow-active="false"] .snowflake { animation-play-state: paused; }

@keyframes snowfall {
  0% { transform: translate3d(0, 0, 0); }
  45% { transform: translate3d(calc(var(--drift) * .25), calc(45cqh + 10px), 0); }
  100% { transform: translate3d(var(--drift), calc(100cqh + 22px), 0); }
}

.santa-control {
  justify-self: end;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 9px 18px;
  border: 1px solid rgba(255, 218, 155, .58);
  border-radius: 999px;
  background: linear-gradient(135deg, #342719, #151820 60%, #101721);
  color: #fff0d3;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: .04em;
  white-space: nowrap;
  box-shadow: 0 0 24px #f5aa3d24, inset 0 1px #ffdfa431;
  transition: border-color .2s ease, box-shadow .2s ease;
}

.santa-control[aria-disabled="false"]:hover {
  border-color: #ffdc9c;
  box-shadow: 0 0 24px #f5aa3d4c, inset 0 1px #ffdfa455;
}

.santa-control[aria-disabled="true"] {
  border-color: #ffdc9c;
  cursor: default;
}

.christmas-link:focus-visible,
.santa-control:focus-visible {
  outline-color: var(--gold);
}

.santa-control-spark {
  flex: 0 0 14px;
  width: 14px;
  height: 14px;
  background: #ffe2a4;
  clip-path: polygon(50% 0, 60% 39%, 100% 50%, 60% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%);
}

.santa-announcement {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

/* 开场只播放一次，雪花持续下落。系统开启减少动态时会跳过开场。 */
@media (prefers-reduced-motion: no-preference) {
  .christmas-visual {
    animation: scene-arrive 1.4s var(--curve) both;
  }

  .christmas-copy {
    animation: copy-arrive 1s .12s var(--curve) both;
  }
}

@keyframes scene-arrive {
  from { opacity: .38; }
  to { opacity: 1; }
}

@keyframes copy-arrive {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
}

.christmas-stage[data-reduced="true"] .snowflake {
  top: var(--still-y);
  animation: none;
}

@media (min-width: 891px) and (min-aspect-ratio: 5/4) {
  .christmas-stage--embedded .christmas-content {
    max-height: max(430px, calc(100svh - var(--scene-top)));
  }
}

/* 窄屏裁去左边约 18% 的夜空，保留篝火、木屋、人物和圣诞树，文字放在画面下面。 */
@media (max-width: 890px), (max-aspect-ratio: 5/4) {
  .christmas-stage {
    display: block;
    min-height: calc(100svh - var(--scene-top));
  }

  .christmas-visual {
    position: relative;
  }

  .christmas-artwork {
    position: relative;
    inset-inline: calc(100% - 100% / .82) auto;
    inset-block-start: auto;
    width: calc(100% / .82);
    transform: none;
  }

  .christmas-shade {
    background: linear-gradient(0deg, #070e19, transparent 4%);
  }

  .christmas-content {
    gap: 14px;
    padding-block: clamp(24px, 5vw, 44px) 24px;
  }

  .christmas-copy {
    padding-block-end: 0;
  }

  .christmas-copy h1 {
    font-size: clamp(53px, 11.8vw, 76px);
  }

  .christmas-copy p {
    margin-block: 12px 22px;
    font-size: clamp(15px, 3.7vw, 18px);
  }

  .christmas-link {
    min-height: 44px;
    padding-inline: 17px;
  }
}

/* 竖屏手机先展示整屏雪景。横向取景保留树、木屋、小人和篝火，文字排到下一屏。 */
@media (max-width: 620px) and (orientation: portrait) {
  /* 手机上减少同时运动的雪花，原图里的细雪仍然可见。 */
  .snowflake:nth-child(n + 29) { display: none; }

  .christmas-visual {
    --art-height: calc(100vw / .58 * 941 / 1672);
    --opening-height: max(calc(100svh - var(--scene-top)), calc(var(--art-height) + 38px));
    min-height: var(--opening-height);
    background: radial-gradient(ellipse at 63% 46%, #131e30, #070e19 76%);
  }

  .christmas-artwork {
    position: absolute;
    inset-inline-start: calc(-100% * .38 / .58);
    inset-block-start: clamp(15px, calc((var(--opening-height) - var(--art-height)) * .36), 150px);
    width: calc(100% / .58);
    mask-image: linear-gradient(transparent, #000 6%, #000 97%, transparent);
  }

  .christmas-shade {
    background: linear-gradient(0deg, #070e19, transparent 16%);
  }

  .christmas-content {
    padding-block-start: clamp(36px, 9vw, 56px);
  }
}
</style>
