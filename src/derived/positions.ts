interface Positioned {
  position: number;
}

export function inPositionOrder<Item extends Positioned>(items: readonly Item[]): Item[] {
  return [...items].sort((a, b) => a.position - b.position);
}

export function positionAfter(items: readonly Positioned[]): number {
  return Math.max(-1, ...items.map(({ position }) => position)) + 1;
}
