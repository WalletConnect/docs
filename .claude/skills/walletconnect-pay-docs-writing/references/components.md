# Fumadocs Components & Page Templates

The site runs on Fumadocs. Use only the components below. They need no import and are registered in `components/mdx.tsx`. `AGENTS.md` → "MDX components" is the source of truth; if this file and `AGENTS.md` disagree, follow `AGENTS.md`.

Mintlify components (`<Note>`, `<Warning>`, `<Info>`, `<Tip>`, `<Check>`, `<Danger>`, `<CardGroup>`, `<Columns>`, `<CodeGroup>`, `<AccordionGroup>`, `<Frame>`) break the build. Convert them when porting older content.

## Callouts

| Type | Use Case |
|------|----------|
| `type="info"` | Context or clarification |
| `type="warning"` | Anything that can break an integration or lose funds, breaking changes, deprecations |
| `type="idea"` | Best practices, recommendations |
| `type="success"` / `type="error"` | Success or failure states, sparingly |

```mdx
<Callout type="warning" title="Breaking change">
The v1 endpoint is removed on 2027-01-01.
</Callout>
```

Add `title` only when the callout needs a heading. Keep callouts short and don't stack several in a row.

## Steps

Use `<Steps>` for sequential actions. Each `<Step>` opens with a `###` heading. There is no `title` prop.

```mdx
<Steps>
  <Step>
    ### Install the SDK
    Content for step 1.
  </Step>
  <Step>
    ### Configure the client
    Content for step 2.
  </Step>
</Steps>
```

## Cards

Always wrap cards in `<Cards>`, even a single one. Icons use `<Icon icon="..." />` with Font Awesome names.

```mdx
<Cards>
  <Card title="Get started" icon={<Icon icon="rocket" />} href="/payments/quickstart">
    Set up your project with the quickstart guide.
  </Card>
  <Card title="API reference" icon={<Icon icon="code" />} href="/payments/api-reference">
    Explore endpoints, parameters, and examples.
  </Card>
</Cards>
```

## Code tabs

For multi-language or multi-platform code, give each code block a `tab` label. Don't wrap them in a component.

````mdx
```kotlin tab="Kotlin"
val client = WalletConnectPay(apiKey = "YOUR_API_KEY")
```

```swift tab="Swift"
let client = WalletConnectPay(apiKey: "YOUR_API_KEY")
```
````

For install commands, prefer a single ` ```npm ` block: it renders as npm, pnpm, Yarn and Bun tabs.

For mixed content (prose plus code), use `<Tabs>`. Every `value` must match an entry in `items`:

```mdx
<Tabs items={["Kotlin", "Swift"]}>
<Tab value="Kotlin">

Prose and code, with blank lines around it so Markdown inside renders.

</Tab>
</Tabs>
```

## Accordions

Use `<Accordions>` for FAQs. Always wrap `<Accordion>` in it.

```mdx
<Accordions multiple>
  <Accordion title="What networks does WalletConnect Pay support?">
    WalletConnect Pay currently supports Ethereum, Base, Optimism, Polygon, and Arbitrum.
  </Accordion>
  <Accordion title="How do I obtain an API key?">
    Fill out the contact form and the WalletConnect team will provide your API credentials.
  </Accordion>
</Accordions>
```

## Mermaid Diagrams

Use for payment flows, architecture, SDK workflows, multi-step API interactions.

```mermaid
sequenceDiagram
    Wallet->>SDK: getPaymentOptions()
    SDK->>Wallet: PaymentOptions
    Wallet->>SDK: confirmPayment()
    SDK->>Wallet: PaymentResult
```

## Images

Use Markdown images with descriptive alt text, stored under `public/images/`:

```mdx
![Payment confirmation screen in the wallet](/images/payments/confirm.png)
```

## Page Templates

### Overview/Conceptual Page

```mdx
---
title: "WalletConnect Pay"
description: "A universal protocol for blockchain-based payment requests."
sidebarTitle: "Introduction"
---

[Brief introduction - 1-2 paragraphs]

## Who is WalletConnect Pay for?

[Audience segments]

## How does WalletConnect Pay work?

[High-level flow - consider <Steps> or Mermaid diagram]

## Get started

<Cards>
  <Card title="For PSPs" icon={<Icon icon="building" />} href="/payments/psp-guide">
    Integrate WalletConnect Pay into your payment stack.
  </Card>
  <Card title="For Wallets" icon={<Icon icon="wallet" />} href="/payments/wallet-guide">
    Enable payments for your wallet users.
  </Card>
</Cards>
```

### Technical/SDK Page

````mdx
---
title: "WalletConnect Pay SDK - Kotlin"
description: "Integrate WalletConnect Pay into your Android wallet application."
sidebarTitle: "Kotlin"
---

[One-line description]

<Callout type="warning">
Important notice about prerequisites or upcoming changes.
</Callout>

## Requirements

[Platform versions, dependencies]

## Installation

[Package manager commands]

## Configuration

[Init code + explanation]

### Configuration parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `apiKey` | `String` | Yes | Your WalletConnect Pay API key |

## Payment flow

```mermaid
sequenceDiagram
    Wallet->>SDK: getPaymentOptions()
    SDK->>Wallet: PaymentOptions
```

<Steps>
  <Step>
    ### Get payment options
    Code and explanation.
  </Step>
  <Step>
    ### Confirm payment
    Code and explanation.
  </Step>
</Steps>

## Complete example

[Full working code]

## Error handling

[Error types table]

## Troubleshooting

[Common issues]

## Frequently asked questions

<Accordions>
  <Accordion title="Common question?">
    Answer.
  </Accordion>
</Accordions>
````
