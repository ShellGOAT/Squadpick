import { reactive } from "vue";

export const room = reactive({
  me: "Jonas",
  round: "Freitagabend",
  friends: ["Lena", "Max", "Kai"],
  joined: 0,
  left: [],
});

export const answers = reactive({
  mode: "koop",
  genres: { Survival: "yes", Horror: "no" },
  priceIndex: 2,
});

export const MIN = 4;
export const MAX = 6;

export const toast = reactive({ text: "", icon: "ti-check", show: false });

let toastTimer;

export function initial(name) {
  return name.charAt(0).toUpperCase();
}

export function avatarClass(name) {
  return { L: "p-l", M: "p-m", K: "p-k" }[name.charAt(0).toUpperCase()] || "";
}

export function showToast(text, icon = "ti-check") {
  toast.text = text;
  toast.icon = icon;
  toast.show = true;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.show = false;
  }, 2400);
}
