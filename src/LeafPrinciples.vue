<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

// 改下面两行可以替换演示里的原文和译文。
const sourceText = 'English is the key that unlocks the world.';
const translatedText = '英语是打开世界的钥匙。';
const demo = ref(null);
let observer;

// 卡片第一次进入视野时播放演示。没有观察器或开启减少动态效果时，两句直接显示。
onMounted(() => {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const card = demo.value;
  card.classList.add('is-ready');
  observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    card.classList.add('is-visible');
    observer.disconnect();
  }, { threshold: 0.25 });
  observer.observe(card);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="principles">
    <!-- 同一张卡依次划亮英文和显示中文，原文始终保留。 -->
    <figure ref="demo" class="principles__demo">
      <figcaption>离线翻译示例</figcaption>
      <div class="demo-frame">
        <div class="demo-frame__source">
          <span class="demo-frame__label">英文原文</span>
          <p class="demo-frame__text" lang="en"><mark class="demo-frame__selected">{{ sourceText }}</mark></p>
        </div>
        <div class="demo-frame__result">
          <span class="demo-frame__label">中文译文</span>
          <p class="demo-frame__text demo-frame__translation">{{ translatedText }}</p>
        </div>
      </div>
    </figure>

    <!-- 技术说明以已核对的 Windows 版本为例。 -->
    <section class="leaf-technology" aria-labelledby="leaf-principles-title">
      <header class="leaf-technology__heading">
        <h2 id="leaf-principles-title">技术原理</h2>
        <p>以 Windows 版为例，Leaf 在本机通过词典查询和模型推理两条路径处理文本。</p>
      </header>
      <div class="leaf-technology__grid">
        <div>
          <h3>本地词典查询</h3>
          <p>ECDICT 英汉词库存储在 SQLite 数据库中。英译中时，Leaf 优先按完整词条查询，命中后直接返回释义、词性等词典数据。</p>
        </div>
        <div>
          <h3>离线模型推理</h3>
          <p>中文内容和词库未命中的英文交给本地 OPUS-MT 模型。SentencePiece 将文本拆成模型可读的片段，CTranslate2 在本机 CPU 上运行模型并生成译文。词库和模型准备好后，整个过程无需联网。</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* 原文和译文在宽屏上并排，在手机上上下排列。 */
.principles__demo {
  margin: 0;
  padding: clamp(20px, 4vw, 50px);
  border: 1px solid #e6e0f4;
  border-radius: clamp(22px, 3vw, 34px);
  background: radial-gradient(ellipse at 93% 0%, #e9ddfb, transparent 64%), linear-gradient(135deg, #f5f1ff, #f1f4ff 75%);
}
.principles__demo figcaption {
  margin-bottom: 17px;
  color: #55478f;
  font-size: 14px;
  font-weight: 700;
}
.demo-frame {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  padding: clamp(12px, 2vw, 21px);
  border: 1px solid #e5e4f3;
  border-radius: 21px;
  background: var(--white);
  box-shadow: 0 16px 46px #3b287b13;
}
.demo-frame__source, .demo-frame__result {
  min-width: 0;
  padding: clamp(15px, 2vw, 25px);
  border-radius: 14px;
}
.demo-frame__source { background: #f9f8fc; }
.demo-frame__result { background: #f1edff; }
.demo-frame__label { color: #51459a; font-size: 14px; font-weight: 700; }
.demo-frame__text {
  margin-top: 10px;
  color: #22233c;
  font-size: clamp(1.02rem, 1.9vw, 1.43rem);
  font-weight: 650;
  line-height: 1.62;
  overflow-wrap: anywhere;
}
.demo-frame__selected {
  margin-inline: -4px;
  padding: 3px 4px;
  border-radius: 4px;
  background: linear-gradient(90deg, #dcdaff, #eee3fc) left center / 100% 100% no-repeat;
  color: inherit;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
.demo-frame__translation { color: #342b72; }

/* 先画选区，再显示译文。结果预留空间，动画过程中卡片不会跳动。 */
@media (prefers-reduced-motion: no-preference) {
  .is-ready .demo-frame__selected { background-size: 0% 100%; }
  .is-ready .demo-frame__result { opacity: 0; }
  .is-visible .demo-frame__selected { animation: leaf-select .65s var(--curve) both; }
  .is-visible .demo-frame__result { animation: leaf-result .42s .68s var(--curve) both; }
}
@keyframes leaf-select { from { background-size: 0% 100%; } to { background-size: 100% 100%; } }
@keyframes leaf-result { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }

/* 技术区只写实现，分栏说明词典路径与模型路径。 */
.leaf-technology { margin-top: clamp(50px, 8vw, 96px); }
.leaf-technology__heading { margin-bottom: clamp(23px, 4vw, 43px); }
.leaf-technology h2 { font-size: clamp(30px, 4vw, 50px); line-height: 1.13; letter-spacing: -.045em; }
.leaf-technology p { color: #4b4f63; font-size: clamp(15px, 1.6vw, 17px); line-height: 1.8; }
.leaf-technology__heading p { margin-top: 11px; }
.leaf-technology__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.leaf-technology__grid > div {
  min-width: 0;
  padding: clamp(18px, 3.3vw, 34px);
  border: 1px solid #e7e3f0;
  border-radius: 19px;
  background: #faf9fd;
}
.leaf-technology h3 { margin-bottom: 9px; color: #252038; font-size: clamp(19px, 2.2vw, 25px); }

@media (max-width: 680px) {
  .demo-frame, .leaf-technology__grid { grid-template-columns: minmax(0, 1fr); }
  .principles__demo { padding: 17px; }
  .demo-frame { gap: 9px; }
}
</style>
