/**
 * Recursively transforms all leaf values of a nested object type to strings.
 * Used to enforce that translation schemas only contain string values at their leaves.
 */
type DeepLeafString<T> = T extends object
  ? { [K in keyof T]: DeepLeafString<T[K]> }
  : string;

/** Recursion depth limits for deep key extraction (index = remaining depth). */
type Prev = [never, 0, 1, 2, 3, 4];

/** Checks if a type is a plain object (not a function, array, or primitive). */
type IsPlainObject<T> = T extends readonly unknown[]
  ? false
  : T extends (...args: any[]) => any
    ? false
    : T extends object
      ? true
      : false;

/**
 * Recursively extracts all dot-notation keys from a nested object type.
 *
 * @template T - The object type to extract keys from.
 * @template D - Maximum recursion depth (default: 5).
 */
type DeepKeys<T, D extends number = 5> = [D] extends [never]
  ? never
  : IsPlainObject<T> extends true
    ? {
        [K in Extract<keyof T, string>]: IsPlainObject<T[K]> extends true
          ? K | `${K}.${DeepKeys<T[K], Prev[D]>}`
          : K;
      }[Extract<keyof T, string>]
    : never;

/**
 * Represents a translation schema where all leaf values are strings.
 * Used to enforce type safety across all locales.
 */
export type TranslationSchema<T> = DeepLeafString<T>;

/** Traverses a nested object by path segments; returns `undefined` if any key is missing. */
function deepGet(obj: unknown, path: string[]): unknown {
  let current = obj;
  for (const key of path) {
    if (typeof current !== "object" || current === null) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

/** Replaces `{key}` placeholders in a template string with corresponding values. */
function interpolate(template: string, values: Record<string, unknown>) {
  return Object.entries(values).reduce(
    (acc, [k, v]) => acc.replace(new RegExp(`\\{${k}\\}`, "g"), String(v)),
    template,
  );
}

/**
 * Initialize a type-safe translation system.
 *
 * @template Schema - Canonical translation schema, usually derived from the
 *   default language (e.g. English). All other locales must conform to it.
 * @template Langs - Tuple of supported language codes.
 *
 * @example
 * const en = { common: { ok: "OK" } };
 * type Schema = typeof en;
 * const vi: TranslationSchema<Schema> = { common: { ok: "Đồng ý" } };
 *
 * const { getTranslations } = initTranslations<Schema, ["en", "vi"]>({
 *   messages: { en, vi },
 * });
 *
 * getTranslations("en")("common.ok"); // "OK"
 */
export function initTranslations<
  Schema,
  const Langs extends readonly string[],
>(config: {
  /** Translation messages per locale. All locales must strictly follow the Schema structure. */
  messages: { [K in Langs[number]]: TranslationSchema<Schema> };
}) {
  type Language = Langs[number];
  type MessageKey = DeepKeys<Schema>;

  /** Create a locale-bound translation function. */
  function getTranslations(locale: Language) {
    /**
     * Translate a message key into a localized string.
     * Falls back to returning the key itself (with a dev warning) if missing.
     */
    return function translate<K extends MessageKey>(
      key: K,
      values?: Record<string, unknown>,
    ) {
      const translation = deepGet(config.messages[locale], key.split("."));

      if (typeof translation !== "string") {
        console.warn(`Missing translation: ${locale}.${key}`);

        return key;
      }

      return values ? interpolate(translation, values) : translation;
    };
  }

  return {
    /** Raw messages (mainly for debugging / tooling) */
    messages: config.messages,

    /** Factory for locale-bound translators */
    getTranslations,

    /** Type-only exports for external usage. */
    Language: null as unknown as Language,
    MessageKey: null as unknown as MessageKey,
  };
}
