import { renderBundleIndex } from '@/lib/llms-bundles';
import { getAbsoluteMarkdownUrl } from '@/lib/shared';
import { docsLlms, source } from '@/lib/source';

export const dynamic = 'force-static';
export const revalidate = false;

// A list item's link target, as `llms()` writes it: `- [Title](/url)`, with `\` escaping any character.
const linkTarget = /\]\(((?:\\.|[^\\)])*)\)/;

export async function GET() {
  // `index()` lists the whole page tree with relative links to the HTML pages. Drop the list item of each `noindex`
  // page and link the rest to their Markdown. The link target is unescaped and compared with the page URL, rather
  // than escaping the URL to match the Markdown.
  const pages = new Map(source.getPages().map((page) => [page.url, page]));
  // The title comes first, then the files that hold several pages
  const index = (await docsLlms.index()).replace('\n', () => `\n\n${renderBundleIndex()}\n`);
  return new Response(
    index
      .split('\n')
      .flatMap((line) => {
        const target = linkTarget.exec(line)?.[1];
        const page = target === undefined ? undefined : pages.get(target.replace(/\\(.)/g, '$1'));
        if (!page) return [line];
        if (page.data.noindex) return [];
        const url = getAbsoluteMarkdownUrl(page).replace(/[()]/g, '\\$&');
        return [line.replace(linkTarget, () => `](${url})`)];
      })
      .join('\n'),
  );
}
