<script setup>
defineProps({
  number: { type: Number, required: true },
  topic: { type: String, required: true },
  total: { type: Number, default: 4 },
});
</script>

<template>
  <div class="card qcard">
    <div class="qtop"><span>Frage {{ number }} von {{ total }}</span><span>{{ topic }}</span></div>
    <h2 class="qtitle"><slot name="title" /></h2>
    <p class="lead"><slot name="lead" /></p>
    <slot />
  </div>
</template>
