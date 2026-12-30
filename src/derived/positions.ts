interface Positioned {
  position?: number;
}

function comparePositions(item: Positioned, otherItem: Positioned): number {
  const { position = Infinity } = item;
  const { position: otherPosition = Infinity } = otherItem;
  return position === otherPosition ? 0 : position - otherPosition;
}

export function inPositionOrder<Item extends Positioned>(items: readonly Item[]): Item[] {
  return [...items].sort(comparePositions);
}

export function positionAfter(items: readonly Positioned[]): number {
  return Math.max(-1, ...items.map(({ position = -1 }) => position)) + 1;
}

export function positionBetween(previousPosition: number | undefined, nextPosition: number | undefined): number | undefined {
  if (previousPosition === undefined) return (nextPosition ?? 1) - 1;
  if (nextPosition === undefined) return previousPosition + 1;
  const middle = (previousPosition + nextPosition) / 2;
  return middle > previousPosition && middle < nextPosition ? middle : undefined;
}
