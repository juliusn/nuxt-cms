import { defineAppConfig } from '#imports'

export default defineAppConfig({
  ui: {
    colors: {
      primary: 'sky',
      neutral: 'mist'
    },
    button: {
      slots: {
        base: 'disabled:opacity-50 aria-disabled:opacity-50'
      }
    },
    pageFeature: {
      variants: {
        to: {
          true: {
            root: 'group',
            title: 'text-primary font-medium group-hover:text-highlighted transition-colors'
          }
        }
      }
    }
  }
})
