import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import clientPackage from './package.json' with { type: 'json' }

// https://vite.dev/config/
export default defineConfig({
  resolve: { tsconfigPaths: true },
  define: {
    'import.meta.env.QUERY_CACHE_PREFIX': JSON.stringify(`${clientPackage.name}:query-cache:`),
    'import.meta.env.CLIENT_VERSION': JSON.stringify(clientPackage.version),
  },
  server: {
    port: 5173,
    strictPort: true,
    fs: {
      // Vite replaces its default deny list when a custom list is supplied.
      deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**', '**/package.json'],
    },
  },
  plugins: [
    tailwindcss(),
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
})
