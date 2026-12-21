import { onUnmounted, ref } from "vue";

/**
 * Verwaltet einen Timer, der beim Entfernen der Komponente beendet wird.
 * @returns {{ running: import('vue').Ref<boolean>, after: Function, every: Function, clear: Function }} Timer-Steuerung.
 */
export function useTimer() {
  const running = ref(false);
  let timerId;

  /** Beendet den aktiven Timer. */
  function clear() {
    clearTimeout(timerId);
    clearInterval(timerId);
    timerId = undefined;
    running.value = false;
  }

  /**
   * Führt eine Funktion einmal nach einer Pause aus.
   * @param {number} ms Wartezeit in Millisekunden.
   * @param {() => void} fn Auszuführende Funktion.
   */
  function after(ms, fn) {
    clear();
    running.value = true;
    timerId = setTimeout(() => {
      timerId = undefined;
      running.value = false;
      fn();
    }, ms);
  }

  /**
   * Führt eine Funktion wiederholt aus.
   * @param {number} ms Pause zwischen den Aufrufen.
   * @param {() => void} fn Auszuführende Funktion.
   */
  function every(ms, fn) {
    clear();
    running.value = true;
    timerId = setInterval(fn, ms);
  }

  // So läuft kein Callback weiter, nachdem die Komponente weg ist.
  onUnmounted(clear);

  return { running, after, every, clear };
}
