import { defineComponent } from 'vue/dist/vue.esm-bundler.js';
import './Modal.scss';

export default defineComponent({
  name: 'Modal',
  props: {
    title: { type: String, default: '提示' },
    visible: { type: Boolean, default: false },
  },
  emits: ['update:visible', 'close'],
  setup(props, { emit }) {
    const closeModal = () => {
      emit('update:visible', false);
      emit('close');
    };
    const handleOverlayClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).classList.contains('modal-overlay')) {
        closeModal();
      }
    };
    return { closeModal, handleOverlayClick };
  },
  template: `
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="visible" class="modal-overlay" @click="handleOverlayClick">
          <div class="modal-container">
            <div class="modal-header">
              <h3 class="modal-title">{{ title }}</h3>
              <button class="modal-close" @click="closeModal">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div class="modal-body">
              <slot></slot>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  `,
});
