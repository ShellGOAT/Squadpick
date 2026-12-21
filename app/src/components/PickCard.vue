<script setup>
import { ref } from "vue";
import { cover, euro } from "../data.js";

const props = defineProps({
  game: { type: Object, required: true },
  fits: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  whyNot: { type: Array, default: () => [] },
  owners: { type: Array, default: () => [] },
  overBudget: { type: Boolean, default: false },
});
const emit = defineEmits(["vote", "reject", "toggle-own"]);

const coverFailed = ref(false);
</script>

<template>
  <article
    class="pick"
    :class="{ chosen: game.myVote === 'yes', rejected: game.myVote === 'no' }"
  >
    <div class="img">
      <i class="ti ti-device-gamepad-2"></i>
      <img
        v-if="!coverFailed"
        :src="cover(game.app)"
        :alt="`Cover von ${game.name}`"
        loading="lazy"
        @error="coverFailed = true"
      />
      <span class="genretag">{{ game.genre }} · Koop</span>
    </div>
    <div class="body">
      <h3>{{ game.name }}</h3>
      <div class="match">
        <div class="row1">
          <div class="dots">
            <span v-for="i in total" :key="i" :class="{ on: i <= fits }"></span>
          </div>
          passt für {{ fits }} von {{ total }}
        </div>
        <span class="why">
          {{ whyNot.length ? `Nicht für: ${whyNot.join(", ")}` : "Passt zu allen Antworten" }}
        </span>
      </div>
      <ul class="facts">
        <li class="owners">
          <i class="ti ti-users"></i>
          <span>Haben es schon: {{ owners.length ? owners.join(", ") : "noch keiner" }}</span>
          <button
            class="metoo"
            :class="{ on: game.own }"
            :aria-pressed="game.own"
            @click="emit('toggle-own', game)"
          >
            <i class="ti" :class="game.own ? 'ti-check' : 'ti-plus'"></i>Ich auch
          </button>
        </li>
        <li>
          <i class="ti ti-coin-euro"></i>
          <span :class="{ over: overBudget }">
            {{
              game.own
                ? "Hast du schon, kostet dich nichts"
                : `Kostet dich ${euro(game.price)}${overBudget ? ", über deinem Budget" : ""}`
            }}
          </span>
        </li>
      </ul>
      <span class="by">{{ game.by === "me" ? "Dein Vorschlag" : `Vorschlag von ${game.by}` }}</span>
      <div class="acts">
        <button class="btn yes" :class="{ on: game.myVote === 'yes' }" @click="emit('vote', game)">
          <i class="ti ti-thumb-up"></i>Dafür
        </button>
        <button class="btn no" :class="{ on: game.myVote === 'no' }" @click="emit('reject', game)">
          <i class="ti ti-x"></i>Ablehnen
        </button>
      </div>
    </div>
  </article>
</template>
