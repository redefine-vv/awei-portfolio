<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue';
import sleighUrl from './santa-sleigh.webp';

const props = defineProps({ reducedMotion: Boolean });
const emit = defineEmits(['finished']);
const sprite = ref(null);
const ready = ref(false);

// 每张纸钞的进度和发出时间使用同一个数字，确保它从正在经过的雪橇下方落下来。
const flightDuration = 5200;
const stillDuration = 3150;
const bills = Array.from({ length: 18 }, (_, index) => {
  const progress = .1 + index * .042;
  const delay = Math.round(progress * flightDuration);
  const duration = 2870 + (index * 31 % 9) * 102;

  return {
    endTime: delay + duration,
    style: {
      '--drop-progress': progress,
      '--drop-delay': `${delay}ms`,
      '--drop-duration': `${duration}ms`,
      '--bill-scale': .82 + (index * 3 % 7) * .062,
      '--breeze': ((index * 67) % 23 - 10) / 12,
      '--turn': `${index % 2 ? 34 : -29}deg`,
      '--flutter-duration': `${1100 + (index * 7 % 9) * 83}ms`,
      '--still-x': `${20 + 11 * Math.floor(index / 3)}%`,
      '--still-y': `${49 + (index * 7 % 19)}%`,
    },
  };
});

const displayedBills = props.reducedMotion ? bills.filter((_, index) => index % 3 === 1) : bills;
const showDuration = Math.max(...bills.map(({ endTime }) => endTime)) + 160;
let finishTimer;
let closed = false;

// 首次加载透明 PNG 可能比计算动画慢。确认解码后才同时显示雪橇和开始计时。
async function prepareFlight() {
  const image = sprite.value;
  if (ready.value || closed || !image?.naturalWidth) return;

  try {
    await image.decode?.();
  } catch {
    // 图片浏览器已经成功加载时，即使没有解码回调，也可以继续播放。
    if (!image.complete || !image.naturalWidth) return;
  }

  if (ready.value || closed) return;
  ready.value = true;
  await nextTick();

  if (!closed) {
    finishTimer = window.setTimeout(() => emit('finished'), props.reducedMotion ? stillDuration : showDuration);
  }
}

onMounted(prepareFlight);
onUnmounted(() => {
  closed = true;
  window.clearTimeout(finishTimer);
});
</script>

<template>
  <div
    class="santa-sky"
    :data-ready="ready"
    :data-still="reducedMotion"
    :style="{ '--flight-duration': `${flightDuration}ms` }"
    aria-hidden="true"
  >
    <!-- 雪橇横移和上下轻浮分成两层，方便分别调整。 -->
    <div class="santa-flight">
      <img
        ref="sprite"
        class="santa-sleigh"
        :src="sleighUrl"
        width="960"
        height="320"
        fetchpriority="high"
        alt=""
        draggable="false"
        @load="prepareFlight"
        @error="emit('finished')"
      />
    </div>

    <!-- 外层只管飘落，里面的道具纸钞有两面和不同的翻转节奏。 -->
    <div v-for="(bill, index) in displayedBills" :key="index" class="santa-bill" :style="bill.style">
      <span class="santa-bill-paper">
        <span class="bill-side bill-front">
          <span class="bill-corner">100</span>
          <span class="bill-portrait"></span>
          <span class="bill-denomination"><small>USD</small><strong>$100</strong></span>
        </span>
        <span class="bill-side bill-back">
          <span class="bill-corner">100</span>
          <span class="bill-engraving"></span>
          <span class="bill-denomination"><small>USD</small><strong>$100</strong></span>
        </span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.santa-sky {
  --sleigh-width: clamp(146px, 27cqw, 384px);
  --flight-start: clamp(14px, 4cqw, 62px);
  --flight-end: calc(100cqw + 30px);
  --flight-top: clamp(9px, 3.8cqh, 52px);
  --bill-width: clamp(34px, 3.5cqw, 52px);
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  container-type: size;
  pointer-events: none;
  visibility: hidden;
}

.santa-sky[data-ready="true"] { visibility: visible; }

.santa-flight {
  position: absolute;
  top: var(--flight-top);
  left: 0;
  width: var(--sleigh-width);
  transform: translateX(var(--flight-start));
}

.santa-sleigh {
  display: block;
  width: 100%;
  height: auto;
  filter: drop-shadow(0 1px 7px rgba(255, 197, 119, .45));
}

.santa-sky[data-ready="true"][data-still="false"] .santa-flight {
  animation: sleigh-crossing var(--flight-duration) linear both;
}

.santa-sky[data-ready="true"][data-still="false"] .santa-sleigh {
  animation: sleigh-bob 2.1s ease-in-out infinite alternate;
}

@keyframes sleigh-crossing {
  from { transform: translate3d(var(--flight-start), 0, 0); }
  to { transform: translate3d(var(--flight-end), 0, 0); }
}

@keyframes sleigh-bob {
  from { transform: translateY(2px) rotate(-1.5deg); }
  to { transform: translateY(-6px) rotate(1.5deg); }
}

