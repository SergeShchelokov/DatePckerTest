import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({base:'./',plugins:[vue()],server:{host:'0.0.0.0',allowedHosts:['terminal.local']},build:{assetsInlineLimit:2000000,cssCodeSplit:false}})
