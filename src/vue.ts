import { defineComponent, h, shallowRef, type PropType } from 'vue'
import './index.js'
import type { VoxoraCaption as Element, Theme } from './index.js'

export const VoxoraCaption = defineComponent({
  name: 'VoxoraCaption',
  inheritAttrs: false,
  props: {
    transcript: String,
    placeholder: String,
    theme: String as PropType<Theme>,
    variant: String as PropType<'dots' | 'ascii'>,
    density: Number,
    flight: Number,
    glow: Number,
    amplitude: Number,
    spread: Number,
    sensitivity: Number,
    speed: Number,
    paused: Boolean,
  },
  setup(props, { attrs, expose }) {
    const element = shallowRef<Element>()
    const api = {
      pushAudio(samples: Float32Array) {
        element.value?.pushAudio(samples)
      },
      reset() {
        element.value?.reset()
      },
    }
    expose(api)
    return () =>
      h('voxora-caption', {
        ...attrs,
        ...Object.fromEntries(
          Object.entries(props).filter(([, v]) => v !== undefined),
        ),
        paused: props.paused || undefined,
        ref: element,
      })
  },
})
export type VoxoraHandle = Pick<Element, 'pushAudio' | 'reset'>
