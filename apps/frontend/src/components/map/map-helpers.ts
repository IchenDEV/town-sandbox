export function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

export function computeOffset(
  agentId: string,
  location: string,
  cache: Map<string, { dx: number; dy: number }>
): { dx: number; dy: number } {
  const key = agentId + ':' + location;
  const h = hashCode(key);
  const dx = ((h & 0xff) / 255 - 0.5) * 3;
  const dy = (((h >> 8) & 0xff) / 255 - 0.5) * 3;
  const offset = { dx, dy };
  cache.set(key, offset);
  return offset;
}
