<script setup>
import { avatarClass, initial } from "../utils.js";

defineProps({
  name: { type: String, default: "" },
  status: { type: String, default: "" },
  host: { type: Boolean, default: false },
  empty: { type: Boolean, default: false },
});
</script>

<template>
  <div class="person" :class="{ empty, join: !empty && !host }">
    <template v-if="empty">
      <span class="avatar lg"><i class="ti ti-user"></i></span>
      Platz frei
    </template>
    <template v-else>
      <span class="avatar lg" :class="host ? 'me' : avatarClass(name)">{{ initial(name) }}</span>
      <strong>{{ name }}</strong>
      <span class="status"><span class="dot"></span>{{ status }}</span>
    </template>
  </div>
</template>
