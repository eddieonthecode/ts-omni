/**
 * Extracts only string keys from a type, discarding non-string keys.
 *
 * @template T - The type to extract string keys from.
 * @returns The original string type if T is a string, otherwise `never`.
 */
type StringKey<T> = T extends string ? T : never;

/**
 * Recursively transforms all leaf values of a nested object type to strings.
 * Used to enforce that translation schemas only contain string values at their leaves.
 *
 * @template T - The type to transform.
 * @returns A type with the same structure but all leaf values replaced with `string`.
 */
type DeepLeafString<T> = T extends object
  ? { [K in keyof T]: DeepLeafString<T[K]> }
  : string;

/**
 * Concatenates two dot-separated path segments.
 *
 * @template K - The parent path segment (must be a string).
 * @template P - The child path segment (must be a string).
 * @returns The concatenated path `${K}.${P}`, or `never` if either input is not a string.
 */
type Join<K, P> = K extends string
  ? P extends string
    ? `${K}.${P}`
    : never
  : never;

/**
 * Tuple representing recursion depth limits for deep key extraction.
 * Each index corresponds to a depth level, with `never` as the terminal case.
 */
type Prev = [never, 0, 1, 2, 3, 4, 5, 6, 7, 8];

/**
 * Checks if a type is a plain object (not a function, array, or primitive).
 *
 * @template T - The type to check.
 * @returns `true` if T is a plain object, `false` otherwise.
 */
type IsPlainObject<T> = T extends object
  ? T extends () => void
    ? false
    : T extends readonly unknown[]
      ? false
      : true
  : false;

/**
 * Recursively extracts all dot-notation keys from a nested object type.
 * Supports up to 8 levels of nesting by default.
 *
 * @template T - The object type to extract keys from.
 * @template D - Maximum recursion depth (default: 8).
 * @returns A union of all dot-notation path strings.
 */
type DeepKeys<T, D extends number = 8> = [D] extends [never]
  ? never
  : IsPlainObject<T> extends true
    ? {
        [K in Extract<keyof T, string>]: IsPlainObject<T[K]> extends true
          ? K | Join<K, DeepKeys<T[K], Prev[D]>>
          : K;
      }[Extract<keyof T, string>]
    : never;

/**
 * Represents a translation schema where all leaf values are strings.
 * Used to enforce type safety across all locales.
 *
 * @template T - The schema type to validate.
 * @returns A type with the same structure but all leaf values as `string`.
 */
export type TranslationSchema<T> = DeepLeafString<T>;

/**
 * Traverses a nested object by path segments.
 * Returns `undefined` if any key in the path is missing.
 *
 * @param obj - The root object to traverse.
 * @param path - An array of keys representing the path to the target value.
 * @returns The value at the specified path, or `undefined` if not found.
 */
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

/**
 * Replaces `{key}` placeholders in a template string with corresponding values.
 *
 * @param template - The template string containing `{key}` placeholders.
 * @param values - An object mapping placeholder keys to replacement values.
 * @returns The interpolated string with all placeholders replaced.
 */
function interpolate(template: string, values: Record<string, unknown>) {
  return Object.entries(values).reduce(
    (acc, [k, v]) => acc.replace(new RegExp(`\\{${k}\\}`, "g"), String(v)),
    template,
  );
}

/**
 * Initialize a type-safe translation system.
 *
 * @template Schema
 *   Canonical translation schema, usually derived from the default language
 *   (e.g. English). All other locales must conform to this structure.
 *
 * @template Langs
 *   Tuple of supported language codes.
 *
 * @example
 * // Define the schema explicitly
 * type Schema = {
 *   common: {
 *     ok: string;
 *   };
 * };
 *
 * const en: Schema = { common: { ok: "OK" } };
 * const vi: Schema = { common: { ok: "Đồng ý" } };
 *
 * // Or derive the schema from the default locale (recommended)
 * const en = { common: { ok: "OK" } };
 * type Schema = typeof en;
 *
 * const vi : TranslationSchema<Schema> = { common: { ok: "Đồng ý" } };
 *
 * const { getTranslations } = initTranslations<Schema, ["en", "vi"]>({
 *   messages: {
 *     en,
 *     vi,
 *   },
 * });
 *
 * getTranslations("en")("common.ok"); // "OK"
 * getTranslations("vi")("common.ok"); // "Đồng ý"
 */
export function initTranslations<
  Schema,
  const Langs extends readonly string[],
>(config: {
  /**
   * Translation messages per locale.
   * All locales must strictly follow the Schema structure.
   *
   * @example
   * {
   *   en: { common: { ok: "OK" } },
   *   vi: { common: { ok: "Đồng ý" } }
   * }
   */
  messages: { [K in Langs[number]]: TranslationSchema<Schema> };
}) {
  type Language = Langs[number];
  type MessageKey = StringKey<DeepKeys<Schema>>;

  /**
   * Create a locale-bound translation function.
   *
   * @param locale
   *   One of the supported languages.
   *
   * @returns
   *   A translate function scoped to the given locale.
   *
   * @example
   * const t = getTranslations("en");
   *
   * t("common.ok"); // "OK"
   * t("auth.login.title"); // "Sign in"
   */
  function getTranslations(locale: Language) {
    /**
     * Translate a message key into a localized string.
     *
     * @param key
     *   Dot-notation translation key (type-safe).
     *
     * @param values
     *   Optional interpolation values.
     *
     * @returns
     *   Localized string, or the key itself if missing.
     *
     * @example
     * t("auth.login.welcome", { name: "Eddie" });
     * // → "Welcome, Eddie"
     *
     * @example
     * t("common.ok");
     * // → "OK"
     * @example
     * t("missing.key");
     * // Dev warning + returns "missing.key"
     */
    return function translate<K extends MessageKey & string>(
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

    /**
     * Type-only exports for external usage.
     */
    Language: null as unknown as Language,
    MessageKey: null as unknown as MessageKey,
  };
}
