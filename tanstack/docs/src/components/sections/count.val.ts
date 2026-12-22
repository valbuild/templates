/**
 * A validation for a list's length, with the same wording in every section:
 * `s.array(...).validate(countBetween(2, 4, "numbers"))`.
 */
export function countBetween(min: number, max: number, noun: string) {
  return (items: readonly unknown[]): string | false =>
    items.length < min
      ? `Add at least ${min} ${noun}.`
      : items.length > max
        ? `At most ${max} ${noun} here.`
        : false;
}
