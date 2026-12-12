import {defineConfig, loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import {publications} from './server/publications.mjs';
import {configuredStore} from './server/store.mjs';

export default defineConfig(({mode}) => {
  const env = {...loadEnv(mode,process.cwd(),''),...process.env};
  const api = publications(configuredStore(env,true));
  return {base:'./',plugins:[react(),{
    name:'mittenbox-publications',
    configureServer(server) {
      server.middlewares.use((req,res,next) => api(req,res).then(handled => {if (!handled) next();},next));
    },
  }]};
});
