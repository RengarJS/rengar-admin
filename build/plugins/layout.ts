import Layouts from 'vite-plugin-vue-layouts-next'

export function setupLayout() {
  return Layouts({
    exclude: ['components/**', '**/strategies/**'],
  })
}
