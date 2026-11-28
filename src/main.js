// 引入 Vue、页面组件和全站样式。页面内容在 App.vue，外观在 styles.css。
import { createApp } from 'vue';
import App from './App.vue';
import '../styles.css';

// 把 Vue 页面渲染到 index.html 中 id 为 app 的容器里。
createApp(App).mount('#app');
