<script setup>
import { nextTick, onMounted, ref } from "vue";
import { useStorage } from "@vueuse/core";
import { useForm } from "vee-validate";
import { z } from "zod";
import { useRoomStore } from "../stores/room.js";
import { useVoteStore } from "../stores/vote.js";

const emit = defineEmits(["create"]);
const room = useRoomStore();
const vote = useVoteStore();

// Der Name bleibt für den nächsten Besuch schon im Feld stehen.
const storedName = useStorage("squadpick-name", "");
const nameInput = ref(null);

const formSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Bitte gib deinen Namen ein.")
    .max(20, "Der Name darf höchstens 20 Zeichen lang sein."),
  round: z
    .string()
    .trim()
    .max(30, "Der Name der Runde darf höchstens 30 Zeichen lang sein."),
});
// Eigener kleiner Adapter: @vee-validate/zod unterstützt nur Zod 3,
// Zod 3 hat aber eine Sicherheitslücke (npm audit). Deshalb Zod 4 + diese Brücke.
const validationSchema = {
  __type: "VVTypedSchema",
  async parse(values) {
    const result = await formSchema.safeParseAsync(values);
    if (result.success) {
      return { value: result.data, errors: [] };
    }

    return {
      errors: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        errors: [issue.message],
      })),
    };
  },
};

const { defineField, errors, handleSubmit } = useForm({
  validationSchema,
  initialValues: { name: storedName.value, round: "Freitagabend" },
});
const [name, nameAttrs] = defineField("name");
const [round, roundAttrs] = defineField("round");

const submitRoom = handleSubmit(
  (values) => {
    storedName.value = values.name;
    room.createRoom(values.name, values.round || "Freitagabend");
    vote.resetVotes();
    emit("create");
  },
  ({ errors: submitErrors }) => {
    if (submitErrors.name) {
      nextTick(() => nameInput.value?.focus());
    }
  },
);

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
        <form class="card formcard" @submit.prevent="submitRoom">
          <h2>Neuen Raum erstellen</h2>
          <p class="small">Dauert keine Minute.</p>
          <div class="field" :class="{ error: errors.name }">
            <label for="name">Dein Name</label>
            <div class="input">
              <i class="ti ti-user"></i>
              <input
                id="name"
                ref="nameInput"
                v-model="name"
                v-bind="nameAttrs"
                placeholder="z. B. Jonas"
                autocomplete="off"
              />
            </div>
            <div class="errmsg" v-if="errors.name">
              <i class="ti ti-alert-circle"></i>{{ errors.name }}
            </div>
          </div>
          <div class="field" :class="{ error: errors.round }">
            <label for="round">Name der Runde</label>
            <div class="input">
              <i class="ti ti-calendar-event"></i>
              <input
                id="round"
                v-model="round"
                v-bind="roundAttrs"
                autocomplete="off"
              />
            </div>
            <div class="errmsg" v-if="errors.round">
              <i class="ti ti-alert-circle"></i>{{ errors.round }}
            </div>
          </div>
          <button class="btn primary block" type="submit">
            Raum erstellen<i class="ti ti-arrow-right"></i>
          </button>
          <p class="small mt-4 mb-0 text-center text-sm text-muted">Kein Account nötig.</p>
        </form>
      </div>
    </div>
    <footer class="site-foot">
      <span>SquadPick · High-Fidelity-Prototyp (überarbeitet)</span>
      <span>Impressum · Datenschutz</span>
    </footer>
  </section>
</template>
