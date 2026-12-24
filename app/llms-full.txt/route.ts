import { renderFull } from '@/lib/llms-bundles';

export const dynamic = 'force-static';
export const revalidate = false;

export function GET() {
  return renderFull();
}
