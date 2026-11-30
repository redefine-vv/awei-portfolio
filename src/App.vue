<script setup>
// 这里是页面的数据和交互。下面的 <template> 决定页面各部分怎么排列。
import { computed, defineAsyncComponent, h, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import SoftwarePages from './SoftwarePages.vue';
import christmasCover from '../preview/christmas/christmas-card.webp';
import christmasDesktop from '../preview/christmas/christmas-night.webp';
import christmasMobile from '../preview/christmas/christmas-night-mobile.webp';
import { booksTitle, softwareList, softwareTitle } from './software.js';
import { usePortfolioNavigation } from './usePortfolioNavigation.js';
import { useScrollMotion } from './useScrollMotion.js';

const homeOrbit = `${import.meta.env.BASE_URL}home-orbit-1536.webp`;
const homeOrbitMobile = `${import.meta.env.BASE_URL}home-orbit-768.webp`;
const heroArtReady = ref(false);
let christmasArtwork;
let christmasModule;

// 从作品列表指向圣诞卡片时预取。进入圣诞页后，清晰图和场景代码并行加载。
function prepareChristmas(priority = 'low') {
  const source = window.matchMedia('(max-width: 620px)').matches ? christmasMobile : christmasDesktop;
  if (christmasArtwork?.src !== new URL(source, document.baseURI).href) {
    christmasArtwork = new Image();
    christmasArtwork.fetchPriority = priority;
    christmasArtwork.src = source;
  } else if (priority === 'high') {
    christmasArtwork.fetchPriority = priority;
  }

  christmasModule ??= import('../preview/christmas/ChristmasPreview.vue').catch((error) => {
    christmasModule = undefined;
    throw error;
  });
  return christmasModule;
}

const ChristmasPreview = defineAsyncComponent({
  loader: () => prepareChristmas('high'),
  delay: 0,
  loadingComponent: {
    render: () => h('div', { class: 'christmas-loading', 'aria-hidden': 'true' },
      h('img', { src: christmasCover, width: 720, height: 405, alt: '' })),
  },
});

// 改价只要修改对应方案的 price，卡片和详情弹窗会一起更新。
// name 是方案名，color 对应 styles.css 里的配色，copy 是弹窗介绍。
const plans = [
  { name: 'Go', price: 56, color: 'go', copy: '适合日常问答、写作和学习，也能用来上传文件或生成图片。' },
  { name: 'Plus', price: 136, color: 'plus', copy: '适合经常用 ChatGPT 做资料整理、写作、编程或数据分析的人。' },
  { name: 'Pro', price: 735, color: 'pro', copy: '适合高频使用 ChatGPT 处理复杂任务，对高级模型和使用额度有更高需求的人。' },
];

// 微信号在这里改。联系卡显示的文字和按钮复制的内容都使用这个值。
const wechatId = 'awnbawnb';
const copyButtonLabel = ref('复制微信号');

// 咨询按钮有三个阶段。action 是按钮上的字，status 是按钮下方的提示。
const consultationCopy = {
  idle: { action: '体验咨询流程', status: '' },
  pending: { action: '请稍候…', status: '正在预览咨询流程…' },
  done: { action: '再次体验', status: '演示完成。本地页面未发送咨询。' },
};

// Vue 的 ref 可以保存网页元素或当前状态。状态更新时，页面文字也会跟着更新。
const hero = ref(null);
const main = ref(null);
const dialog = ref(null);
const activePlan = ref(null);
const consultationStage = ref('idle');
let dialogTrigger;
let consultationTimer;
let pressedBackdrop = false;

// 首页、开发作品、书籍和详情共用导航。首页的「作品」「服务」仍使用页面锚点。
const route = usePortfolioNavigation(softwareList);
const isHome = computed(() => route.value.page === 'home');
const homeOpened = ref(isHome.value);

// 直接打开内页时不用创建隐藏的首页，也就不会高优先级下载首页大图。
watch(isHome, (active) => {
  if (active) homeOpened.value = true;
});

function focusMain() {
  document.getElementById('main-content')?.focus();
}

// 首屏和卡片的入场动画在 useScrollMotion.js 里控制。
useScrollMotion(hero, main, isHome);

// 每次打开或关闭详情时，把咨询状态恢复到初始值。
function resetConsultation() {
  window.clearTimeout(consultationTimer);
  consultationStage.value = 'idle';
}

// 选中服务方案后，等 Vue 渲染好该方案的内容，再打开详情弹窗。
async function showPlan(plan, trigger) {
  resetConsultation();
  pressedBackdrop = false;
  dialogTrigger = trigger;
  activePlan.value = plan;
  await nextTick();
  if (dialog.value && !dialog.value.open) dialog.value.showModal();
}

// 在当前页面演示等待过程。700 的单位是毫秒，改这里可以调整等待时间。
function startConsultation() {
  if (consultationStage.value === 'pending' || !dialog.value.open) return;

  consultationStage.value = 'pending';
  consultationTimer = window.setTimeout(() => {
    if (dialog.value?.open) consultationStage.value = 'done';
  }, 700);
}

// 判断用户是否按下并点击了弹窗外的区域，避免拖动时误关弹窗。
function isBackdrop(event) {
  const bounds = dialog.value.getBoundingClientRect();
  return event.target === dialog.value && (
    event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom
  );
}

function rememberPointer(event) {
  pressedBackdrop = isBackdrop(event);
}

function closeFromBackdrop(event) {
  if (pressedBackdrop && isBackdrop(event)) dialog.value.close();
  pressedBackdrop = false;
}

// 关闭后把键盘焦点还给原来的按钮，方便继续用 Tab 浏览。
function onDialogClose() {
  if (dialog.value.open) return;
  resetConsultation();
  dialogTrigger?.focus({ preventScroll: true });
  dialogTrigger = undefined;
}

// 复制成功后更新按钮文字。浏览器限制剪贴板时，提示直接选中微信号复制。
async function copyWechatId() {
  try {
    await navigator.clipboard.writeText(wechatId);
    copyButtonLabel.value = '已复制';
  } catch {
    copyButtonLabel.value = '请手动复制';
  }
}

// Vue 移除页面时清理仍在等待的计时器。
onBeforeUnmount(() => window.clearTimeout(consultationTimer));
</script>

<template>
  <!-- 顶部导航。href 里的 #works 和 #services 对应下方两个版块的 id。 -->
  <a class="skip-link" href="#main-content" @click.prevent="focusMain">跳到主要内容</a>
  <header class="site-header">
    <div class="site-nav shell">
      <a class="wordmark" href="#top" aria-label="阿伟作品集，回到首页">
        <span class="brand-mark" aria-hidden="true"></span>
        <span>阿伟作品集</span>
      </a>
      <nav aria-label="主导航">
        <a :href="route.page === 'home' || route.page === 'books' ? '#works' : '#/software'" :aria-current="route.page === 'software' ? 'page' : undefined">作品</a>
        <a href="#services">服务</a>
      </nav>
      <a class="nav-action" href="#services">查看方案 <span class="icon-arrow" aria-hidden="true"></span></a>
    </div>
  </header>

  <main v-if="homeOpened" v-show="isHome" :id="isHome ? 'main-content' : undefined" ref="main" tabindex="-1">
    <!-- 首屏主图、网站大标题和两个跳转按钮。换首屏图片时，改 img 的 src。 -->
    <section ref="hero" class="hero" aria-labelledby="hero-title">
      <div class="hero-art" aria-hidden="true">
        <div class="hero-opening" :class="{ 'hero-opening--ready': heroArtReady }">
          <picture>
            <source media="(max-width: 620px)" :srcset="homeOrbitMobile">
            <img class="hero-image" :src="homeOrbit" width="1536" height="1024" alt="" fetchpriority="high" decoding="async" @load="heroArtReady = true">
          </picture>
          <span class="hero-glint"></span>
        </div>
      </div>
      <div class="hero-inner shell">
        <div class="hero-copy">
          <p class="hero-kicker">AWEI PORTFOLIO</p>
          <h1 id="hero-title">阿伟作品集</h1>
          <p class="hero-summary">视觉设计、网页交互与数字服务。</p>
          <div class="hero-actions">
            <a class="button button-primary" href="#works">查看作品 <span class="icon-arrow icon-down" aria-hidden="true"></span></a>
            <a class="hero-secondary" href="#services">查看服务 <span class="icon-arrow" aria-hidden="true"></span></a>
          </div>
        </div>
      </div>
    </section>

    <!-- 精选作品区。开发作品和推荐书籍各有一个入口。 -->
    <section id="works" class="works section-space" aria-labelledby="works-title">
      <div class="shell">
        <header class="section-heading" data-reveal>
          <h2 id="works-title">精选作品</h2>
        </header>
        <div class="work-entries">
          <a class="work-entry" href="#/software" data-reveal>
            <span>{{ softwareTitle }}</span>
            <span class="work-entry-arrow" aria-hidden="true"><span class="icon-arrow"></span></span>
          </a>
          <a class="work-entry" href="#/books" data-reveal>
            <span>{{ booksTitle }}</span>
            <span class="work-entry-arrow" aria-hidden="true"><span class="icon-arrow"></span></span>
          </a>
        </div>
      </div>
    </section>

    <!-- 服务区。v-for 会把 plans 里的每个方案渲染成一张卡片。 -->
    <section id="services" class="services section-space" aria-labelledby="services-title">
      <div class="shell">
        <header class="section-heading" data-reveal>
          <h2 id="services-title">GPT 代充服务</h2>
          <p>选一个方案，查看详情并体验咨询流程。</p>
        </header>
        <div class="plan-grid">
          <article v-for="plan in plans" :key="plan.name" class="plan-card" :class="`plan-${plan.color}`" data-reveal>
            <p class="plan-brand">ChatGPT</p>
            <h3>{{ plan.name }}</h3>
            <p class="plan-price">¥{{ plan.price }}</p>
            <span class="plan-orbit" aria-hidden="true"></span>
            <button class="plan-button" type="button" :data-plan="plan.name" aria-haspopup="dialog" @click="showPlan(plan, $event.currentTarget)">
              查看 {{ plan.name }} 方案 <span class="icon-arrow" aria-hidden="true"></span>
            </button>
          </article>
        </div>
        <!-- 微信联系卡。上方的 wechatId 控制显示的微信号和复制内容。 -->
        <div class="contact-card">
          <p class="service-note"><span>如果需要，微信搜 :</span><strong class="contact-handle"><span class="contact-quote">“</span><span class="contact-id">{{ wechatId }}</span><span class="contact-quote">”</span></strong></p>
          <button class="contact-copy" type="button" @click="copyWechatId">
            <span class="copy-icon" aria-hidden="true"></span>
            <span aria-live="polite">{{ copyButtonLabel }}</span>
          </button>
        </div>
      </div>
    </section>
  </main>

  <!-- 圣诞互动复用本地预览组件并沿用作品集的页头和页脚。 -->
  <main v-if="route.software?.slug === 'christmas'" id="main-content" class="christmas-page" tabindex="-1">
    <ChristmasPreview embedded />
  </main>
  <SoftwarePages
    v-else-if="route.page !== 'home'"
    :software="route.software"
    :books="route.page === 'books'"
    @prepare-christmas="prepareChristmas().catch(() => {})"
  />

  <!-- 各页共用的站点页脚。 -->
  <footer class="site-footer">
    <div class="shell footer-inner">
      <span class="footer-name"><span class="brand-mark" aria-hidden="true"></span>阿伟作品集</span>
    </div>
  </footer>

  <!-- 服务详情弹窗。activePlan 保存当前选中的方案。 -->
  <dialog
    id="detail-dialog"
    ref="dialog"
    class="detail-dialog"
    aria-labelledby="dialog-title"
    aria-describedby="dialog-copy"
    @close="onDialogClose"
    @pointerdown="rememberPointer"
    @click="closeFromBackdrop"
  >
    <div class="dialog-body">
      <button class="dialog-close" type="button" data-close-dialog aria-label="关闭详情" autofocus @click="dialog.close()"><span aria-hidden="true"></span></button>
      <p id="dialog-label" class="dialog-label">GPT 代充服务</p>
      <h2 id="dialog-title">{{ activePlan ? `ChatGPT ${activePlan.name}` : '' }}</h2>
      <p v-if="activePlan" class="dialog-price">¥{{ activePlan.price }}</p>
      <p id="dialog-copy" class="dialog-copy">{{ activePlan?.copy }}</p>
      <!-- 咨询按钮和等待状态反馈。 -->
      <div class="dialog-controls">
        <button
          id="dialog-action"
          class="button button-primary"
          type="button"
          :aria-disabled="consultationStage === 'pending' ? 'true' : undefined"
          @click="startConsultation"
        >{{ consultationCopy[consultationStage].action }}</button>
        <p id="dialog-status" class="dialog-status" role="status" aria-live="polite" aria-atomic="true">{{ consultationCopy[consultationStage].status }}</p>
      </div>
    </div>
  </dialog>
</template>
