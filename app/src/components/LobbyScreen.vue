<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { avatarClass, initial, MAX, MIN, room, showToast } from "../store.js";

const emit = defineEmits(["next", "close"]);

const copied = ref(false);
const joinedFriends = computed(() => room.friends.slice(0, room.joined));
const count = computed(() => room.joined + 1);
const ready = computed(() => count.value >= MIN);
const freeSlots = computed(() => MAX - count.value);

let joinInterval;
let copiedTimer;

async function copyLink() {
  try {
    await navigator.clipboard.writeText("https://squadpick.app/x7k2");
    copied.value = true;
    showToast("Link kopiert! Schick ihn deinen Freunden.");
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    showToast("Link konnte nicht kopiert werden.", "ti-alert-circle");
  }
}

function startQuestions() {
  if (!ready.value) {
    showToast("Ab 4 Leuten könnt ihr starten. Teile zuerst den Link.", "ti-info-circle");
    return;
  }

  emit("next");
}

onMounted(() => {
  joinInterval = setInterval(() => {
    if (room.joined < room.friends.length) {
      room.joined++;
    }

    if (room.joined >= room.friends.length) {
      clearInterval(joinInterval);
      joinInterval = undefined;
    }
  }, 1500);
});

onUnmounted(() => {
  clearInterval(joinInterval);
  clearTimeout(copiedTimer);
});
</script>

<template>
  <section class="screen">
    <div class="wrap">
      <div class="pagehead">
        <div>
          <span class="eyebrow"><i class="ti ti-door"></i>Raum x7k2</span>
          <h1 style="margin-top: 16px">{{ room.round }}</h1>
          <p class="lead" v-if="ready">
            Alle da? Dann starte die Fragen. Bis zu {{ MAX }} Leute können mitmachen.
          </p>
          <p class="lead" v-else>
            Teile den Link mit deinen Freunden. Ab {{ MIN }} Leuten könnt ihr starten.
          </p>
        </div>
      </div>
      <div class="split">
        <div>
          <div class="card">
            <h2>Freunde einladen</h2>
            <p class="small" style="margin: 0">
              Schick den Link in euren Discord oder per Nachricht. Wer ihn öffnet, ist sofort im
              Raum.
            </p>
            <div class="share">
              <div class="input">
                <i class="ti ti-link"></i>
                <input value="squadpick.app/x7k2" readonly aria-label="Einladungslink" />
              </div>
              <button class="btn" @click="copyLink">
                <template v-if="copied"><i class="ti ti-check"></i>Kopiert!</template>
                <template v-else><i class="ti ti-copy"></i>Link kopieren</template>
              </button>
            </div>
          </div>
          <div class="card" style="margin-top: 24px">
            <h2>Wer ist dabei? <span class="small" style="font-weight: 500">{{ count }} von {{ MAX }}</span></h2>
            <div class="people">
              <div class="person">
                <span class="avatar lg me">{{ initial(room.me) }}</span>
                <strong>{{ room.me }}</strong>
                <span class="status"><span class="dot"></span>Host</span>
              </div>
              <div class="person join" v-for="friend in joinedFriends" :key="friend">
                <span class="avatar lg" :class="avatarClass(friend)">{{ initial(friend) }}</span>
                <strong>{{ friend }}</strong>
                <span class="status"><span class="dot"></span>bereit</span>
              </div>
              <div class="person empty" v-for="i in freeSlots" :key="'free-' + i">
                <span class="avatar lg"><i class="ti ti-user"></i></span>
                Platz frei
              </div>
            </div>
          </div>
        </div>
        <div class="card flat side">
          <h2>So geht es weiter</h2>
          <ul class="checklist">
            <li><i class="ti ti-circle-check"></i>Alle beantworten 4 kurze Fragen</li>
            <li><i class="ti ti-circle-check"></i>SquadPick zeigt eure Top-Picks</li>
            <li><i class="ti ti-circle-check"></i>Ihr stimmt gemeinsam ab</li>
          </ul>
          <button class="btn primary block" :class="{ waiting: !ready }" @click="startQuestions">
            Fragen starten<i class="ti ti-arrow-right"></i>
          </button>
          <p class="note" v-if="ready">Ihr seid {{ count }}, ihr könnt starten.</p>
          <p class="note" v-else>
            Noch {{ MIN - count }} {{ MIN - count === 1 ? "Person" : "Leute" }} bis zum Start
          </p>
          <button class="btn ghost block" style="margin-top: 8px" @click="emit('close')">
            <i class="ti ti-door-exit"></i>Raum schließen
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
