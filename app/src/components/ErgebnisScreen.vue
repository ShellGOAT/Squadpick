<script setup>
import { computed, reactive } from "vue";
import { cover } from "../data.js";
import { ranking } from "../logic/voting.js";
import { useRoomStore } from "../stores/room.js";
import { useToastStore } from "../stores/toast.js";
import { useVoteStore } from "../stores/vote.js";

const emit = defineEmits(["revote", "restart"]);
const room = useRoomStore();
const toast = useToastStore();
const vote = useVoteStore();

const results = computed(() => ranking(vote.games, room.left));
const winner = computed(() => results.value[0]);
const brokenCovers = reactive(new Set());
const total = computed(() => room.activeFriends.length + 1);

function startAgain() {
  vote.resetVotes();
  emit("revote");
  toast.show("Neue Abstimmung gestartet. Stimm nochmal ab.");
}
</script>

<template>
  <section class="screen" id="ergebnis">
    <div class="wrap">
      <div class="winner">
        <div class="img">
          <i class="ti ti-device-gamepad-2"></i>
          <img
            v-if="!brokenCovers.has(winner.game.name)"
            :src="cover(winner.game.app)"
            :alt="`Cover von ${winner.game.name}`"
            loading="lazy"
            @error="brokenCovers.add(winner.game.name)"
          />
        </div>
        <div class="body">
          <span class="eyebrow self-start"><i class="ti ti-trophy"></i>Heute zocken wir</span>
          <h1>{{ winner.game.name }}</h1>
          <div class="tags">
            <span class="tag">
              <i class="ti ti-thumb-up"></i>{{ winner.yes.length }} von {{ total }} dafür
            </span>
            <span class="tag">
              <i class="ti ti-shield-check"></i>Keiner hat es abgelehnt
            </span>
            <span class="tag">
              <i class="ti ti-users-group"></i>{{ winner.game.genre }} · Koop
            </span>
          </div>
          <div class="resacts">
            <a
              class="btn primary"
              :href="`https://store.steampowered.com/app/${winner.game.app}/`"
              target="_blank"
              rel="noopener"
            >
              <i class="ti ti-brand-steam"></i>Auf Steam öffnen
            </a>
            <button class="btn" @click="startAgain">
              <i class="ti ti-refresh"></i>Nochmal abstimmen
            </button>
            <button class="btn ghost" @click="emit('restart')">
              <i class="ti ti-plus"></i>Neuen Raum erstellen
            </button>
          </div>
        </div>
      </div>

      <ul class="ranking">
        <li v-for="(result, index) in results.slice(1)" :key="result.game.name">
          <span class="place">#{{ index + 2 }}</span>
          <span class="thumb">
            <i class="ti ti-device-gamepad-2"></i>
            <img
              v-if="!brokenCovers.has(result.game.name)"
              :src="cover(result.game.app)"
              :alt="`Cover von ${result.game.name}`"
              loading="lazy"
              @error="brokenCovers.add(result.game.name)"
            />
          </span>
          <span class="gname">
            <strong>{{ result.game.name }}</strong>
            <span>
              {{
                result.no.length
                  ? `rausgeflogen, abgelehnt von ${result.no.join(", ")}`
                  : `${result.yes.length} von ${total} dafür`
              }}
            </span>
          </span>
        </li>
      </ul>
    </div>
  </section>
</template>
