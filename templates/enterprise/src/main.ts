import './styles/reset.css';
import './styles/fonts.css';
import './styles/variables.css';
import './styles/typography.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/responsive.css';
import './styles/animations.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';

const app = createApp(App);
app.use(createPinia());
app.use(router);
void router.isReady().then(() => {
  app.mount('#app');
});
