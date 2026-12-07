// https://nuxt.com/docs/api/configuration/nuxt-config
import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    'nuxt-auth-utils',
    '@nuxthub/core'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  colorMode: {
    preference: 'system',
    fallback: 'light'
  },

  runtimeConfig: {
    auth: {
      setupSecret: ''
    },
    session: {
      maxAge: 60 * 60 * 24
    }
  },

  experimental: {
    typedPages: true
  },

  compatibilityDate: '2026-06-30',

  hub: {
    // Local fallback only; S3 is configured at runtime in server/utils/blob-storage.ts.
    blob: {
      driver: 'fs',
      dir: '.data/blob'
    }
  },

  typescript: {
    nodeTsConfig: {
      include: ['../*.config.ts', '../neon.ts', '../tests/**/*.ts'],
      compilerOptions: {
        types: ['drizzle-kit']
      }
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
