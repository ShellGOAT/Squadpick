<script setup>
import { onMounted, ref } from "vue";
import { useStorage } from "@vueuse/core";
import { useRoomStore } from "../stores/room.js";

const emit = defineEmits(["create"]);
const room = useRoomStore();

const name = useStorage("squadpick-name", "");
const roundName = ref("Freitagabend");
const nameError = ref(false);
const nameInput = ref(null);

function createRoom() {
  const trimmedName = name.value.trim();

  if (!trimmedName) {
    nameError.value = true;
    nameInput.value?.focus();
    return;
  }

  room.createRoom(trimmedName, roundName.value.trim() || "Freitagabend");
  emit("create");
}

onMounted(() => nameInput.value?.focus());
</script>

<template>
  <section class="screen">
    <div class="wrap">
      <div class="hero">
        <div>
          <span class="eyebrow"><i class="ti ti-users"></i>Für Gruppen von 4 bis 6 Leuten</span>
          <h1>Was zocken<br />wir <span class="hl">heute?</span></h1>
          <p class="lead">
            Erstelle einen Raum und teile den Link. Alle beantworten vier kurze Fragen, SquadPick
            schlägt Steam-Spiele vor, die für alle passen.
          </p>
          <div class="how">
            <div>
              <span class="ic"><i class="ti ti-link"></i></span>
              <strong>Link teilen</strong>
              <span>Alle kommen über denselben Link dazu, ohne Account.</span>
            </div>
            <div>
              <span class="ic"><i class="ti ti-list-check"></i></span>
              <strong>4 Fragen</strong>
              <span>Spielmodus, Genre, Budget und eigene Vorschläge.</span>
            </div>
            <div>
              <span class="ic"><i class="ti ti-trophy"></i></span>
              <strong>Gemeinsam abstimmen</strong>
              <span>Jeder darf ein Spiel ablehnen, ohne Grund.</span>
            </div>
          </div>
        </div>
        <div class="card formcard">
          <h2>Neuen Raum erstellen</h2>
          <p class="small">Dauert keine Minute.</p>
          <div class="field" :class="{ error: nameError }">
            <label for="name">Dein Name</label>
            <div class="input">
              <i class="ti ti-user"></i>
              <input
                id="name"
                ref="nameInput"
                v-model="name"
                placeholder="z. B. Jonas"
                autocomplete="off"
                maxlength="20"
                @input="nameError = false"
                @keyup.enter="createRoom"
              />
            </div>
            <div class="errmsg" v-if="nameError">
              <i class="ti ti-alert-circle"></i>Bitte gib deinen Namen ein.
            </div>
          </div>
          <div class="field">
            <label for="round">Name der Runde</label>
            <div class="input">
              <i class="ti ti-calendar-event"></i>
              <input
                id="round"
                v-model="roundName"
                autocomplete="off"
                maxlength="30"
              />
            </div>
          </div>
          <button class="btn primary block" @click="createRoom">
            Raum erstellen<i class="ti ti-arrow-right"></i>
          </button>
          <p class="small" style="margin: 16px 0 0; text-align: center">Kein Account nötig.</p>
        </div>
      </div>
    </div>
    <footer class="site-foot">
      <span>SquadPick · High-Fidelity-Prototyp (überarbeitet)</span>
      <span>Impressum · Datenschutz</span>
    </footer>
  </section>
</template>
