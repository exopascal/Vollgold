import { defineContentConfig, defineCollection, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    home: defineCollection({
      type: 'data',
      source: 'home.yml',
      schema: z.object({
        hero: z.object({
          headline: z.string(),
          subline: z.string(),
          image: z.string().optional()
        }),
        faq: z.array(
          z.object({
            question: z.string(),
            answer: z.string()
          })
        )
      })
    }),

    blog: defineCollection({
      type: 'page',
      source: 'blog/*.md',
      schema: z.object({
        title: z.string(),
        description: z.string(),
        date: z.string(),
        image: z.string().optional(),
        tags: z.array(z.string()).optional()
      })
    }),

    products: defineCollection({
      type: 'page',
      source: 'products/*.md',
      schema: z.object({
        name: z.string(),
        price: z.number().optional(),
        description: z.string(),
        image: z.string().optional()
      })
    }),

    landing: defineCollection({
      type: 'page',
      source: 'landing/*.md',
      schema: z.object({
        title: z.string(),
        sections: z.array(z.string()).optional()
      })
    })
  }
})
