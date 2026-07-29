import react from '@vitejs/plugin-react';
import path from 'path';
import { visualizer } from 'rollup-plugin-visualizer';
import UnpluginInjectPreload from 'unplugin-inject-preload/vite';
import { defineConfig, loadEnv } from 'vite';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');

    return {
        plugins: [
            react(),
            visualizer({
                filename: './stats/stats.html',
                open: false,
            }),
            UnpluginInjectPreload({
                files: [
                    {
                        entryMatch: /logo-light.png$/,
                        outputMatch: /logo-light-.*.png$/,
                    },
                    {
                        entryMatch: /logo-dark.png$/,
                        outputMatch: /logo-dark-.*.png$/,
                    },
                ],
            }),
        ],
        resolve: {
            alias: {
                '@': path.resolve(__dirname, './src'),
            },
        },
        server: {
            proxy: {
                '/api': {
                    target: env.CHARTDB_BACKEND_URL ?? 'http://localhost:8080',
                    changeOrigin: true,
                },
            },
        },
        build: {
            rollupOptions: {
                external: (id) => /__test__/.test(id),
                output: {
                    assetFileNames: (assetInfo) => {
                        if (
                            assetInfo.names &&
                            assetInfo.originalFileNames.some((name) =>
                                name.startsWith('src/assets/templates/')
                            )
                        ) {
                            return 'assets/[name][extname]';
                        }
                        return 'assets/[name]-[hash][extname]';
                    },
                },
            },
        },
    };
});
