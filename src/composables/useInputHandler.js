// Handles all raw user input concerns:
// keystroke filtering, expression sanitisation, evaluation, and display formatting.

// Only these characters are allowed inside a numeric expression field.
const VALID_EXPRESSION = /^[0-9+\-*/().\s,]*$/;

/**
 * Blocks any keypress that cannot form part of a valid numeric expression.
 * Allows control keys (Backspace, Tab, arrows) through unconditionally.
 */
export function onKeyDown(event) {
  const isPrintable = event.key.length === 1;
  const isAllowed = VALID_EXPRESSION.test(event.key);

  if (isPrintable && !isAllowed) {
    event.preventDefault();
  }
}

/**
 * Strips thousands commas and removes leading zeros before evaluation.
 * e.g. "1,200,000" -> "1200000", "007" -> "7"
 */
function sanitizeExpression(expression) {
  return expression
    .replace(/,/g, "")
    .replace(/\b0+(\d+)/g, "$1")
    .trim();
}

/**
 * Safely evaluates a numeric expression string and returns the result.
 * Returns 0 for empty input, invalid expressions, negative results, or non-finite numbers.
 */
export function evaluateValue(rawString) {
  if (!rawString?.trim()) return 0;

  const expression = sanitizeExpression(rawString);

  try {
    // Use Function constructor with "use strict" to avoid global scope leakage
    const result = Number(Function(`"use strict"; return (${expression})`)());
    return Number.isFinite(result) && result > 0 ? result : 0;
  } catch {
    return 0;
  }
}

/**
 * Formats a plain number as a localised string with thousands separators.
 * e.g. 1200000 -> "1,200,000"
 */
function formatNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num.toLocaleString() : "0";
}

/**
 * Evaluates the expression in `item.value` and writes the formatted result
 * back to `item.value`. Called on input blur so the field displays cleanly.
 * Resets to "0" if the input is empty or invalid.
 */
export function calculateItemValue(item) {
  const raw = item.value?.trim?.() ?? "";

  if (!raw) {
    item.value = "0";
    return;
  }

  const expression = sanitizeExpression(raw);

  if (!VALID_EXPRESSION.test(expression)) {
    item.value = "0";
    return;
  }

  try {
    const result = Number(Function(`"use strict"; return (${expression})`)());

    if (!Number.isFinite(result) || result < 0) {
      item.value = "0";
      return;
    }

    item.value = formatNumber(result);
  } catch {
    item.value = "0";
  }
}
