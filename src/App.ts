import { defineComponent } from 'vue/dist/vue.esm-bundler.js';
import NavBar from '@/components/NavBar.ts';
import './App.scss';

export default defineComponent({
  name: 'App',
  components: { NavBar },
  template: `
    <div class="app-container">
      <NavBar />
      <main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  `,
});
