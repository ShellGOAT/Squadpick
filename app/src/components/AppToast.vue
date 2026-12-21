<script setup>
import { useToastStore } from "../stores/toast.js";

const toast = useToastStore();
</script>

<template>
  <div class="toast" :class="{ show: toast.visible, warn: toast.icon !== 'ti-check' }">
    <i :class="['ti', toast.icon]"></i>
    <span>{{ toast.text }}</span>
  </div>
</template>
