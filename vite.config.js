import { defineConfig } from "vite";
import { nodePolyfills } from "vite-plugin-node-polyfills";

export default defineConfig({
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true
      },
      "/voix":{
        target: "http://localhost:3000",
        changeorigin: true
    }
  }
}, plugins:[
  nodePolyfills(),
]
});