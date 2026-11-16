<script setup lang="ts">
export type StoreIconName =
  | 'search'
  | 'bag'
  | 'menu'
  | 'close'
  | 'sun'
  | 'moon'
  | 'check'
  | 'truck'
  | 'shield'
  | 'whatsapp'
  | 'mail'
  | 'map-pin'
  | 'clock'
  | 'plus'
  | 'minus'
  | 'trash'
  | 'chevron-down'
  | 'chevron-right'
  | 'chevron-left'
  | 'arrow-left'
  | 'arrow-right'
  | 'sliders'
  | 'zoom'
  | 'info'
  | 'alert'
  | 'wifi-off'
  | 'refresh'
  | 'copy'
  | 'heart'
  | 'heart-filled';

withDefaults(
  defineProps<{
    name: StoreIconName;
    size?: number;
    strokeWidth?: number;
  }>(),
  {
    size: 18,
    strokeWidth: 1.65
  }
);
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="square"
    stroke-linejoin="miter"
    aria-hidden="true"
    class="store-svg-icon"
  >
    <template v-if="name === 'search'">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </template>
    <template v-else-if="name === 'bag'">
      <path d="M5 8h14l1 12H4L5 8z" />
      <path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8" />
    </template>
    <template v-else-if="name === 'menu'">
      <path d="M3.5 7h17M3.5 12h17M3.5 17h12" />
    </template>
    <template v-else-if="name === 'close'">
      <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />
    </template>
    <template v-else-if="name === 'sun'">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2.5 12H5M19 12h2.5M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    </template>
    <template v-else-if="name === 'moon'">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z" />
    </template>
    <template v-else-if="name === 'check'">
      <path d="M4.5 12.5l5 5 10-10.5" />
    </template>
    <template v-else-if="name === 'truck'">
      <path d="M2 6h12v10H2zM14 9h4.5L21.5 12.5V16H14V9z" />
      <circle cx="6.5" cy="17.5" r="1.8" />
      <circle cx="17.5" cy="17.5" r="1.8" />
    </template>
    <template v-else-if="name === 'shield'">
      <path d="M12 3l7.5 3v6c0 4.5-3.2 7.8-7.5 9-4.3-1.2-7.5-4.5-7.5-9V6L12 3z" />
      <path d="M8.8 12l2.2 2.2 4.2-4.4" />
    </template>
    <template v-else-if="name === 'whatsapp'">
      <path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z" />
      <path d="M9.3 9.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .4-.1.6l-.4.5c.6 1.1 1.5 2 2.6 2.6l.5-.4c.2-.1.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.5.3-1.5.5-2.7 0-1.6-.7-3.4-2.5-4.1-4.1-.5-1.2-.3-2.2 0-2.7z" />
    </template>
    <template v-else-if="name === 'mail'">
      <rect x="3" y="5.5" width="18" height="13" />
      <path d="M3.5 6.5L12 13l8.5-6.5" />
    </template>
    <template v-else-if="name === 'map-pin'">
      <path d="M12 21s-6.5-5.6-6.5-10.8a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21z" />
      <circle cx="12" cy="10.2" r="2.2" />
    </template>
    <template v-else-if="name === 'clock'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3.2 2" />
    </template>
    <template v-else-if="name === 'plus'">
      <path d="M12 5v14M5 12h14" />
    </template>
    <template v-else-if="name === 'minus'">
      <path d="M5 12h14" />
    </template>
    <template v-else-if="name === 'trash'">
      <path d="M4.5 6.5h15M9 6.5V4.5h6v2M7 6.5l.8 13h8.4l.8-13" />
    </template>
    <template v-else-if="name === 'chevron-down'">
      <path d="M6 9l6 6 6-6" />
    </template>
    <template v-else-if="name === 'chevron-right'">
      <path d="M9 6l6 6-6 6" />
    </template>
    <template v-else-if="name === 'chevron-left'">
      <path d="M15 6l-6 6 6 6" />
    </template>
    <template v-else-if="name === 'arrow-left'">
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </template>
    <template v-else-if="name === 'arrow-right'">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </template>
    <template v-else-if="name === 'sliders'">
      <path d="M4 7h16M4 17h16M9 4.5v5M15 14.5v5" />
    </template>
    <template v-else-if="name === 'zoom'">
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M10.5 8v5M8 10.5h5M15 15l5 5" />
    </template>
    <template v-else-if="name === 'info'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 8h.01" />
    </template>
    <template v-else-if="name === 'alert'">
      <path d="M12 3.5L21 19.5H3L12 3.5z" />
      <path d="M12 9.5v4.5M12 17h.01" />
    </template>
    <template v-else-if="name === 'wifi-off'">
      <path d="M3 3l18 18M8.5 15.5a5 5 0 0 1 7 0M5 12a10 10 0 0 1 6-2.9M16.5 10.2A10 10 0 0 1 19 12" />
      <circle cx="12" cy="18.5" r="0.8" fill="currentColor" />
    </template>
    <template v-else-if="name === 'refresh'">
      <path d="M4 11a8 8 0 0 1 13.7-5.6L20 7.5M20 4v3.5h-3.5M20 13a8 8 0 0 1-13.7 5.6L4 16.5M4 20v-3.5h3.5" />
    </template>
    <template v-else-if="name === 'copy'">
      <rect x="9" y="9" width="11" height="11" />
      <path d="M5 15H4V4h11v1" />
    </template>
    <template v-else-if="name === 'heart'">
      <path d="M12 20.2s-7-4.5-8.8-8.8C1.9 8.2 4 4.8 7.4 4.8c2 0 3.6 1 4.6 2.5 1-1.5 2.6-2.5 4.6-2.5 3.4 0 5.5 3.4 4.2 6.6-1.8 4.3-8.8 8.8-8.8 8.8z" />
    </template>
    <template v-else-if="name === 'heart-filled'">
      <path
        fill="currentColor"
        d="M12 20.2s-7-4.5-8.8-8.8C1.9 8.2 4 4.8 7.4 4.8c2 0 3.6 1 4.6 2.5 1-1.5 2.6-2.5 4.6-2.5 3.4 0 5.5 3.4 4.2 6.6-1.8 4.3-8.8 8.8-8.8 8.8z"
      />
    </template>
  </svg>
</template>
