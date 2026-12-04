import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import unocss from '@unocss/astro';
import { presetUno, presetAttributify, presetIcons } from 'unocss';

export default defineConfig({
  integrations: [
    vue(),
    unocss({
      presets: [
        presetUno(),
        presetAttributify(),
        presetIcons({
          scale: 1.2,
          warn: true,
        }),
      ],
      theme: {
        colors: {
          bg: {
            DEFAULT: '#F6F1EB',
            soft: '#F1EAE2',
            card: '#F9F5F0',
            darker: '#ECE4DA',
          },
          text: {
            DEFAULT: '#3C342E',
            soft: '#6A5F56',
            muted: '#998D83',
            faint: '#BFB4A8',
          },
          border: {
            DEFAULT: '#E5DACD',
            soft: '#EFE6DB',
          },
          brand: {
            50: '#FFF8F3',
            100: '#FEF0E8',
            200: '#FDE3D5',
            300: '#FBD9C8',
            400: '#F9A179',
            500: '#F5743C',
            600: '#E85A28',
            700: '#C4491F',
            800: '#9E3A17',
            900: '#7A2C10',
          },
          accent: {
            50: '#F7FAFE',
            100: '#EEF4FB',
            200: '#E2ECF7',
            300: '#C9DDF0',
            400: '#A9C8E8',
            500: '#7FA9D8',
            600: '#5E8FBF',
            700: '#4A739B',
            800: '#3A5A79',
            900: '#2B4359',
          },
          gold: {
            400: '#F8C9A8',
            500: '#F5A57B',
            600: '#E08A5C',
          },
          cyanx: {
            400: '#A9C8E8',
            500: '#7FA9D8',
            600: '#5E8FBF',
          },
        },
        fontFamily: {
          sans: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif',
          mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        },
      },
      shortcuts: {
        'btn': 'px-4 py-2 rounded-full font-medium transition-all',
        'btn-primary': 'bg-gradient-to-r from-brand-400 to-brand-500 text-white hover:from-brand-500 hover:to-brand-600 shadow-lg shadow-brand-500/25',
        'btn-ghost': 'bg-bg-card text-text-soft hover:bg-bg-soft',
        'card': 'bg-bg-card rounded-[26px] p-6',
        'card-glow': 'bg-bg-card rounded-[26px] p-6 hover:-translate-y-0.5 transition-all',
        'chip': 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-bg-darker text-text-soft',
      },
    }),
  ],
  site: 'https://yuri-radio-drama.vercel.app',
  build: {
    inlineStylesheets: 'auto',
  },
});
