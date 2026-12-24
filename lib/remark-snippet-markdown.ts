/**
 * Fumadocs builds the Markdown for agents (`/<page>.md`, `llms-full.txt`) from the source of each page, so a
 * snippet imported from another `.mdx` file shows up as `<Relay components={props.components} />` instead of its
 * text. This puts the snippet's source in place of its tag there. The rendered page and the ⌘K index don't change.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { frontmatter } from 'fumadocs-core/content/md/frontmatter';
import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Nodes, Root } from 'mdast';

type File = Parameters<typeof replaceSource>[0];

interface Node {
  type: string;
  name?: string | null;
  children?: Node[];
  data?: { estree?: { body: Statement[] } };
}

interface Statement {
  type: string;
  source?: { value?: unknown } | null;
  specifiers?: { local: { name: string } }[];
}

/** Local name → file, for every `import Name from "….mdx"` of the page. */
function findSnippets(tree: Node, file: File) {
  const snippets = new Map<string, string>();
  for (const node of tree.children ?? []) {
    for (const statement of node.data?.estree?.body ?? []) {
      const from = statement.source?.value;
      if (statement.type !== 'ImportDeclaration' || typeof from !== 'string' || !from.endsWith('.mdx')) continue;

      const target = from.startsWith('@/') ? path.resolve(from.slice(2)) : path.resolve(file.dirname ?? '.', from);
      for (const { local } of statement.specifiers ?? []) snippets.set(local.name, target);
    }
  }
  return snippets;
}

async function readSnippet(target: string) {
  const { content } = frontmatter(await readFile(target, 'utf-8'));
  if (/^import\s.*\.mdx['"];?\s*$/m.test(content)) {
    throw new Error(`${target} imports another snippet, which the Markdown for agents can't include. Inline it.`);
  }
  return content.trim();
}

export function remarkSnippetMarkdown() {
  return async (tree: Root, file: File) => {
    const snippets = findSnippets(tree as Node, file);
    if (snippets.size === 0) return;

    // Rebuild the page's Markdown when a snippet changes, not only its HTML.
    const compiler = file.data._compiler as { addDependency(file: string): void } | undefined;
    const visit = async (node: Node) => {
      const target = node.type.startsWith('mdxJsx') && node.name ? snippets.get(node.name) : undefined;
      if (target) {
        compiler?.addDependency(target);
        replaceSource(file, node as Nodes, await readSnippet(target));
      }
      for (const child of node.children ?? []) await visit(child);
    };
    await visit(tree as Node);
  };
}

/** Fails the build if a snippet tag is left in a page's Markdown, where agents would get it instead of the text. */
export function assertNoSnippetTags(markdown: string, url: string) {
  const tag = /<[A-Z][\w.]*\s[^>]*components=\{\s*props\.components\s*\}[^>]*>/.exec(markdown)?.[0];
  if (tag) throw new Error(`The Markdown of ${url} has ${tag} instead of the snippet's text.`);
}
