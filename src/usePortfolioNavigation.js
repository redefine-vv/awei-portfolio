import { nextTick, onMounted, onUnmounted, shallowRef } from 'vue';
import { booksTitle, softwareTitle } from './software.js';

const softwareHash = '#/software';
const booksHash = '#/books';

export function usePortfolioNavigation(softwareList) {
  // 使用 # 后的路径，让 GitHub Pages 也可以直接打开或刷新详情页。
  function readRoute() {
    const hash = window.location.hash.replace(/\/$/, '');
    if (hash === booksHash) return { page: 'books' };
    if (hash === softwareHash || hash.startsWith(`${softwareHash}/`)) {
      const slug = hash.slice(softwareHash.length + 1);
      const software = softwareList.find((item) => item.slug === slug);
      return software ? { page: 'detail', software } : { page: 'software' };
    }
    return { page: 'home' };
  }

  const route = shallowRef(readRoute());

  function updateTitle() {
    if (route.value.page === 'home') {
      document.title = '阿伟作品集';
      return;
    }
    const label = route.value.page === 'books' ? booksTitle : route.value.software?.name || softwareTitle;
    document.title = `${label} · 阿伟作品集`;
  }

  function positionPage(hash) {
    const anchor = route.value.page === 'home' && document.getElementById(hash.slice(1));
    if (anchor) {
      anchor.scrollIntoView({ behavior: 'instant', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  // 跨页面时先等 Vue 渲染，再定位和移动键盘焦点。首页内部锚点交给浏览器。
  async function onHashChange() {
    const next = readRoute();
    if (next.page === route.value.page && next.software === route.value.software) return;

    route.value = next;
    const hash = window.location.hash;
    updateTitle();
    await nextTick();
    if (hash !== window.location.hash) return;

    positionPage(hash);
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }

  onMounted(() => {
    updateTitle();
    positionPage(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
  });

  onUnmounted(() => window.removeEventListener('hashchange', onHashChange));

  return route;
}
