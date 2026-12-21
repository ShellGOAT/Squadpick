<script setup>
import { computed, onMounted } from "vue";
import { avatarClass, initial } from "../utils.js";
import { budgetLimit, fitsMe } from "../logic/voting.js";
import { useRoomStore } from "../stores/room.js";
import { useToastStore } from "../stores/toast.js";
import { useVoteStore } from "../stores/vote.js";
import PickCard from "./PickCard.vue";

const emit = defineEmits(["next", "back", "close"]);
const room = useRoomStore();
const toast = useToastStore();
const vote = useVoteStore();

const total = computed(() => room.activeFriends.length + 1);
const cards = computed(() =>
  vote.games.map((game) => {
    // Ausgetretene Freunde zählen bei Passung und Begründung nicht mehr mit.
    const friends = room.activeFriends;
    const mine = fitsMe(game, room.answers);
    const whyNot = friends
      .filter((name) => !game.others[name].fit)
      .map((name) => `${name} (${game.others[name].why})`);

    if (!mine.fit) whyNot.push(`dich (${mine.why})`);

    const owners = game.owners.filter((name) => !room.left.includes(name));
    if (game.own) owners.push("du");

    return {
      game,
      fits: friends.filter((name) => game.others[name].fit).length + (mine.fit ? 1 : 0),
      total: total.value,
      whyNot,
      owners,
      overBudget: !game.own && game.price > budgetLimit(room.answers.priceIndex),
    };
  }),
);
const yesCount = computed(() => vote.games.filter((game) => game.myVote === "yes").length);
const noCount = computed(() => vote.games.filter((game) => game.myVote === "no").length);
const voteCount = computed(() => {
  const parts = [];
  if (yesCount.value) parts.push(`${yesCount.value} dafür`);
  if (noCount.value) parts.push("1 abgelehnt");
  return parts.length ? parts.join(", ") : "Noch nichts gewählt";
});
const voteStatus = computed(
  () => `${total.value - 1} von ${total.value} haben abgestimmt, nur du fehlst`,
);

function rejectGame(game) {
  if (!vote.reject(game)) {
    toast.show("Du darfst nur ein Spiel ablehnen.", "ti-info-circle");
  }
}

function sendVote() {
  if (!yesCount.value) {
    toast.show("Stimme für mindestens ein Spiel.", "ti-info-circle");
    return;
  }

  emit("next");
  toast.show(`Stimme abgegeben! Jetzt haben alle ${total.value} abgestimmt.`);
}

onMounted(() => {
  if (!room.left.length) room.leave("Kai");
});
</script>

<template>
  <section class="screen" id="abstimmen">
    <div class="wrap">
      <div class="pagehead mb-5">
        <div>
          <h1>Eure Top-Picks</h1>
          <p class="lead">
            Aus euren Antworten und Vorschlägen. Tippe Dafür bei allem, was du spielen würdest. Ein
            Spiel darfst du ablehnen, ohne Grund, dann fliegt es raus.
          </p>
        </div>
        <div class="flex items-center gap-3">
          <div class="stack">
            <span
              v-for="friend in room.activeFriends"
              :key="friend"
              class="avatar sm"
              :class="avatarClass(friend)"
            >
              {{ initial(friend) }}
            </span>
            <span class="avatar sm wait">{{ initial(room.me) }}</span>
          </div>
          <span class="small font-semibold">{{ voteStatus }}</span>
        </div>
      </div>

      <div class="notice" id="leftNotice" v-if="room.left.length">
        <i class="ti ti-door-exit"></i>
        <span>
          {{ room.left.join(", ") }} hat den Raum verlassen. Seine Antworten und Stimmen zählen
          nicht mehr, die Top-Picks sind für {{ total }} Leute neu berechnet.
        </span>
      </div>

      <div class="summary">
        <span class="tag"><i class="ti ti-users-group"></i>Mehrheit will zusammen spielen</span>
        <span class="tag"><i class="ti ti-axe"></i>Am beliebtesten: Survival</span>
        <span class="tag"><i class="ti ti-brand-steam"></i>Alle Spiele auf Steam</span>
      </div>

      <div class="picks">
        <PickCard
          v-for="card in cards"
          :key="card.game.name"
          :game="card.game"
          :fits="card.fits"
          :total="card.total"
          :why-not="card.whyNot"
          :owners="card.owners"
          :over-budget="card.overBudget"
          @vote="vote.vote"
          @reject="rejectGame"
          @toggle-own="vote.toggleOwn"
        />
      </div>

      <div class="votebar">
        <button class="btn" @click="emit('back')">
          <i class="ti ti-arrow-left"></i>Zurück
        </button>
        <button class="btn ghost" @click="emit('close')">Abbrechen</button>
        <span class="count push">{{ voteCount }}</span>
        <button class="btn primary" @click="sendVote">
          Stimme abschicken<i class="ti ti-send"></i>
        </button>
      </div>
    </div>
  </section>
</template>
