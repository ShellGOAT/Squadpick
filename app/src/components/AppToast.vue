<script setup>
import { toast } from "../store.js";
</script>

<template>
  <div class="toast" :class="{ show: toast.show, warn: toast.icon !== 'ti-check' }">
    <i :class="['ti', toast.icon]"></i>
    <span>{{ toast.text }}</span>
  </div>
</template>
