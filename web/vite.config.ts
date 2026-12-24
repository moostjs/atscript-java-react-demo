import react from '@vitejs/plugin-react'
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'

const server = process.env.SERVER_URL ?? 'http://localhost:8080'

export default defineConfig({
  plugins: [UnoCSS({ configFile: `${import.meta.dirname}/uno.config.ts` }), react()],
  // (Gradle puts it into the jar; Maven says another folder: see pom.xml)
  build: { outDir: process.env.WEB_OUT ?? '../build/web', emptyOutDir: true, chunkSizeWarningLimit: 2000 },
  // `./gradlew web`: this page from Vite, everything else from Spring Boot
  server: { port: 5173, proxy: { '/api': server, '/swagger-ui': server, '/v3': server } },
})
