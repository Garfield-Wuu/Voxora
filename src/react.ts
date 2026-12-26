'use client'
import {
  createElement,
  forwardRef,
  type HTMLAttributes,
  type CSSProperties,
} from 'react'
import './index.js'
import type { VoxoraCaption as Element, CaptionOptions } from './index.js'

export type VoxoraCaptionProps = CaptionOptions &
  Omit<HTMLAttributes<Element>, keyof CaptionOptions | 'children' | 'style'> & {
    style?: CSSProperties & Partial<Record<`--voxora-${string}`, string>>
  }

/** The ref is the custom element, including pushAudio() and reset(). */
export const VoxoraCaption = forwardRef<Element, VoxoraCaptionProps>(
  function VoxoraCaption({ paused, className, ...props }, ref) {
    return createElement('voxora-caption', {
      ...props,
      class: className,
      paused: paused || undefined,
      ref,
    })
  },
)
