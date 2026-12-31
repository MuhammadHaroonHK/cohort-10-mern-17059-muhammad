export function getSafeRedirectPath(value: unknown): string | undefined {
  if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) {
    return value;
  }

  return undefined;
}

export function getRedirectPathFromState(state: unknown): string | undefined {
  if (typeof state !== 'object' || state === null) {
    return undefined;
  }

  const { from } = state as Record<string, unknown>;

  return getSafeRedirectPath(from);
}
