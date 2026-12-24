import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'WalletConnect Docs';
// Home page title and the site-wide fallback description
export const homeTitle = 'WalletConnect docs | Global Crypto and Stablecoin Infrastructure';
export const appDescription =
  "Developer docs for WalletConnect. Crypto and stablecoin infrastructure on the world's largest wallet network, for apps, wallets, fintechs & institutions.";
export const siteUrl = 'https://docs.walletconnect.com';

// Docs are served from the site root so every URL from the Mintlify site keeps working.
export const docsRoute = '/';
export const docsImageRoute = '/og';
export const docsContentRoute = '/llms.mdx';

export const gitConfig = {
  user: 'WalletConnect',
  repo: 'docs',
  branch: 'main',
};

const getContentUrl = createGetUrl(docsContentRoute);

export function getPageMarkdownUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'content.md'];

  return { segments, url: getContentUrl(segments, page.locale) };
}

/** The absolute `.md` URL of a page. The home page has no path to add `.md` to, so it links to its file in out/. */
export function getAbsoluteMarkdownUrl(page: { url: string; slugs: string[]; locale?: string }) {
  return siteUrl + (page.url === docsRoute ? getPageMarkdownUrl(page).url : `${page.url}.md`);
}

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
