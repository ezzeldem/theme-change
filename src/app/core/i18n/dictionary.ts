import { ar } from './ar';

/** Turns the literal Arabic dictionary into a shape every language must match: same keys, string values. */
type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };

export type Dictionary = Widen<typeof ar>;

export type Language = 'ar' | 'en';

export type TranslationParams = Readonly<Record<string, string | number>>;
