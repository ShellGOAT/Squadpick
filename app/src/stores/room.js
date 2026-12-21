import { computed, reactive, ref } from "vue";
import { defineStore } from "pinia";

/**
 * Teilt Raumdaten und Antworten zwischen Lobby, Fragen und Abstimmung.
 * @returns {import('pinia').StoreGeneric} Raum-Store.
 */
export const useRoomStore = defineStore("room", () => {
  const me = ref("Jonas");
  const roundName = ref("Freitagabend");
  const friends = ref(["Lena", "Max", "Kai"]);
  const joined = ref(0);
  const left = ref([]);
  const answers = reactive({
    mode: "koop",
    genres: { Survival: "yes", Horror: "no" },
    priceIndex: 2,
  });

  const MIN = 4;
  const MAX = 6;
  const count = computed(() => joined.value + 1);
  // Ausgetretene Freunde dürfen die nächste Berechnung nicht mehr beeinflussen.
  const activeFriends = computed(() =>
    friends.value.filter((friend) => !left.value.includes(friend)),
  );

  /**
   * Setzt den Raum zurück, damit die neue Lobby frisch startet.
   * @param {string} name Name der hostenden Person.
   * @param {string} round Name der Runde.
   */
  function createRoom(name, round) {
    me.value = name;
    roundName.value = round;
    joined.value = 0;
    left.value = [];
  }

  /**
   * Verhindert doppelte Einträge bei wiederholtem Austritt.
   * @param {string} name Name der Person.
   */
  function leave(name) {
    if (!left.value.includes(name)) {
      left.value.push(name);
    }
  }

  return {
    me,
    round: roundName,
    friends,
    joined,
    left,
    answers,
    MIN,
    MAX,
    count,
    activeFriends,
    createRoom,
    leave,
  };
});
