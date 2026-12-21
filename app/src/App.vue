<script setup>
import { computed, ref } from "vue";
import AbstimmenScreen from "./components/AbstimmenScreen.vue";
import AppToast from "./components/AppToast.vue";
import ErgebnisScreen from "./components/ErgebnisScreen.vue";
import FragenScreen from "./components/FragenScreen.vue";
import LobbyScreen from "./components/LobbyScreen.vue";
import StartScreen from "./components/StartScreen.vue";
import { useRoomStore } from "./stores/room.js";
import { initial } from "./utils.js";

const screen = ref("start");
const room = useRoomStore();
const steps = [
  { id: "lobby", n: 1, label: "Lobby" },
  { id: "fragen", n: 2, label: "Fragen" },
  { id: "abstimmen", n: 3, label: "Abstimmen" },
  { id: "ergebnis", n: 4, label: "Ergebnis" },
];
const currentStep = computed(() =>
  screen.value === "start" ? 0 : steps.find((step) => step.id === screen.value)?.n ?? 0,
);
</script>

<template>
  <nav class="nav">
    <a class="brand" href="#start" @click.prevent="screen = 'start'">
      <span class="mark"><i class="ti ti-device-gamepad-2"></i></span>SquadPick
    </a>
    <div class="steps" :class="currentStep ? 'visible' : 'invisible'">
      <template v-for="s in steps" :key="s.id">
        <span :class="{ done: s.n < currentStep, now: s.n === currentStep }">
          <b>{{ s.n }}</b>{{ s.label }}
        </span>
        <span v-if="s.n < steps.length" class="sep"></span>
      </template>
    </div>
    <div class="navright" v-if="currentStep">
      <span class="roompill"><i class="ti ti-door"></i>{{ room.round }}</span>
      <span class="avatar sm me">{{ initial(room.me) }}</span>
    </div>
    <div class="navright" v-else>
      <i class="ti ti-lock-open"></i>Kein Account nötig
    </div>
  </nav>

  <StartScreen v-if="screen === 'start'" @create="screen = 'lobby'" />
  <LobbyScreen
    v-else-if="screen === 'lobby'"
    @next="screen = 'fragen'"
    @close="screen = 'start'"
  />
  <FragenScreen
    v-else-if="screen === 'fragen'"
    @back="screen = 'lobby'"
    @next="screen = 'abstimmen'"
  />
  <AbstimmenScreen
    v-else-if="screen === 'abstimmen'"
    @next="screen = 'ergebnis'"
    @back="screen = 'fragen'"
    @close="screen = 'lobby'"
  />
  <ErgebnisScreen
    v-else-if="screen === 'ergebnis'"
    @revote="screen = 'abstimmen'"
    @restart="screen = 'start'"
  />
  <AppToast />
</template>
