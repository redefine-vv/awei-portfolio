<script setup>
import LeafPrinciples from './LeafPrinciples.vue';
import { softwareList } from './software.js';

// software 为空时显示目录；选中某项时显示该软件的详情。
defineProps({
  software: { type: Object, default: null },
});
</script>

<template>
  <main id="main-content" class="software-page" :class="{ 'software-page--detail': software }" tabindex="-1">
    <div class="shell software-page-shell">
      <nav aria-label="返回上一级" class="software-navigation">
        <a class="software-back" :href="software ? '#/software' : '#works'">
          <span class="icon-arrow" aria-hidden="true"></span>{{ software ? '返回软件列表' : '返回精选作品' }}
        </a>
      </nav>

      <!-- 软件目录。v-for 按 software.js 的顺序生成列表，每项占一行。 -->
      <template v-if="!software">
        <h1 class="software-page-title">我开发的软件</h1>
        <ul class="software-list" aria-label="软件列表">
          <li v-for="item in softwareList" :key="item.slug">
            <a class="software-row" :href="`#/software/${item.slug}`">
              <img class="software-icon" :src="item.icon" alt="" width="64" height="64">
              <div class="software-row-copy">
                <div class="software-row-heading">
                  <h2>{{ item.name }}</h2>
                  <span v-if="item.status" class="software-status">{{ item.status }}</span>
                </div>
                <p>{{ item.summary }}</p>
              </div>
              <span class="icon-arrow software-row-arrow" aria-hidden="true"></span>
            </a>
          </li>
        </ul>
      </template>

      <template v-else>
        <!-- 详情页开头显示软件名称、平台和简介，下方先讲开发来历。 -->
        <header class="software-intro">
          <img class="software-icon software-icon--large" :src="software.icon" alt="" width="64" height="64">
          <div>
            <h1 class="software-page-title">{{ software.name }}</h1>
            <p class="software-intro-summary">{{ software.summary }}</p>
            <div class="software-meta">
              <span v-if="software.platform">{{ software.platform }}</span>
              <span v-if="software.status" class="software-status">{{ software.status }}</span>
            </div>
          </div>
        </header>
        <section v-if="software.story?.length" class="software-story" aria-labelledby="software-story-title">
          <h2 id="software-story-title">{{ software.storyHeading }}</h2>
          <div class="software-story-copy">
            <p v-for="(paragraph, index) in software.story" :key="index">{{ paragraph }}</p>
          </div>
        </section>

        <!-- Leaf 的滚动演示在独立组件里，方便以后为其他软件添加不同介绍。 -->
        <LeafPrinciples v-if="software.slug === 'leaf'" />
      </template>
    </div>
  </main>
</template>

<style scoped>
/* 目录和详情共用页面宽度。修改这里可调整内页的背景、留白和字号。 */
.software-page {
  min-height: calc(100svh - var(--header) - 100px);
  background: var(--paper);
  padding-block: clamp(36px, 5.5vw, 86px) clamp(78px, 9vw, 146px);
  outline: none;
}

.software-page--detail { background: var(--white); }
.software-page-shell { max-width: 1100px; }
.software-navigation { margin-bottom: clamp(27px, 4vw, 46px); }
.software-back {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  min-height: 44px;
  color: #463e73;
  font-size: 14px;
  font-weight: 650;
}
.software-back:hover { color: var(--blue); }
.software-back .icon-arrow { transform: rotate(180deg); }
.software-page-title {
  color: var(--ink);
  font-size: clamp(38px, 6.8vw, 89px);
  font-weight: 700;
  letter-spacing: -.06em;
  line-height: 1.03;
}

/* 软件列表每一行左边是图标，中间是简介，右边的箭头表示可以进入详情。 */
.software-list {
  display: grid;
  gap: 14px;
  margin: clamp(23px, 4vw, 51px) 0 0;
  padding: 0;
  list-style: none;
}
.software-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: clamp(13px, 2.8vw, 36px);
  min-height: 125px;
  padding: clamp(15px, 2.7vw, 31px);
  border: 1px solid #e1deee;
  border-radius: 23px;
  background: var(--white);
  box-shadow: 0 5px 20px #24204c08;
  transition: border-color .2s ease, box-shadow .25s ease;
}
.software-row:hover { border-color: #b5a9e4; box-shadow: 0 9px 24px #35265d13; }
.software-icon {
  width: clamp(47px, 6vw, 71px);
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
  border-radius: 19%;
}
.software-row-heading { display: flex; align-items: center; flex-wrap: wrap; gap: 7px 14px; }
.software-row h2 { font-size: clamp(23px, 3.1vw, 34px); letter-spacing: -.04em; line-height: 1.18; }
.software-row p { margin-top: 7px; color: var(--muted); font-size: 15px; line-height: 1.65; }
.software-status {
  display: inline-block;
  width: fit-content;
  padding: 4px 10px;
  border-radius: 999px;
  background: #f0eaff;
  color: #5b3fa3;
  font-size: 12px;
  font-weight: 650;
  line-height: 1.4;
  white-space: nowrap;
}
.software-row-arrow { color: #553c9d; transition: transform .2s ease; }
.software-row:hover .software-row-arrow { transform: translateX(3px); }

/* 详情中，来历排在滚动演示前面。手机上将标题和正文依次排开。 */
.software-intro {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: clamp(17px, 4vw, 52px);
  padding: clamp(25px, 5vw, 62px);
  border: 1px solid #e3dff0;
  border-radius: clamp(22px, 3vw, 35px);
  background: radial-gradient(ellipse at 90% 10%, #e9e4ff, transparent 70%), #faf9ff;
}
.software-icon--large {
  width: clamp(58px, 12.5vw, 141px);
  box-shadow: 0 10px 35px #243db629;
  border-radius: 19%;
}
.software-intro-summary { margin-top: 12px; max-width: 34rem; color: #494762; font-size: clamp(15px, 2vw, 22px); line-height: 1.55; }
.software-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 9px 13px; margin-top: 14px; color: #534b6c; font-size: 13px; font-weight: 600; }
.software-story {
  display: grid;
  grid-template-columns: minmax(0, .9fr) minmax(0, 1.8fr);
  gap: 25px clamp(34px, 7vw, 87px);
  align-items: start;
  padding-block: clamp(56px, 9vw, 110px);
}
.software-story h2 { font-size: clamp(30px, 4vw, 50px); line-height: 1.13; letter-spacing: -.045em; }
.software-story-copy { display: grid; gap: 1em; max-width: 38rem; color: #3f4255; font-size: clamp(16px, 1.54vw, 19px); line-height: 1.82; }

@media (max-width: 620px) {
  .software-page { padding-block-start: 22px; }
  .software-row p { font-size: 14px; }
  .software-intro { align-items: start; }
  .software-story { grid-template-columns: 1fr; }
}
</style>
