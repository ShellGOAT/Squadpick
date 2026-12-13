import { reactive } from "vue";

export const catalog = [
  { name: "Valheim", app: 892970, price: 9.99 },
  { name: "Stardew Valley", app: 413150, price: 13.99 },
  { name: "Lethal Company", app: 1966720, price: 9.75 },
  { name: "Phasmophobia", app: 739630, price: 13.99 },
  { name: "Deep Rock Galactic", app: 548430, price: 29.99 },
  { name: "Among Us", app: 945360, price: 3.99 },
  { name: "Raft", app: 648800, price: 19.99 },
  { name: "Grounded", app: 962130, price: 39.99 },
  { name: "Content Warning", app: 2881650, price: 6.99 },
  { name: "Golf With Your Friends", app: 431240, price: 14.99 },
  { name: "Don't Starve Together", app: 322330, price: 14.99 },
  { name: "Sons of the Forest", app: 1326470, price: 28.99 },
  { name: "Terraria", app: 105600, price: 9.99 },
  { name: "Left 4 Dead 2", app: 550, price: 9.75 },
  { name: "Counter-Strike 2", app: 730, price: 0 },
];

export function cover(app) {
  return `https://cdn.cloudflare.steamstatic.com/steam/apps/${app}/header.jpg`;
}

export function euro(price) {
  return `${price.toFixed(2).replace(".", ",")} €`;
}

export function priceText(price) {
  return price === 0 ? "Gratis" : euro(price);
}

export const picks = reactive([
  { name: "Valheim", by: "me" },
  { name: "Stardew Valley", by: "Lena" },
  { name: "Lethal Company", by: "Max" },
]);

export function findGame(name) {
  return catalog.find((game) => game.name.toLowerCase() === name.toLowerCase());
}
