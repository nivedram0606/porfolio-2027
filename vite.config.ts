import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { head, llmsTxt, prerender, sitemap, workHead } from './src/seo';
import { caseStudies, workBody } from './src/work';

/** Injects SEO head + crawler-readable HTML, and emits llms.txt / sitemap.xml. All built from src/data.ts. */
function seo(): Plugin {
  return {
    name: 'portfolio-seo',
    transformIndexHtml(html, ctx) {
      const study = caseStudies.find((c) => ctx.path.startsWith(`/work/${c.slug}/`));
      if (study) return html.replace('<!-- work:head -->', () => workHead(study)).replace('<!-- work:body -->', () => workBody(study));
      return html
        .replace('<!-- seo:head -->', head())
        .replace('<div id="root"></div>', `<div id="root">${prerender()}</div>`);
    },
    // Dev server: serve the generated files too.
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Same clean URLs as production: /work/<slug> without a trailing slash.
        if (caseStudies.some((c) => req.url === `/work/${c.slug}`)) req.url += '/';
        if (req.url === '/llms.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          return res.end(llmsTxt());
        }
        if (req.url === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          return res.end(sitemap(caseStudies));
        }
        next();
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llmsTxt() });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(caseStudies) });
    },
  };
}

export default defineConfig({
  plugins: [react(), seo()],
  build: {
    rollupOptions: {
      input: ['index.html', ...caseStudies.map((c) => `work/${c.slug}/index.html`)],
    },
  },
});
