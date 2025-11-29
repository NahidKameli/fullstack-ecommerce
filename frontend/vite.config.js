import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  
  // تنظیمات Development
  server: {
    host: 'localhost',
    port: 5173,
    // اضافه کردن proxy اگه بک‌اند روی پورت دیگه‌ای باشه
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      }
    }
  },

  // ✅ تنظیمات Build برای Production
  build: {
    outDir: 'dist',                    // ← پوشه خروجی
    sourcemap: false,                   // ← برای امنیت، sourcemap نسازیم
    minify: 'terser',                   // ← فشرده‌سازی قوی‌تر
    chunkSizeWarningLimit: 1000,        // ← هشدار برای فایل‌های بزرگ
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui': ['@mui/material', '@mui/icons-material'],
          'utils': ['axios', 'jalaali-js']
        }
      }
    },
    terserOptions: {
      compress: {
        drop_console: true,             // ← حذف console.log در Production
        drop_debugger: true
      }
    }
  },

  // ✅ تنظیمات Preview (برای تست بعد از Build)
  preview: {
    port: 4173,
    host: true
  },

  // ✅ Base URL برای Deploy
  base: '/',  // اگه روی subdirectory باشه، مثلاً: '/app/'

  // ✅ بهینه‌سازی Dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'axios']
  }
})
