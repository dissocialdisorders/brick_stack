import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true, // слушать на 0.0.0.0, чтобы был доступ по localhost и по IP
    strictPort: false, // если 5173 занят, попробовать следующий порт
  },
})
