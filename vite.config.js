import {siteMetadata} from './seo.mjs';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {defineConfig, loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import {publications} from './server/publications.mjs';
import {configuredStore} from './server/store.mjs';

export default defineConfig(({mode}) => {
  const env = {...loadEnv(mode,process.cwd(),''),...process.env};
  const metadata=siteMetadata({environment:env.MITTENBOX_SITE_ENV,url:env.MITTENBOX_PUBLIC_URL});
  const seo={
    name:'mittenbox-metadata',
    transformIndexHtml(html){return html.replace('</head>',metadata.meta+'\n</head>');},
    writeBundle({dir}){
      writeFileSync(resolve(dir,'robots.txt'),metadata.robots);
      if(metadata.sitemap)writeFileSync(resolve(dir,'sitemap.xml'),metadata.sitemap);
    }
  };
  const api = publications(configuredStore(env,true));
  return {base:'./',plugins:[react(),seo,{
    name:'mittenbox-publications',
    configureServer(server) {
      server.middlewares.use((req,res,next) => api(req,res).then(handled => {if (!handled) next();},next));
    },
  }]};
});
