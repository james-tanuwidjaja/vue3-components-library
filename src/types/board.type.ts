/** A column of a `JtKanban` board. */
export interface JtKanbanColumn {
  /** The value an item's `item-column` field holds when the item is in this column, e.g. `'todo'`. */
  value: string | number;
  /** Heading shown at the top of the column. */
  title: string;
  /**
   * Work-in-progress limit. The header shows `count/limit` and turns red when the column holds
   * more items; cards can still be dropped there.
   */
  limit?: number;
  /** Color of the dot next to the title: a theme color name or any CSS color. */
  color?: string;
}

/** Payload of `JtKanban`'s `move` event, emitted once when a card is dropped somewhere new. */
export interface JtKanbanMoveEvent {
  /** The moved item, with its column field already set to `to`. */
  item: any;
  /** The column value the item came from. */
  from: string | number;
  /** The column value the item went to (the same as `from` for a move within a column). */
  to: string | number;
  /** The item's position in its new column, from 0. */
  index: number;
}

/**
 * Decides whether an item may move from one column to another, e.g. to keep finished work out
 * of earlier columns. A column it returns `false` for doesn't accept the card.
 */
export type JtKanbanCanMove = (item: any, from: string | number, to: string | number) => boolean;

/** Payload of `JtSortableList`'s `move` event, emitted once when an item is dropped. */
export interface JtSortableMoveEvent {
  /** The moved item. */
  item: any;
  /** Its old position, from 0. */
  from: number;
  /** Its new position, from 0. */
  to: number;
}
