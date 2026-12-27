/** Checks that every word of the search is in at least one of the names. */
export function matchesSearch(search: string, names: string[]): boolean {
  const words = search
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);

  return words.every((word) => {
    return names.some((name) => name.toLowerCase().includes(word));
  });
}
