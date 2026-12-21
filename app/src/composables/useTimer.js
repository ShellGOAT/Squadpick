import { onUnmounted, ref } from "vue";

export function useTimer() {
  const running = ref(false);
  let timerId;

  function clear() {
    clearTimeout(timerId);
    clearInterval(timerId);
    timerId = undefined;
    running.value = false;
  }

  function after(ms, fn) {
    clear();
    running.value = true;
    timerId = setTimeout(() => {
      timerId = undefined;
      running.value = false;
      fn();
    }, ms);
  }

  function every(ms, fn) {
    clear();
    running.value = true;
    timerId = setInterval(fn, ms);
  }

  onUnmounted(clear);

  return { running, after, every, clear };
}
