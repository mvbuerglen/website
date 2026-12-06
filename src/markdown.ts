import { markdownPlainToHtml, type Options, type Parse } from "@mastrojs/markdown";
import { type Html, unsafeInnerHtml } from "@mastrojs/mastro";
import { imagePath, imageSrcset, sizes } from "#src/images.ts";

const responsive = (_match: string, before: string, name: string) =>
  `${before}src="${imagePath(name)}"` +
  ` srcset="${imageSrcset(name)}"` +
  ` sizes="min(65ch, 100vw)"` +
  ` width="${sizes.large.width}" height="${sizes.large.height}"` +
  ` loading="lazy" decoding="async"`;

const toFigure = (_match: string, img: string) => {
  const title = / title="([^"]*)"/.exec(img)?.[1];
  const caption = title ?? / alt="([^"]*)"/.exec(img)?.[1];
  if (!caption) {
    return `<p>${img}</p>`;
  }
  const withoutTitle = title ? img.replace(/ title="[^"]*"/, "") : img;
  return `<figure>${withoutTitle}<figcaption>${caption}</figcaption></figure>`;
};

const responsiveImages = (content: Html): Html =>
  unsafeInnerHtml(
    String(content)
      .replace(/(<img [^>]*?)src="\/content\/images\/([^"]+)"/g, responsive)
      .replace(/<p>(<img [^>]*>)<\/p>/g, toFigure),
  );

export const parseMarkdown =
  (opts: Options = {}): Parse =>
  (md) =>
    String(responsiveImages(markdownPlainToHtml(md, opts)));