.santa-bill {
  --note-size: calc(var(--bill-width) * var(--bill-scale));
  --bill-drift: calc(var(--breeze) * clamp(44px, 8cqw, 100px));
  position: absolute;
  top: calc(var(--flight-top) + var(--sleigh-width) * .294);
  left: calc(var(--flight-start) + (var(--flight-end) - var(--flight-start)) * var(--drop-progress) + var(--sleigh-width) * .18 - var(--note-size) * .5);
  width: var(--note-size);
  perspective: 140px;
  opacity: 0;
}

.santa-bill-paper {
  display: block;
  position: relative;
  width: 100%;
  aspect-ratio: 2.19;
  color: #174635;
  font: 700 calc(var(--note-size) * .164) / 1 Georgia, serif;
  transform-style: preserve-3d;
}

.bill-side {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border: 1px solid #e2e8bc;
  border-radius: .18em;
  background:
    repeating-linear-gradient(0deg, transparent 0 1px, #28543724 1px 2px),
    linear-gradient(104deg, #99bd9f, #ecf1ce 47%, #c7dba8 67%, #9bbd9b);
  box-shadow: 0 1px 4px #050e1ba0;
  backface-visibility: hidden;
}

.bill-side::before {
  position: absolute;
  inset: 8% 4%;
  border: 1px solid #265543;
  border-radius: 2px;
  content: '';
}

.bill-back {
  transform: rotateY(180deg);
  background:
    repeating-linear-gradient(118deg, transparent 0 1px, #2b503322 1px 2px),
    linear-gradient(104deg, #9dc2a2, #e1edc7 62%, #9cc39c);
}

.bill-corner {
  position: absolute;
  top: 16%;
  left: 12%;
  font-size: .53em;
  font-variant-numeric: tabular-nums;
}

.bill-portrait,
.bill-engraving {
  position: absolute;
  top: 20%;
  left: 29%;
  width: 26%;
  height: 60%;
  overflow: hidden;
  border: 1px solid #3b604a;
  border-radius: 50%;
  background: repeating-radial-gradient(ellipse, #38664e94 0 1px, #d6e6be 1px 2px);
}

.bill-portrait::before {
  position: absolute;
  inset: 19% 30% 34%;
  border-radius: 48% 55% 44% 42%;
  background: #315842;
  content: '';
}

.bill-portrait::after {
  position: absolute;
  inset: 56% 13% -12%;
  border-radius: 47% 43% 0 0;
  background: #315842;
  content: '';
}

.bill-engraving {
  background:
    repeating-radial-gradient(ellipse, #396549 0 1px, transparent 1px 2px),
    linear-gradient(#f0f4d6, #9ab698);
}

.bill-denomination {
  position: absolute;
  top: 49%;
  right: 8%;
  display: grid;
  justify-items: center;
  gap: .12em;
  transform: translateY(-50%);
}

.bill-denomination small {
  font: 800 .5em / 1 var(--sans);
  letter-spacing: .08em;
}

.bill-denomination strong { font-size: 1em; }

.santa-sky[data-ready="true"][data-still="false"] .santa-bill {
  animation: bill-fall var(--drop-duration) var(--drop-delay) linear both;
}

.santa-sky[data-ready="true"][data-still="false"] .santa-bill-paper {
  animation: bill-flutter var(--flutter-duration) var(--drop-delay) ease-in-out infinite;
}

@keyframes bill-fall {
  0% { opacity: 0; transform: translate3d(0, -3px, 0); }
  8%, 77% { opacity: 1; }
  28% { transform: translate3d(calc(var(--bill-drift) * .33 + 15px), 19cqh, 0); }
  55% { transform: translate3d(calc(var(--bill-drift) * .68 - 13px), 41cqh, 0); }
  100% { opacity: 0; transform: translate3d(var(--bill-drift), 76cqh, 0); }
}

@keyframes bill-flutter {
  0% { transform: rotateZ(var(--turn)) rotateX(7deg) rotateY(5deg); }
  28% { transform: rotateZ(calc(var(--turn) * -.58)) rotateX(25deg) rotateY(139deg); }
  5%, 47% { animation-timing-function: cubic-bezier(.38, .17, .35, .92); }
  47% { transform: rotateZ(calc(var(--turn) * -.74)) rotateX(-12deg) rotateY(191deg); }
  75% { transform: rotateZ(calc(var(--turn) * .48)) rotateX(22deg) rotateY(278deg); }
  100% { transform: rotateZ(var(--turn)) rotateX(7deg) rotateY(365deg); }
}

/* 减少动态模式沿用同一套图案，把纸钞静态排在雪橇下面。 */
.santa-sky[data-still="true"] .santa-flight {
  top: 9%;
  left: 50%;
  width: clamp(182px, 40cqw, 420px);
  transform: translateX(-50%);
}

.santa-sky[data-still="true"] .santa-bill {
  top: var(--still-y);
  left: var(--still-x);
  transform: rotate(var(--turn));
  opacity: 1;
}
</style>
