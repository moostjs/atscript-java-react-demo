import { allShortcuts, asPresetVunor, defineShortcuts, mergeVunorShortcuts } from '@atscript/ui-styles'
import { defineConfig, presetIcons } from 'unocss'
import { vunorShortcuts } from 'vunor/theme'

// The look of the Atscript components comes with @atscript/ui-styles. Here are only the names this page adds.
const page = defineShortcuts({
  'nav-link': 'c8-flat flex items-center gap-$s px-$s py-$xs rounded-base no-underline select-none',
  'nav-link-active': 'scope-primary c8-flat-selected font-500',
  'page-narrow': 'w-full max-w-[640px] mx-auto flex flex-col gap-$m px-$l py-$l',
  'page-title': 'text-[1.54em] font-700 tracking-[-0.02em] m-0',
  card: 'layer-0 border-1 rounded-r2 p-$l',
  hint: 'text-callout text-current/70 m-0',
})

const icons = {
  ...presetIcons({ collections: { ph: () => import('@iconify-json/ph/icons.json').then(all => all.default as any) } }),
  name: 'icons-ph',
}

export default defineConfig({
  content: { filesystem: [`${import.meta.dirname}/src/**/*.{ts,tsx}`] },
  presets: [...asPresetVunor(), icons as any],
  shortcuts: [vunorShortcuts(mergeVunorShortcuts([allShortcuts, page]))],
}) as any
