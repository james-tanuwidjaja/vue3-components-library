import { inject, type InjectionKey, type Ref } from 'vue';

import type { LocationId } from './data';

/** The location picked in the header; App.vue provides it to every view. */
export const LOCATION_KEY: InjectionKey<Ref<LocationId>> = Symbol('warehouse-location');

/** The current warehouse location. Views read it once: App re-creates a view on a switch. */
export function useLocation(): Ref<LocationId> {
  const location = inject(LOCATION_KEY);
  if (!location) throw new Error('useLocation() needs the Warehouse App to provide a location.');
  return location;
}
