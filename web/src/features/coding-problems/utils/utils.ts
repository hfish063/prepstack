import type { ProgrammingLanguageRead } from "@/lib/api/generated"

const PREFERRED_LANGUAGE_NAME = "Python"

/**
 * Helper function to pick the language the editor opens with. Shared by the
 * technical route loader (to prefetch its template) and the EditorPanel.
 *
 * @param languages the languages supported by a coding problem
 * @returns the preferred language if supported, otherwise the first supported language.
 */
export function getPreferredLanguage(languages: ProgrammingLanguageRead[]) {
  return (
    languages.find((language) => language.name === PREFERRED_LANGUAGE_NAME) ??
    languages[0]
  )
}

/**
 * Formats a test case value as compact JSON, placing each row of a 2D array
 * on its own line so grids and nested results stay readable.
 *
 * @param value an input parameter, expected output, or candidate output
 * @returns the formatted value, to be rendered with whitespace preserved
 */
export function formatValue(value: unknown): string {
  if (Array.isArray(value) && value.some(Array.isArray)) {
    const rows = value.map((row) => `  ${JSON.stringify(row)}`)
    return `[\n${rows.join(",\n")}\n]`
  }

  return JSON.stringify(value)
}

/**
 * Formats test case input with each parameter on its own line, e.g. `nums = [2,7,11,15]`.
 *
 * @param input the test case input, keyed by parameter name
 * @returns the formatted input, to be rendered with whitespace preserved
 */
export function formatInput(input: Record<string, unknown>): string {
  return Object.entries(input)
    .map(([name, value]) => `${name} = ${formatValue(value)}`)
    .join("\n")
}
