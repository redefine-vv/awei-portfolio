import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  // 使用相对资源路径，构建后的网页放在网站子目录里时也能找到图片和样式。
  base: './',
  // 让 Vite 识别并编译 App.vue 这类 Vue 单文件组件。
  plugins: [vue()],
});
