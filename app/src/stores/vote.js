import { ref } from "vue";
import { defineStore } from "pinia";
import { canReject } from "../logic/voting.js";

export const useVoteStore = defineStore("vote", () => {
  const games = ref([
    {
      name: "Valheim",
      app: 892970,
      genre: "Survival",
      price: 9.99,
      by: "me",
      owners: ["Max", "Kai"],
      own: true,
      others: {
        Lena: { fit: true, vote: "yes" },
        Max: { fit: true, vote: "yes" },
        Kai: { fit: true, vote: "yes" },
      },
      myVote: "",
    },
    {
      name: "Stardew Valley",
      app: 413150,
      genre: "Gemütlich",
      price: 13.99,
      by: "Lena",
      owners: ["Lena", "Max"],
      own: false,
      others: {
        Lena: { fit: true, vote: "yes" },
        Max: { fit: true, vote: "yes" },
        Kai: { fit: false, why: "zu teuer" },
      },
      myVote: "",
    },
    {
      name: "Lethal Company",
      app: 1966720,
      genre: "Horror",
      price: 9.75,
      by: "Max",
      owners: ["Lena", "Max", "Kai"],
      own: true,
      others: {
        Lena: { fit: false, why: "kein Horror", vote: "no" },
        Max: { fit: true, vote: "yes" },
        Kai: { fit: true, vote: "yes" },
      },
      myVote: "",
    },
  ]);

  function vote(game) {
    game.myVote = game.myVote === "yes" ? "" : "yes";
  }

  function reject(game) {
    if (!canReject(games.value, game)) return false;
    game.myVote = game.myVote === "no" ? "" : "no";
    return true;
  }

  function toggleOwn(game) {
    game.own = !game.own;
  }

  function resetVotes() {
    games.value.forEach((game) => {
      game.myVote = "";
    });
  }

  return { games, vote, reject, toggleOwn, resetVotes };
});
