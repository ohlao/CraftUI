<script setup lang="ts">
withDefaults(
  defineProps<{
    visualSide?: "left" | "right";
    pattern?: "split" | "centered" | "minimal" | "glass-stage";
    variant?: "split" | "centered" | "minimal" | "glass-stage";
    label?: string;
  }>(),
  {
    visualSide: "left",
    pattern: "split",
    label: "双栏入口",
  },
);
</script>
<template>
  <section
    class="ui-auth-layout"
    :data-side="visualSide"
    :data-pattern="variant || pattern"
    :data-variant="(variant || pattern) !== 'split' ? (variant || pattern) : undefined"
    :aria-label="label"
  >
    <div class="ui-auth-layout-grid">
      <div v-if="$slots.visual" class="ui-auth-visual"><slot name="visual" /></div>
      <div class="ui-auth-form">
        <slot />
        <footer v-if="$slots.footer"><slot name="footer" /></footer>
      </div>
    </div>
  </section>
</template>
