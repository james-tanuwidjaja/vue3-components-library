/**
 * How `JtStatCard` formats a numeric `value`: grouped digits (`number`), the `createJt()` money
 * settings (`money`), a percentage (`percent`), or your own function.
 */
export type JtStatFormat = 'number' | 'money' | 'percent' | ((value: number) => string);
