export function initial(name) {
  return name.charAt(0).toUpperCase();
}

export function avatarClass(name) {
  return { L: "p-l", M: "p-m", K: "p-k" }[name.charAt(0).toUpperCase()] || "";
}
