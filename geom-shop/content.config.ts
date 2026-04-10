import { defineCollection, defineContentConfig } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    learn: defineCollection({
      type: 'page',
      source: 'content/learn/**',
    }),
  },
})
