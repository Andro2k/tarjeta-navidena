import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';

// En desarrollo no se necesita el adaptador: así no arranca el emulador de Netlify
const enDesarrollo = process.argv.includes('dev');

export default defineConfig({ adapter: enDesarrollo ? undefined : netlify() });
