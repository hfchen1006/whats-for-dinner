import { defineConfig } from 'vite';
import { pwaPlugin } from './scripts/pwa.mjs';
// Relative paths support both a GitHub project page and a custom domain.
export default defineConfig({base:'./',plugins:[pwaPlugin()]});
