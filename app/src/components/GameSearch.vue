<script setup>
import { computed, reactive, ref } from "vue";
import { catalog, cover, findGame, picks, priceText } from "../data.js";
import { useTimer } from "../composables/useTimer.js";
import { useToastStore } from "../stores/toast.js";

const toast = useToastStore();

const query = ref("");
const active = ref(-1);
const error = ref("");
const open = ref(false);
const input = ref(null);
const brokenCovers = reactive(new Set());
const blurTimer = useTimer();

const hits = computed(() => {
  const search = query.value.trim().toLowerCase();
  return search.length < 2
    ? []
    : catalog.filter((game) => game.name.toLowerCase().includes(search)).slice(0, 5);
});

function closeSuggest() {
  open.value = false;
  active.value = -1;
}

function handleInput() {
  open.value = true;
  active.value = -1;
  error.value = "";
}

function handleKeydown(event) {
  if (event.key === "ArrowDown" && hits.value.length) {
    event.preventDefault();
    active.value = (active.value + 1) % hits.value.length;
    open.value = true;
  } else if (event.key === "ArrowUp" && hits.value.length) {
    event.preventDefault();
    active.value = (active.value - 1 + hits.value.length) % hits.value.length;
    open.value = true;
  } else if (event.key === "Enter") {
    event.preventDefault();
    addGame();
  } else if (event.key === "Escape") {
    closeSuggest();
  }
}

function showError(message) {
  error.value = message;
  input.value?.focus();
}

function addGame(game) {
  let selectedGame = game;

  if (!selectedGame) {
    const typed = query.value.trim();
    if (!typed) {
      showError("Gib den Namen eines Steam-Spiels ein.");
      return;
    }

    selectedGame =
      active.value > -1 ? hits.value[active.value] : findGame(typed) || hits.value[0];
    if (!selectedGame) {
      showError("Kein Steam-Spiel mit diesem Namen gefunden. Prüf die Schreibweise.");
      closeSuggest();
      return;
    }
  }

  if (picks.some((pick) => pick.name === selectedGame.name)) {
    showError(`${selectedGame.name} ist schon in der Auswahl.`);
    closeSuggest();
    return;
  }

  picks.push({ name: selectedGame.name, by: "me" });
  query.value = "";
  closeSuggest();
  toast.show(`${selectedGame.name} ist jetzt in der Auswahl.`);
}

function focus() {
  input.value?.focus();
}

function handleBlur() {
  // Die kurze Pause lässt einen Klick auf einen Treffer erst fertig werden.
  blurTimer.after(100, closeSuggest);
}

function handleFocus() {
  blurTimer.clear();
}

defineExpose({ focus });
</script>

<template>
  <div class="field" :class="{ error }">
    <label for="gameInput">Spiel auf Steam suchen</label>
    <div class="addrow">
      <div class="input">
        <i class="ti ti-search text-muted"></i>
        <input
          id="gameInput"
          ref="input"
          v-model="query"
          placeholder="z. B. Phasmophobia"
          autocomplete="off"
          maxlength="40"
          role="combobox"
          :aria-expanded="open && hits.length > 0"
          aria-controls="gameSuggest"
          aria-autocomplete="list"
          @input="handleInput"
          @keydown="handleKeydown"
          @blur="handleBlur"
          @focus="handleFocus"
        />
      </div>
      <button class="btn" type="button" @click="addGame()">
        <i class="ti ti-plus"></i>Hinzufügen
      </button>
      <ul
        v-if="open && hits.length"
        id="gameSuggest"
        class="suggest"
        :class="{ open }"
        role="listbox"
        aria-label="Treffer auf Steam"
      >
        <li v-for="(hit, index) in hits" :key="hit.name" role="option">
          <!-- Sonst schließt blur die Liste, bevor der Klick ankommt. -->
          <button
            type="button"
            :class="{ act: active === index }"
            @mousedown.prevent="addGame(hit)"
          >
            <span class="thumb">
              <i class="ti ti-device-gamepad-2"></i>
              <img
                v-if="!brokenCovers.has(hit.name)"
                :src="cover(hit.app)"
                :alt="`Cover von ${hit.name}`"
                loading="lazy"
                @error="brokenCovers.add(hit.name)"
              />
            </span>
            <strong>{{ hit.name }}</strong>
            <span class="sp">{{ priceText(hit.price) }}</span>
          </button>
        </li>
      </ul>
    </div>
    <div class="errmsg" v-if="error">
      <i class="ti ti-alert-circle"></i>{{ error }}
    </div>
  </div>
</template>
