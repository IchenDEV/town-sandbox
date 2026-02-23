const modules = import.meta.glob('./locations/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
});

export const locationIcons: Record<string, string> = {};
for (const [path, content] of Object.entries(modules)) {
  const name = path.match(/\.\/locations\/(.+)\.svg$/)?.[1] || '';
  locationIcons[name] = content as string;
}
