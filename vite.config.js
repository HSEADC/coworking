import { fileURLToPath } from "node:url";
import path from "node:path";
import { defineConfig } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "src");
const outDir = path.resolve(__dirname, "docs");

// Скрипты, общие для всех страниц
const common = [
  "/javascript/index.js",
  "/javascript/allStyles.js",
  "/javascript/menu.js",
];

// Для главной и статей добавляем article.js
const withArticle = [...common, "/javascript/article.js"];

// Все страницы, которые должны попасть в сборку
const pages = {
  main: { file: "index.html", chunks: withArticle },
  articles: { file: "pages/articles.html", chunks: common },
  places: { file: "pages/places.html", chunks: common },
  about: { file: "pages/about.html", chunks: common },
  styleGuide: { file: "pages/styleGuide.html", chunks: common },

  odinKofe: {
    file: "pages/articles/odin-kofe-skolko-pastis.html",
    chunks: withArticle,
  },
  stado: {
    file: "pages/articles/stado-v-sbore-sest-negde.html",
    chunks: withArticle,
  },
  lug: {
    file: "pages/articles/lug-zakryvayetsya-v-vosem.html",
    chunks: withArticle,
  },
  kochuyushchee: {
    file: "pages/articles/kochuyushcheye-stado.html",
    chunks: withArticle,
  },
  naChuzhom: {
    file: "pages/articles/na-chuzhom-lugu.html",
    chunks: withArticle,
  },
};

const chunksByFile = Object.fromEntries(
  Object.values(pages).map(({ file, chunks }) => [file, chunks]),
);

function pageChunksPlugin() {
  return {
    name: "page-chunks",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const relFile = path
          .relative(root, ctx.filename)
          .split(path.sep)
          .join("/");
        const chunks = chunksByFile[relFile];
        if (!chunks) return html;

        return {
          html,
          tags: chunks.map((src) => ({
            tag: "script",
            attrs: { type: "module", src },
            injectTo: "body",
          })),
        };
      },
    },
  };
}

export default defineConfig(({ command }) => ({
  root,
  base: command === "build" ? "" : "",
  plugins: [pageChunksPlugin()],
  build: {
    outDir,
    emptyOutDir: true,
    rollupOptions: {
      input: Object.fromEntries(
        Object.entries(pages).map(([name, { file }]) => [
          name,
          path.resolve(root, file),
        ]),
      ),
    },
  },
  server: {
    open: true,
  },
}));
