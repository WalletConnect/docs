import { flattenTree } from 'fumadocs-core/page-tree';
import { getNavigationTree } from './navigation';
import { siteUrl } from './shared';
import { docsLlms, getIndexedPages } from './source';

type Page = ReturnType<typeof getIndexedPages>[number];

interface Bundle {
  title: string;
  description: string;
  includes: (page: Page) => boolean;
}

const isUnder = (page: Page, path: string) => page.url === path || page.url.startsWith(`${path}/`);

/** Everything a wallet needs on one platform: its Wallet SDK pages, then WalletConnect Pay through the SDK. */
function walletPlatform(name: string, slug: string, payPage?: string): Bundle {
  return {
    title: payPage ? `Wallet SDK and WalletConnect Pay for ${name}` : `Wallet SDK for ${name}`,
    description: payPage
      ? `Every Wallet SDK page for ${name}, and how to accept WalletConnect Pay payments with it.`
      : `Every Wallet SDK page for ${name}.`,
    includes: (page) =>
      isUnder(page, `/wallets/${slug}`) ||
      (payPage !== undefined &&
        (page.url === '/payments/wallets/overview' || page.url === `/payments/wallets/walletkit/${payPage}`)),
  };
}

/** `/wallets/<key>/llms-full.txt` */
export const walletBundles: Record<string, Bundle> = {
  web: walletPlatform('Web and Node.js', 'web', 'web'),
  'react-native': walletPlatform('React Native', 'react-native', 'react-native'),
  ios: walletPlatform('iOS', 'ios', 'swift'),
  android: walletPlatform('Android', 'android', 'kotlin'),
  flutter: walletPlatform('Flutter', 'flutter', 'flutter'),
  'c-sharp': walletPlatform('.NET', 'c-sharp'),
  chains: {
    title: 'Chain support for wallets',
    description: 'The RPC methods and session namespaces of every chain a wallet can support.',
    includes: (page) => isUnder(page, '/wallets/chains'),
  },
};

/** `/apps/llms-full.txt` */
export const appsBundle: Bundle = {
  title: 'WalletConnect for apps',
  description: 'How to connect an app to wallets in React, Next.js, Vue and JavaScript.',
  includes: (page) => isUnder(page, '/apps'),
};

/** `/payments/llms-full.txt` */
export const paymentsBundle: Bundle = {
  title: 'WalletConnect Pay for merchants and PSPs',
  description: 'Every way to accept payments, plus payouts, webhooks and test mode.',
  includes: (page) => isUnder(page, '/payments') && !isUnder(page, '/payments/wallets') && !isEndpoint(page),
};

/** Pages generated from the OpenAPI specs. They repeat the same schemas, once per API version. */
function isEndpoint(page: Page) {
  return page.data._openapi !== undefined;
}

const index = `${siteUrl}/llms.txt`;

async function render(title: string, intro: string, includes: Bundle['includes']) {
  // Sidebar order, so an agent reads the installation before the advanced topics
  const order = new Map(flattenTree(getNavigationTree().children).map((item, i) => [item.url, i]));
  const position = (page: Page) => order.get(page.url) ?? order.size;
  const pages = getIndexedPages()
    .filter(includes)
    .sort((a, b) => position(a) - position(b));
  if (pages.length === 0) throw new Error(`No pages for "${title}" in llms-full.txt.`);

  const rendered = await Promise.all(pages.map((page) => docsLlms.page(page)));
  return new Response([`# ${title}\n\n> ${intro}`, ...rendered].join('\n\n'));
}

export function renderBundle({ title, description, includes }: Bundle) {
  return render(title, `${description} For any other page, see ${index}.`, includes);
}

export function renderFull() {
  return render(
    'WalletConnect Docs',
    `Every page except the WalletConnect Pay API endpoints. For those, and for smaller files by platform, see ${index}.`,
    (page) => !isEndpoint(page),
  );
}

/** The list of files that opens `llms.txt`. */
export function renderBundleIndex() {
  const files: [string, Bundle][] = [
    ...Object.entries(walletBundles).map(([key, bundle]): [string, Bundle] => [`/wallets/${key}`, bundle]),
    ['/apps', appsBundle],
    ['/payments', paymentsBundle],
  ];
  return [
    '## Several pages in one file',
    '',
    ...files.map(([path, { title, description }]) => `- [${title}](${siteUrl}${path}/llms-full.txt): ${description}`),
    `- [Everything](${siteUrl}/llms-full.txt): Every page except the API endpoints. Too big for most agents to read whole.`,
    '',
    '## Pages',
  ].join('\n');
}
