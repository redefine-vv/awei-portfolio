<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

// 这里集中维护原理介绍和示例文字。
const steps = [
  { title: '选中一段原文', description: '在支持的 Windows 应用里，拖动选中文字并松开鼠标。Leaf 通过 Windows UI Automation 读取这段选区。' },
  { title: '在本机完成翻译', description: '单个英文单词优先查内置离线词典，遇到句子或查不到的词，就交给本机翻译模型。这个过程无需联网。' },
  { title: '读完译文，继续阅读', description: '译文出现在浮动结果窗口里，焦点仍留在原来的应用。看懂这句话后，可以接着读下去。' },
];
const sourceText = 'The evidence is convincing.';
const translatedText = '这个证据很有说服力。';

const stepList = ref(null);
const demo = ref(null);
const activeStep = ref(0);
const demoOnScreen = ref(false);
let scrollFrame;

function viewportMarker() {
  const isNarrow = window.matchMedia('(max-width: 760px)').matches;
  return window.innerHeight * (isNarrow ? 0.66 : 0.53);
}

// 以视口中的一条参考线判断当前步骤。每帧只重新计算一次，快速滚动也能跟上。
function updateStage() {
  scrollFrame = undefined;
  const marker = viewportMarker();
  const items = Array.from(stepList.value.children);
  const demoBounds = demo.value.getBoundingClientRect();
  demoOnScreen.value = demoBounds.top + demoBounds.height * 0.45 < window.innerHeight && demoBounds.bottom > 0;
  let nextStep = 0;
  for (let index = 1; index < items.length; index += 1) {
    if (items[index].getBoundingClientRect().top <= marker) nextStep = index;
  }

  const page = document.documentElement;
  if (window.scrollY + window.innerHeight >= page.scrollHeight - 2
    && items.at(-1).getBoundingClientRect().top < window.innerHeight) {
    nextStep = items.length - 1;
  }
  activeStep.value = nextStep;
}

function scheduleStage() {
  if (scrollFrame === undefined) scrollFrame = window.requestAnimationFrame(updateStage);
}

// 步骤标题也可以点选，键盘用户可以用 Tab 和回车查看各阶段。
function chooseStage(index) {
  const item = stepList.value.children[index];
  const top = window.scrollY + item.getBoundingClientRect().top - viewportMarker() + 14;
  window.scrollTo({ top, behavior: 'instant' });
  activeStep.value = index;
}

onMounted(() => {
  window.addEventListener('scroll', scheduleStage, { passive: true });
  window.addEventListener('resize', scheduleStage);
  scheduleStage();
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', scheduleStage);
  window.removeEventListener('resize', scheduleStage);
  if (scrollFrame !== undefined) window.cancelAnimationFrame(scrollFrame);
});
</script>

<template>
  <section class="principles" aria-labelledby="leaf-principles-title">
    <div class="shell">
      <header class="principles__header">
        <h2 id="leaf-principles-title">它是怎么工作的</h2>
        <p>向下滚动，看看一句英文如何从原文变成译文。</p>
      </header>

      <div class="principles__story">
        <ol ref="stepList" class="principles__steps">
          <li v-for="(step, index) in steps" :key="step.title" class="principles__step" :data-leaf-step="index">
            <div class="principles__step-card" :class="{ 'principles__step-card--active': index === activeStep }">
              <span class="principles__number" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
              <h3>
                <button type="button" :aria-current="index === activeStep ? 'step' : undefined" @click="chooseStage(index)">{{ step.title }}</button>
              </h3>
              <p>{{ step.description }}</p>
            </div>
          </li>
        </ol>

        <figure ref="demo" class="principles__demo" :data-active-step="activeStep" :data-in-view="demoOnScreen || undefined" :aria-label="`流程示意。原文 ${sourceText} 译文 ${translatedText}`">
          <div class="demo-frame">
            <header class="demo-frame__top">
              <span class="demo-frame__dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="demo-frame__caption" aria-hidden="true">流程示意</span>
            </header>

            <div class="demo-frame__body" aria-hidden="true">
              <span class="demo-frame__label">原文</span>
              <p class="demo-frame__source"><span class="demo-frame__selected">{{ sourceText }}</span></p>

              <div class="demo-frame__output">
                <Transition name="leaf-stage">
                  <div :key="activeStep" class="demo-frame__phase" :class="`demo-frame__phase--${activeStep}`">
                    <template v-if="activeStep === 0">
                      <span class="demo-frame__label">划线取词</span>
                      <p>已选中这段文字</p>
                    </template>
                    <template v-else-if="activeStep === 1">
                      <span class="demo-frame__label">本机处理中</span>
                      <div class="demo-frame__progress"><span></span></div>
                    </template>
                    <template v-else>
                      <span class="demo-frame__label">译文</span>
                      <p>{{ translatedText }}</p>
                    </template>
                  </div>
                </Transition>
              </div>
            </div>
          </div>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* 版面：桌面右侧演示固定在视野内，手机改为上方的紧凑演示。 */
