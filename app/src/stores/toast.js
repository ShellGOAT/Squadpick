import { ref } from "vue";
import { defineStore } from "pinia";

export const useToastStore = defineStore("toast", () => {
  const text = ref("");
  const icon = ref("ti-check");
  const visible = ref(false);

  let toastTimer;

  function show(message, toastIcon = "ti-check") {
    text.value = message;
    icon.value = toastIcon;
    visible.value = true;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      visible.value = false;
    }, 2400);
  }

  return { text, icon, visible, show };
});
