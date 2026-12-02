// https://nuxt.com/docs/api/configuration/nuxt-config
import { defineNuxtConfig } from 'nuxt/config'

if (process.env.AWS_ENDPOINT_URL_S3 && (!process.env.AWS_REGION || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY)) {
  throw new Error('Neon object storage requires AWS_REGION, AWS_ACCESS_KEY_ID, and AWS_SECRET_ACCESS_KEY')
}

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
    blob: process.env.AWS_ENDPOINT_URL_S3
      ? {
          driver: 's3',
          bucket: 'media',
          endpoint: process.env.AWS_ENDPOINT_URL_S3,
          region: process.env.AWS_REGION!,
          accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
        }
      : true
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
