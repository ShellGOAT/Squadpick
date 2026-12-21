import { ref } from "vue";
import { defineStore } from "pinia";

/**
 * Hält die Meldung, die AppToast in allen Ansichten zeigt.
 * @returns {import('pinia').StoreGeneric} Toast-Store.
 */
export const useToastStore = defineStore("toast", () => {
  const text = ref("");
  const icon = ref("ti-check");
  const visible = ref(false);

  let toastTimer;

  /**
   * Zeigt eine Meldung und ersetzt dabei den vorherigen Timer.
   * @param {string} message Meldungstext.
   * @param {string} [toastIcon="ti-check"] Name des Symbols.
   */
  function show(message, toastIcon = "ti-check") {
    text.value = message;
    icon.value = toastIcon;
    visible.value = true;
    // Ein neuer Toast soll nicht vom alten Timer vorzeitig geschlossen werden.
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      visible.value = false;
    }, 2400);
  }

  return { text, icon, visible, show };
});
