import { notFound } from 'next/navigation';
import { renderBundle, walletBundles } from '@/lib/llms-bundles';

export const dynamic = 'force-static';
export const revalidate = false;

export async function GET(_req: Request, { params }: RouteContext<'/wallets/[section]/llms-full.txt'>) {
  const bundle = walletBundles[(await params).section];
  if (!bundle) notFound();
  return renderBundle(bundle);
}

export function generateStaticParams() {
  return Object.keys(walletBundles).map((section) => ({ section }));
}
