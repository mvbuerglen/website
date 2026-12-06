import { readMarkdownFile, readMarkdownFiles } from "@mastrojs/markdown";
import { type Handler, html, htmlToResponse } from "@mastrojs/mastro";
import { Layout } from "#components/Layout.ts";
import { parseMarkdown } from "#src/markdown.ts";
import { formatDateTime } from "#src/time.ts";

type AnlassMeta = {
  title?: string;
  bild?: string[];
  datum: string;
  ort: string;
};

export const GET: Handler = async (_req, ctx) => {
  const { slug } = ctx.params;
  const { content, meta } = await readMarkdownFile<AnlassMeta>(`content/anlaesse/${slug}.md`, {
    parse: parseMarkdown(),
    disableCache: true,
  });
  const localDate = new Date(meta.datum);
  return htmlToResponse(
    Layout({
      title: meta.title,
      bild: meta.bild,
      children: html`<article class="prose">
        <h2>${meta.title}</h2>
        <p class="location">
          <time datetime=${localDate.toISOString()}>${formatDateTime(localDate)}</time>
          in ${meta.ort}
        </p>
        ${content}
      </article>`,
    }),
  );
};

export const getStaticPaths = async () => {
  const files = await readMarkdownFiles<AnlassMeta>("content/anlaesse/*.md");
  return files.map((f) => `/anlaesse/${f.slug}/`);
};
