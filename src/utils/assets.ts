const base = import.meta.env.BASE_URL || '/';

/** Resolve a public-folder asset path against the Vite base URL. */
export function assetPath(path: string): string {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (path.startsWith(base)) return path;
  return `${base}${path.replace(/^\//, '')}`;
}

/**
 * Artifact JSON uses canonical `/assets/...` paths. Prefix them once at load time so
 * the same content files work for local development, a domain root, and a sub-path
 * deployment such as GitHub Pages.
 */
export function prefixAssetPaths<T>(value: T): T {
  if (typeof value === 'string') {
    return (value.startsWith('/assets/') ? assetPath(value) : value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => prefixAssetPaths(item)) as T;
  }
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      result[key] = prefixAssetPaths(item);
    }
    return result as T;
  }
  return value;
}
