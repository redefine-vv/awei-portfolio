import { onBeforeUnmount, onMounted, watch } from 'vue';

// hero 是首屏区域，main 是正文区域。这里负责首屏视差和下方内容入场。
export function useScrollMotion(hero, main, enabled) {
  let motionPreference;
  let revealObserver;
  let heroObserver;
  let scrollFrame;
  let heroVisible = true;
  let lastProgress;

  // 把首屏滚出的距离换算成 0 到 1 的进度。想改视差幅度，可以调整 styles.css 里使用 --hero-progress 的位移数值。
  function updateHeroProgress() {
    scrollFrame = undefined;
    const bounds = hero.value.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, -bounds.top / Math.max(bounds.height, 1))).toFixed(3);
    if (progress === lastProgress) return;
    hero.value.style.setProperty('--hero-progress', progress);
    lastProgress = progress;
  }

  // 浏览器准备绘制下一帧时再更新，使连续滚动时每帧最多重新计算一次。
  function requestHeroUpdate() {
    if (heroVisible && scrollFrame === undefined) {
      scrollFrame = window.requestAnimationFrame(updateHeroProgress);
    }
  }

  // 停止观察和监听，并清除动画状态。重新设置动画或离开页面时都会用到。
  function stopMotion() {
    revealObserver?.disconnect();
    heroObserver?.disconnect();
    document.documentElement.classList.remove('has-reveal');
    window.removeEventListener('scroll', requestHeroUpdate);
    window.removeEventListener('resize', requestHeroUpdate);
    if (scrollFrame !== undefined) window.cancelAnimationFrame(scrollFrame);
    scrollFrame = undefined;
    heroVisible = true;
    lastProgress = undefined;
    hero.value?.style.removeProperty('--hero-progress');
  }

  function configureMotion() {
    stopMotion();
    // 只在首页启用滚动动效，并尊重系统的「减少动态效果」设置。
    if (!enabled.value || !hero.value || !main.value || motionPreference.matches) return;

    if ('IntersectionObserver' in window) {
      // 给 App.vue 的元素加上 data-reveal，滚到视野里时这里会添加 is-visible，交给 styles.css 播放入场动画。
      revealObserver = new IntersectionObserver((entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }, { threshold: 0.1 });

      // 一打开页面就看得到的内容直接显示，其余内容等滚到视野里再入场。
      for (const item of main.value.querySelectorAll('[data-reveal]:not(.is-visible)')) {
        const bounds = item.getBoundingClientRect();
        if (bounds.top < window.innerHeight && bounds.bottom > 0) {
          item.classList.add('is-visible');
        } else {
          revealObserver.observe(item);
        }
      }
      document.documentElement.classList.add('has-reveal');

      // 首屏滚出视野后就停止逐帧读取位置，滚回首屏再继续视差。
      heroObserver = new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
        requestHeroUpdate();
      });
      heroObserver.observe(hero.value);
    }

    // 滚动和调整窗口大小都会改变首屏的位置，需要更新进度。
    window.addEventListener('scroll', requestHeroUpdate, { passive: true });
    window.addEventListener('resize', requestHeroUpdate);
    requestHeroUpdate();
  }

  // 等 Vue 把页面渲染出来后，再读取页面元素并启用动画。
  onMounted(() => {
    motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    configureMotion();
    motionPreference.addEventListener('change', configureMotion);
  });

  watch(enabled, configureMotion, { flush: 'post' });

  // 页面组件移除时清理监听，避免重复进入页面后叠加动画。
  onBeforeUnmount(() => {
    motionPreference.removeEventListener('change', configureMotion);
    stopMotion();
  });
}
