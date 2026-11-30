import { createApp } from 'vue';
import '../../styles.css';
import ChristmasPreview from './ChristmasPreview.vue';

// Vite 本地预览地址为 /preview/christmas/，入口独立于作品集首页。
createApp(ChristmasPreview).mount('#app');
