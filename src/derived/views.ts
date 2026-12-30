import type { RowArrangement } from "@levkobe/c7one-dev/data";
import type { View } from "../data/data";
import { inPositionOrder } from "./positions";

export function defaultViewOf(databaseId: string): View {
  return {
    id: databaseId,
    databaseId,
    name: undefined,
    kind: undefined,
    groupColumnId: undefined,
    arrangement: {},
    position: 0,
  };
}

export function storedViewsOf(databaseId: string, views: readonly View[]): View[] {
  return inPositionOrder(views.filter((view) => view.databaseId === databaseId));
}

export function viewsOf(databaseId: string, views: readonly View[]): View[] {
  const storedViews = storedViewsOf(databaseId, views);
  return storedViews.length > 0 ? storedViews : [defaultViewOf(databaseId)];
}

export function withRedirectedColumns(
  { sort, filterByColumnId = {} }: RowArrangement,
  newIdByColumnId: ReadonlyMap<string, string>,
): RowArrangement {
  const sortedColumnId = sort && newIdByColumnId.get(sort.columnId);
  const redirectedFilters = Object.entries(filterByColumnId).flatMap(([columnId, filter]) => {
    const newColumnId = newIdByColumnId.get(columnId);
    return newColumnId ? [[newColumnId, filter] as const] : [];
  });
  return {
    ...(sortedColumnId && { sort: { ...sort, columnId: sortedColumnId } }),
    ...(redirectedFilters.length > 0 && { filterByColumnId: Object.fromEntries(redirectedFilters) }),
  };
}
