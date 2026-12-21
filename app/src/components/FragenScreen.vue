<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useTimer } from "../composables/useTimer.js";
import { useRoomStore } from "../stores/room.js";
import { useToastStore } from "../stores/toast.js";
import { cover, findGame, picks, priceText } from "../data.js";
import GameSearch from "./GameSearch.vue";
import PersonCard from "./PersonCard.vue";
import QuestionCard from "./QuestionCard.vue";
import { avatarClass, initial } from "../utils.js";

const emit = defineEmits(["back", "next"]);
const search = ref(null);
const room = useRoomStore();
const toast = useToastStore();

const modes = [
  {
    id: "koop",
    icon: "ti-users-group",
    label: "Zusammen",
    description: "Koop: alle in einem Team gegen das Spiel",
  },
  {
    id: "pvp",
    icon: "ti-swords",
    label: "Gegeneinander",
    description: "PvP: jeder gegen jeden oder Team gegen Team",
  },
  {
    id: "egal",
    icon: "ti-arrows-shuffle",
    label: "Egal",
    description: "Hauptsache, wir spielen zusammen",
  },
];

const genres = [
  { name: "Survival", icon: "ti-axe" },
  { name: "Party", icon: "ti-confetti" },
  { name: "Shooter", icon: "ti-target-arrow" },
  { name: "Gemütlich", icon: "ti-plant" },
  { name: "Strategie", icon: "ti-chess" },
  { name: "Horror", icon: "ti-ghost" },
];

const priceTicks = ["Gratis", "5 €", "10 €", "15 €", "20 €", "Egal"];
const prices = [0, 5, 10, 15, 20, Infinity];
const priceLabel = computed(() => {
  if (room.answers.priceIndex === 0) return "Nur gratis";
  if (room.answers.priceIndex === 5) return "Egal";
  return `bis ${prices[room.answers.priceIndex]} €`;
});
const priceDescription = computed(() => {
  if (room.answers.priceIndex === 0) {
    return "Du willst nichts ausgeben. Spiele, die du schon hast, gehen trotzdem.";
  }
  if (room.answers.priceIndex === 5) return "Der Preis spielt für dich keine Rolle.";
  return `Spiele über ${prices[room.answers.priceIndex]} € fallen für dich raus, außer du hast sie schon.`;
});
const priceBackground = computed(() => {
  const percent = room.answers.priceIndex * 20;
  return `linear-gradient(to right, var(--accent) ${percent}%, var(--surface3) ${percent}%)`;
});
const rosterCount = computed(
  () => room.activeFriends.length + 1,
);
const brokenCovers = reactive(new Set());
const leaveTimer = useTimer();

function chooseGenre(name, value) {
  if (room.answers.genres[name] === value) {
    delete room.answers.genres[name];
  } else {
    room.answers.genres[name] = value;
  }
}

function removePick(pick) {
  const index = picks.indexOf(pick);
  if (index !== -1) {
    picks.splice(index, 1);
    toast.show(`${pick.name} ist raus aus der Auswahl.`);
  }
}

function focusSearch() {
  search.value?.focus();
}

function genreStatus(name) {
  return room.answers.genres[name] || "";
}

function memberStatus(name) {
  return room.left.includes(name) ? "hat verlassen" : "fertig";
}

function leaveRoom() {
  if (room.left.includes("Kai")) return;
  room.leave("Kai");
}

watch(
  () => room.left.length,
  (now, before) => {
    if (now > before) {
      const name = room.left[now - 1];
      toast.show(`${name} hat den Raum verlassen. Seine Antworten zählen nicht mehr.`, "ti-door-exit");
    }
  },
);

onMounted(() => {
  if (!room.left.includes("Kai")) {
    // Der kurze Timer zeigt, wie die Runde auf einen Austritt reagiert.
    leaveTimer.after(6000, leaveRoom);
  }
});
</script>

