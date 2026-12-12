/** A row in a component's API (props/events/slots) table. */
export interface ApiRow {
  name: string;
  type: string;
  default?: string;
  description: string;
  /** Version this prop, event or slot ships in, e.g. '0.12.0'; shows "Unreleased" or "New in x.y". */
  since?: string;
}
