---
name: walletconnect-pay-docs-writing
description: Write and review documentation for WalletConnect Pay products on the Fumadocs docs site. Use when writing docs, creating SDK guides, writing overview pages, reviewing documentation, or when the user mentions docs, documentation, Fumadocs, or technical writing for this project.
---

# WalletConnect Pay Documentation Writing

## Voice and Tone

- **Always use "WalletConnect Pay"** as the subject — never first-person ("we", "our", "us").
- Be concise and direct. Avoid vague language ("stuff", "things", "various", "etc.").
- Use active voice. Write for a technical audience but remain accessible.

## Page Structure

Every `.mdx` file must begin with frontmatter. **Never use H1 (`#`)** — the title comes from frontmatter.

```mdx
---
title: "WalletConnect Pay"
description: "Overview of WalletConnect Pay, a universal protocol for blockchain-based payment requests."
sidebarTitle: "Introduction"
---
```

| Field | Required | Notes |
|-------|----------|-------|
| `title` | Yes | Full page title, used for SEO |
| `description` | Yes | 1-2 sentence summary for SEO |
| `sidebarTitle` | Recommended | Simple, jargon-free label (e.g. "Kotlin" not "Kotlin SDK Implementation Guide") |

### Heading Hierarchy

- **H2 (`##`)**: Major sections
- **H3 (`###`)**: Subsections within H2
- **H4 (`####`)**: Sparingly, within H3
- **Never use bold text as a substitute for headings**

## Components and Templates

For Fumadocs component usage (callouts, steps, cards, code tabs, accordions, mermaid diagrams) and page templates (overview pages, SDK docs), see [references/components.md](references/components.md). Mintlify components break the build.

## Code Blocks

- Always specify language for syntax highlighting
- Name the file when it matters: ` ```ts title="app.ts" `
- Keep code focused — show only relevant code
- Use realistic placeholder values (`"your-api-key"`, not `"abc123"`)

## Quality Checklist

Before publishing, verify:

- Frontmatter has `title`, `description`, and `sidebarTitle`
- No H1 in body; proper heading hierarchy (H2 → H3 → H4)
- No first-person pronouns referring to WalletConnect
- Code blocks have language and title
- Code blocks with `tab="..."` for multi-platform examples
- `<Steps>` for sequential processes
- `<Accordions>` for FAQs
- Callouts use `<Callout type="info|warning|idea">`
- Mermaid diagrams for complex flows
