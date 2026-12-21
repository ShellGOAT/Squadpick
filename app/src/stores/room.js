import { computed, reactive, ref } from "vue";
import { defineStore } from "pinia";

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
  const activeFriends = computed(() =>
    friends.value.filter((friend) => !left.value.includes(friend)),
  );

  function createRoom(name, round) {
    me.value = name;
    roundName.value = round;
    joined.value = 0;
    left.value = [];
  }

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