<template>
  <section class="screen" id="fragen">
    <div class="wrap">
      <div class="split">
        <div>
          <div class="qhead">
            <span class="eyebrow"><i class="ti ti-list-check"></i>4 kurze Fragen</span>
            <h1>Deine Antworten</h1>
            <p class="lead">Alles auf einer Seite. Scroll runter und tippe am Ende auf Fertig.</p>
          </div>
          <div class="qstack">
            <QuestionCard :number="1" topic="Spielmodus">
              <template #title>Wie willst du heute spielen?</template>
              <template #lead>Zusammen gegen das Spiel oder lieber gegeneinander?</template>
              <div class="options">
                <button
                  v-for="mode in modes"
                  :key="mode.id"
                  class="opt"
                  :class="{ on: room.answers.mode === mode.id }"
                  @click="room.answers.mode = mode.id"
                >
                  <span class="tick"><i class="ti ti-check"></i></span>
                  <i class="ic ti" :class="mode.icon"></i>
                  <strong>{{ mode.label }}</strong>
                  <span>{{ mode.description }}</span>
                </button>
              </div>
            </QuestionCard>

            <QuestionCard :number="2" topic="Genre">
              <template #title>Worauf hast du Lust?</template>
              <template #lead>Daumen hoch oder runter. Nichts angetippt heißt: egal.</template>
              <div class="genres">
                <div
                  class="genre"
                  v-for="genre in genres"
                  :key="genre.name"
                  :class="genreStatus(genre.name)"
                >
                  <i class="gic ti" :class="genre.icon"></i>
                  <strong>{{ genre.name }}</strong>
                  <div class="vote">
                    <button
                      :class="{ on: room.answers.genres[genre.name] === 'yes' }"
                      aria-label="Ja"
                      @click="chooseGenre(genre.name, 'yes')"
                    >
                      <i class="ti ti-thumb-up"></i>
                    </button>
                    <button
                      :class="{ on: room.answers.genres[genre.name] === 'no' }"
                      aria-label="Nein"
                      @click="chooseGenre(genre.name, 'no')"
                    >
                      <i class="ti ti-thumb-down"></i>
                    </button>
                  </div>
                </div>
              </div>
            </QuestionCard>

            <QuestionCard :number="3" topic="Budget">
              <template #title>Wie viel würdest du ausgeben?</template>
              <template #lead>Zieh den Regler auf deinen Höchstpreis für ein neues Spiel.</template>
              <div class="budget">
                <p class="price">{{ priceLabel }}</p>
                <p class="price-sub">{{ priceDescription }}</p>
                <input
                  v-model.number="room.answers.priceIndex"
                  type="range"
                  min="0"
                  max="5"
                  step="1"
                  aria-label="Höchstpreis"
                  :style="{ background: priceBackground }"
                />
                <div class="ticks">
                  <span
                    v-for="(tick, index) in priceTicks"
                    :key="tick"
                    :class="{ on: room.answers.priceIndex === index }"
                    @click="room.answers.priceIndex = index"
                  >
                    {{ tick }}
                  </span>
                </div>
              </div>
            </QuestionCard>

            <QuestionCard :number="4" topic="Vorschläge">
              <template #title>Hast du eigene Vorschläge?</template>
              <template #lead>
                Alle Vorschläge kommen gleichwertig in die Auswahl. Das ist freiwillig.
              </template>
              <GameSearch ref="search" />
              <ul class="games">
                <li class="empty" v-if="!picks.some((pick) => pick.by === 'me')">
                  <i class="ti ti-bulb"></i>Du hast noch nichts vorgeschlagen. Das ist freiwillig.
                  <button class="btn ghost" @click="focusSearch">
                    <i class="ti ti-search"></i>Jetzt suchen
                  </button>
                </li>
                <li v-for="pick in picks" :key="pick.name">
                  <span class="thumb">
                    <i class="ti ti-device-gamepad-2"></i>
                    <img
                      v-if="!brokenCovers.has(pick.name)"
                      :src="cover(findGame(pick.name).app)"
                      :alt="`Cover von ${pick.name}`"
                      loading="lazy"
                      @error="brokenCovers.add(pick.name)"
                    />
                  </span>
                  <span class="gname">
                    <strong>{{ pick.name }}</strong>
                    <span>
                      {{ pick.by === "me" ? "dein Vorschlag" : `vorgeschlagen von ${pick.by}` }} ·
                      {{ priceText(findGame(pick.name).price) }}
                    </span>
                  </span>
                  <button
                    v-if="pick.by === 'me'"
                    class="remove"
                    :aria-label="`${pick.name} entfernen`"
                    @click="removePick(pick)"
                  >
                    <i class="ti ti-x"></i>
                  </button>
                </li>
              </ul>
            </QuestionCard>
          </div>
          <div class="qfoot">
            <button class="btn" @click="emit('back')">
              <i class="ti ti-arrow-left"></i>Zurück
            </button>
            <button class="btn ghost" @click="emit('back')">Abbrechen</button>
            <button class="btn primary push" @click="emit('next')">
              Fertig<i class="ti ti-check"></i>
            </button>
          </div>
        </div>
        <aside class="card flat side roster-card sticky">
          <h2>{{ room.round }}</h2>
          <p class="small m-0">Raum x7k2 · {{ rosterCount }} Leute</p>
          <ul class="roster">
            <li>
              <span class="avatar sm me">{{ initial(room.me) }}</span>
              <span class="n">{{ room.me }} (du)</span>
              <span class="status wait"><span class="dot"></span>antwortet</span>
            </li>
            <li v-for="friend in room.friends" :key="friend" :class="{ left: room.left.includes(friend) }">
              <span
                class="avatar sm"
                :class="room.left.includes(friend) ? 'left' : avatarClass(friend)"
              >
                {{ initial(friend) }}
              </span>
              <span class="n">{{ friend }}</span>
              <span class="status" :class="{ left: room.left.includes(friend) }">
                <span class="dot"></span>{{ memberStatus(friend) }}
              </span>
            </li>
          </ul>
          <p class="small mt-5 mb-0">
            <template v-if="room.left.length">
              {{ room.left.join(", ") }} ist raus, seine Antworten zählen nicht mehr.
            </template>
            Die anderen warten auf dich. Danach geht es zusammen zum Abstimmen.
          </p>
        </aside>
      </div>
    </div>
  </section>
</template>
