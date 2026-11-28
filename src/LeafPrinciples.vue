<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

// 每一项都有独立的说明和演示标题。修改示例只需改下面两句文字。
const steps = [
  { title: '划线取词', description: '在支持划线取词的应用里，拖动鼠标选中原文。松开鼠标后，Leaf 就能读取这段文字。', visualLabel: '选中的原文' },
  { title: '在本机完成翻译', description: '单个英文单词优先查内置离线词典，遇到句子或词典未收录的单词，由本机翻译模型处理。这个过程无需联网。', visualLabel: '本机翻译' },
  { title: '读完译文，继续阅读', description: '译文出现在浮动结果窗口里，焦点仍留在原来的应用。看懂这句话后，可以接着读下去。', visualLabel: '中文译文' },
];
const sourceText = 'English is the key that unlocks the world.';
const translatedText = '英语是打开世界的钥匙。';

const stepList = ref(null);
let observer;

// 每张演示卡在进入视野时播放一次，然后解除观察。
onMounted(() => {
  if (!('IntersectionObserver' in window)) return;

  const visibilityThreshold = 0.45;
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.intersectionRatio < visibilityThreshold) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: visibilityThreshold });

  stepList.value.querySelectorAll('.principles__demo').forEach((demo) => observer.observe(demo));
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <section class="principles" aria-labelledby="leaf-principles-title">
    <div class="shell">
      <header class="principles__header">
        <h2 id="leaf-principles-title">它是怎么工作的</h2>
        <p>向下滚动，看看一句英文如何翻成中文。</p>
      </header>

      <ol ref="stepList" class="principles__steps">
        <li v-for="(step, index) in steps" :key="step.title" class="principles__step" :data-leaf-step="index">
          <div class="principles__step-card">
            <span class="principles__number" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.description }}</p>
          </div>

          <figure class="principles__demo" :data-leaf-stage="index">
            <figcaption>流程示意</figcaption>
            <div class="demo-frame">
              <span class="demo-frame__label">{{ step.visualLabel }}</span>
              <p v-if="index === 0" class="demo-frame__text" lang="en">
                <mark class="demo-frame__selected">{{ sourceText }}</mark>
              </p>
              <template v-else-if="index === 1">
                <p class="demo-frame__text" lang="en">{{ sourceText }}</p>
                <div class="demo-frame__progress" aria-hidden="true"><span></span></div>
              </template>
              <p v-else class="demo-frame__text demo-frame__translation">{{ translatedText }}</p>
            </div>
          </figure>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
/* 每一行的说明和演示一起随页面滚动。手机把同一行的两部分上下排列。 */
.principles {
  padding: clamp(64px, 10vw, 124px) 0 clamp(54px, 9vw, 110px);
  background: #f7f7fc;
  color: var(--ink, #141722);
}
.principles__header { max-width: 680px; margin-bottom: clamp(28px, 6vw, 76px); }
.principles__header h2 { font-size: clamp(2rem, 5vw, 4rem); line-height: 1.15; letter-spacing: -.055em; }
.principles__header p { color: #555d70; font-size: clamp(.94rem, 1.6vw, 1.12rem); line-height: 1.8; margin-top: 15px; }
.principles__steps { display: grid; gap: clamp(32px, 6vw, 84px); margin: 0; padding: 0; list-style: none; }
.principles__step { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.18fr); align-items: center; gap: clamp(22px, 6vw, 86px); }
.principles__step + .principles__step { padding-top: clamp(32px, 6vw, 84px); border-top: 1px solid #e4e3f0; }
.principles__step-card { padding-inline-end: clamp(0px, 2.5vw, 30px); }
.principles__number { color: #5748bb; font-size: .84rem; font-weight: 700; letter-spacing: .06em; }
.principles__step-card h3 { margin-top: 12px; font-size: clamp(1.37rem, 2.65vw, 2.02rem); line-height: 1.25; letter-spacing: -.035em; }
.principles__step-card p { margin-top: 14px; color: #555d70; font-size: clamp(.91rem, 1.4vw, 1.05rem); line-height: 1.9; }

/* 三张示意卡分别展示英文选区、离线处理和中文译文。 */
.principles__demo {
  min-width: 0;
  margin: 0;
  padding: clamp(18px, 3vw, 34px);
  border: 1px solid #e6e4f7;
  border-radius: clamp(24px, 3vw, 34px);
  background: radial-gradient(ellipse at 90% 0%, #e9ddfb, transparent 64%), linear-gradient(135deg, #f5f1ff, #f2f5ff 70%);
}
.principles__demo figcaption { margin-bottom: 11px; color: #55478f; font-size: .76rem; font-weight: 700; }
.demo-frame {
  min-height: clamp(106px, 12.4vw, 150px);
  display: grid;
  align-content: center;
  gap: 10px;
  min-width: 0;
  padding: clamp(16px, 2.7vw, 31px);
  border: 1px solid #e5e4f3;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 16px 46px #3b287b13;
}
.demo-frame__label { color: #51459a; font-size: .79rem; font-weight: 700; }
.demo-frame__text { color: #22233c; font-size: clamp(1rem, 1.9vw, 1.43rem); font-weight: 650; line-height: 1.52; overflow-wrap: anywhere; }
.demo-frame__selected { color: inherit; padding: 3px 5px; margin-inline: -5px; background: linear-gradient(90deg, #dcdaff, #eee3fc) left center / 100% 100% no-repeat; border-radius: 4px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.demo-frame__progress { height: 5px; margin-top: 4px; overflow: hidden; border-radius: 99px; background: #ebe6f7; }
.demo-frame__progress span { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #475de3, #9a62d5); transform-origin: left; }
.demo-frame__translation { color: #342b72; }

/* 入场时只播放选区扫过、进度填充和译文显现，卡片本身不移动。 */
@media (prefers-reduced-motion: no-preference) {
  .is-visible .demo-frame__selected { animation: leaf-select .72s cubic-bezier(.26, .7, .36, 1) both; }
  .is-visible .demo-frame__progress span { animation: leaf-process .9s cubic-bezier(.26, .7, .36, 1) both; }
  .is-visible .demo-frame__translation { animation: leaf-result .58s cubic-bezier(.26, .7, .36, 1) both; }
}
@keyframes leaf-select { from { background-size: 0 100%; } to { background-size: 100% 100%; } }
@keyframes leaf-process { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes leaf-result { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }

@media (max-width: 760px) {
  .principles__step { grid-template-columns: minmax(0, 1fr); }
  .principles__step-card { padding-inline-end: 0; }
  .principles__demo { padding: 15px; }
  .demo-frame { padding: 16px; }
}
</style>
