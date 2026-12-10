import { reactive } from "vue";

export const room = reactive({
  me: "Jonas",
  round: "Freitagabend",
});

export function initial(name) {
  return name.charAt(0).toUpperCase();
}
