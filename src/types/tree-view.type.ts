/**
 * What a click on a `JtTreeView` node selects: nothing (`'none'`), one node (`'single'`, the
 * model is its key) or checkboxes (`'multiple'`, the model is the keys of the checked leaves).
 */
export type JtTreeSelectionMode = 'none' | 'single' | 'multiple';

/** A node's key: its `item-key` value. */
export type JtTreeKey = string | number;
