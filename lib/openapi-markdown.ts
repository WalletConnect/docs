import { openapi } from './openapi';

/**
 * The Markdown of `<APIPage>` for agents: the endpoint, then the part of the OpenAPI spec it uses. The excerpt is
 * a valid spec of its own, so nothing the rendered page shows (limits, unions, error examples) is lost.
 */

interface Operation {
  description?: string;
  security?: Record<string, string[]>[];
}

interface Spec {
  openapi: string;
  info: unknown;
  servers?: { url: string }[];
  security?: Operation['security'];
  paths: Record<string, Record<string, Operation> | undefined>;
  components?: Record<string, Record<string, unknown> | undefined>;
}

/** Copies the components `value` references into `components`, and the ones those reference. */
function collectComponents(spec: Spec, value: unknown, components: Record<string, Record<string, unknown>>) {
  if (typeof value !== 'object' || value === null) return;

  const ref = '$ref' in value ? value.$ref : undefined;
  if (typeof ref === 'string') {
    const [, type, name] = /^#\/components\/([^/]+)\/([^/]+)$/.exec(ref) ?? [];
    const component = spec.components?.[type]?.[name];
    if (!component) throw new Error(`Can't resolve ${ref} in the OpenAPI spec.`);
    if (!components[type]?.[name]) {
      components[type] = { ...components[type], [name]: component };
      collectComponents(spec, component, components);
    }
  }
  for (const child of Object.values(value)) collectComponents(spec, child, components);
}

export async function renderOperations(document: string, operations: { path: string; method: string }[]) {
  const spec = (await openapi.getSchema(document)).bundled as unknown as Spec;

  return operations
    .map(({ path, method }) => {
      const operation = spec.paths[path]?.[method];
      if (!operation) throw new Error(`${document} has no ${method} ${path}.`);

      const security = operation.security ?? spec.security;
      const components: Record<string, Record<string, unknown>> = {};
      collectComponents(spec, operation, components);
      const schemes = [...new Set(security?.flatMap((requirement) => Object.keys(requirement)))];
      if (schemes.length > 0) {
        components.securitySchemes = Object.fromEntries(
          schemes.map((name) => [name, spec.components?.securitySchemes?.[name]]),
        );
      }

      const excerpt = {
        openapi: spec.openapi,
        info: spec.info,
        servers: spec.servers,
        security,
        paths: { [path]: { [method]: operation } },
        components,
      };
      return [
        `\`${method.toUpperCase()} ${spec.servers?.[0]?.url ?? ''}${path}\``,
        operation.description,
        `\`\`\`json title="OpenAPI"\n${JSON.stringify(excerpt, null, 2)}\n\`\`\``,
      ]
        .filter(Boolean)
        .join('\n\n');
    })
    .join('\n\n');
}
