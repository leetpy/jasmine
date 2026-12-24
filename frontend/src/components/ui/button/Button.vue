<script setup lang="ts">
import { Primitive, type PrimitiveProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

interface Props extends PrimitiveProps {
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), { as: 'button' })
</script>

<template>
  <Primitive
    data-slot="button"
    :as="as"
    :as-child="asChild"
    :class="twMerge(clsx('inline-flex items-center justify-center cursor-pointer', props.class))"
  >
    <slot />
  </Primitive>
</template>