.principles {
  padding: clamp(64px, 10vw, 124px) 0 clamp(54px, 9vw, 110px);
  background: #f7f7fc;
  color: var(--ink, #141722);
}
.principles__header { max-width: 680px; margin-bottom: clamp(26px, 5vw, 64px); }
.principles__header h2 { font-size: clamp(2rem, 5vw, 4rem); line-height: 1.15; letter-spacing: -.055em; }
.principles__header p { color: #555d70; font-size: clamp(.94rem, 1.6vw, 1.12rem); line-height: 1.8; margin-top: 15px; }
.principles__story { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.16fr); gap: clamp(28px, 6vw, 86px); align-items: start; }
.principles__steps { margin: 0; padding: 0; list-style: none; }
.principles__step { min-height: clamp(252px, 43vh, 410px); display: grid; align-content: start; }
.principles__step:last-child { min-height: clamp(250px, 38vh, 350px); }
.principles__step-card { border-radius: 23px; padding: clamp(22px, 3.4vw, 38px); border: 1px solid transparent; transition: background-color .32s ease, border-color .32s ease; }
.principles__step-card--active { background: #fff; border-color: #e5e4ef; }
.principles__number { color: #5748bb; font-size: .84rem; font-weight: 700; letter-spacing: .06em; }
.principles__step-card h3 { margin-top: 12px; font-size: clamp(1.37rem, 2.65vw, 2.02rem); line-height: 1.25; letter-spacing: -.035em; }
.principles__step-card button { display: inline; color: inherit; border: 0; border-radius: 3px; background: transparent; padding: 0; font-weight: inherit; text-align: start; }
.principles__step-card button:hover { color: #4c3bb8; }
.principles__step-card button:focus-visible { outline: 2px solid #6a58da; outline-offset: 4px; }
.principles__step-card p { margin-top: 14px; color: #555d70; font-size: clamp(.91rem, 1.4vw, 1.05rem); line-height: 1.9; }

/* 示意窗口不包含产品截图，用选区、进度和译文表现三个阶段。 */
.principles__demo {
  position: sticky;
  top: calc(var(--header, 64px) + 24px);
  margin: 0;
  padding: clamp(17px, 4vw, 56px);
  display: grid;
  align-items: center;
  min-height: clamp(320px, 37vw, 490px);
  border: 1px solid #e6e4f7;
  border-radius: clamp(24px, 3vw, 38px);
  background: radial-gradient(ellipse at 90% 0%, #e7dafa, transparent 64%), linear-gradient(135deg, #f2f0ff, #f2f5ff 70%);
}
.demo-frame { min-width: 0; border: 1px solid #e5e4f3; border-radius: 18px; background: #fff; overflow: hidden; box-shadow: 0 16px 46px #3b287b13; }
.demo-frame__top { display: flex; gap: 16px; align-items: center; justify-content: space-between; padding: 13px clamp(14px, 2.4vw, 26px); border-bottom: 1px solid #ecebf5; }
.demo-frame__caption { color: #545a70; font-size: .77rem; font-weight: 650; line-height: 1.3; }
.demo-frame__dots { display: inline-flex; gap: 5px; }
.demo-frame__dots i { width: 6px; height: 6px; border-radius: 50%; background: #d8d5ec; }
.demo-frame__body { padding: clamp(16px, 3.2vw, 36px); }
.demo-frame__label { display: block; color: #51459a; font-size: .79rem; font-weight: 700; }
.demo-frame__source { margin: 11px 0 20px; color: #22233c; font-size: clamp(.94rem, 1.83vw, 1.33rem); font-weight: 650; line-height: 1.55; overflow-wrap: anywhere; }
.demo-frame__selected { padding: 3px 4px; margin-inline: -4px; background-image: linear-gradient(90deg, #dcd9ff, #eae3fc); background-repeat: no-repeat; background-size: 100% 100%; border-radius: 4px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }

/* 参考线切换阶段后，CSS 播放从左到右的选区和译文入场。 */
[data-active-step="0"][data-in-view] .demo-frame__selected { animation: leaf-select .68s cubic-bezier(.26, .7, .36, 1) both; }
@keyframes leaf-select { from { background-size: 0 100%; } to { background-size: 100% 100%; } }
.demo-frame__output { display: grid; min-height: 90px; }
.demo-frame__phase { grid-area: 1 / 1; min-width: 0; min-height: 90px; padding: 14px clamp(12px, 2.5vw, 20px); border-radius: 12px; background: #f5f3ff; border: 1px solid #ede9fc; }
.demo-frame__phase p { margin-top: 9px; color: #262442; font-size: clamp(.85rem, 1.6vw, 1.12rem); font-weight: 650; line-height: 1.5; }
.demo-frame__phase--2 { background: #eff2ff; border-color: #e2e8ff; }
.demo-frame__progress { position: relative; height: 7px; margin-top: 21px; overflow: hidden; border-radius: 99px; background: #e4dff4; }
.demo-frame__progress span { display: block; height: 100%; width: 45%; border-radius: inherit; background: linear-gradient(90deg, #3d58dd, #a16bdc); animation: leaf-working 1.45s ease-in-out infinite alternate; }
@keyframes leaf-working { from { transform: translateX(0); } to { transform: translateX(122%); } }
.leaf-stage-enter-active, .leaf-stage-leave-active { transition: opacity .26s ease, transform .26s ease; }
.leaf-stage-enter-from { opacity: 0; transform: translateY(8px); }
.leaf-stage-leave-to { opacity: 0; transform: translateY(-6px); }

@media (max-width: 760px) {
  .principles__story { display: flex; flex-direction: column; gap: 18px; }
  .principles__demo { order: -1; align-self: stretch; z-index: 1; top: calc(var(--header, 64px) + 8px); min-height: 0; padding: clamp(13px, 4vw, 24px); border-radius: 24px; }
  .principles__steps { width: 100%; }
  .principles__step { min-height: clamp(202px, 37vh, 290px); }
  .principles__step:last-child { min-height: 0; padding-bottom: 24px; }
  .principles__step-card { padding: 20px 17px; }
  .demo-frame__top { padding: 10px 14px; }
  .demo-frame__body { padding: 13px 14px; }
  .demo-frame__source { margin: 7px 0 11px; }
  .demo-frame__output, .demo-frame__phase { min-height: 65px; }
  .demo-frame__phase { padding: 10px 12px; }
  .demo-frame__phase p { margin-top: 6px; }
  .demo-frame__progress { margin-top: 14px; }
}

@media (max-height: 510px) {
  .principles__demo { position: static; }
  .principles__step { min-height: 225px; }
}

@media (prefers-reduced-motion: reduce) {
  .principles__step-card, .leaf-stage-enter-active, .leaf-stage-leave-active { transition: none; }
  [data-active-step="0"][data-in-view] .demo-frame__selected, .demo-frame__progress span { animation: none; }
}
</style>
