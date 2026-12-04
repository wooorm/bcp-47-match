/**
 * See <https://www.rfc-editor.org/rfc/rfc4647#section-3>
 * for more info on the algorithms.
 */

/**
 * @callback Check
 *   Check whether a range matches a tag.
 * @param {string} tag
 *   BCP 47 tag (lowercase).
 * @param {string} range
 *   RFC 4647 range (lowercase).
 * @returns {boolean}
 *   Whether the range matches the tag.
 */

/**
 * Match language tags to a list of simple ranges.
 *
 * Searches for matches between the first range and all tags,
 * and continues with further ranges.
 * Returns a list of matching tags in the order they matched.
 *
 * @param {Array<string> | string} tags
 *   List of BCP 47 tags.
 * @param {Array<string> | string | null | undefined} [ranges='*']
 *   List of RFC 4647 basic ranges
 *   (aka, matching `/^(\*|[a-z]{1,8}(-[a-z0-9]{1,8})*)$/i`).
 * @returns {Array<string>}
 *   Possibly empty list of matching tags in the order they matched.
 */
export function basicFilter(tags, ranges) {
  return match(
    tags,
    ranges === null || ranges === undefined ? '*' : ranges,
    basic,
    false
  )
}

/**
 * Match language tags to a list of extended ranges.
 *
 * Searches for matches between the first range and all tags,
 * and continues with further ranges.
 * Returns a list of matching tags in the order they matched.
 *
 * @param {Array<string> | string} tags
 *   List of BCP 47 tags.
 * @param {Array<string> | string | null | undefined} [ranges='*']
 *   List of RFC 4647 extended ranges
 *   (aka, matching `/^(\*|[a-z]{1,8})(-(\*|[a-z0-9]{1,8}))*$/i`).
 * @returns {Array<string>}
 *   Possibly empty list of matching tags in the order they matched.
 */
export function extendedFilter(tags, ranges) {
  return match(
    tags,
    ranges === null || ranges === undefined ? '*' : ranges,
    extended,
    false
  )
}

/**
 * Find the best language tag that matches a list of ranges.
 *
 * Searches for a match between the first range and all tags,
 * and continues with further ranges.
 * Returns the first match, if any.
 *
 * @param {Array<string> | string} tags
 *   List of BCP 47 tags.
 * @param {Array<string> | string} ranges
 *   List of RFC 4647 basic ranges
 *   (`*` is ignored).
 * @returns {string | undefined}
 *   First matching tag in `tags`,
 *   or `undefined` when nothing matched.
 */
export function lookup(tags, ranges) {
  return match(tags, ranges, best, true)[0]
}

/**
 * Match tags against ranges.
 *
 * Iterates over ranges, and for each range, over the tags not yet matched.
 * That way, earlier ranges matching any tag have precedence over later ranges.
 *
 * @param {Array<string> | string} tags
 *   List of BCP 47 tags.
 * @param {Array<string> | string} ranges
 *   List of RFC 4647 ranges.
 * @param {Check} check
 *   Check whether a range matches a tag.
 * @param {boolean} first
 *   Whether to stop at the first match and ignore wildcards (lookup).
 * @returns {Array<string>}
 *   Matching tags in the order they matched.
 */
function match(tags, ranges, check, first) {
  let left = cast(tags, 'tag')
  const right = cast(ranges, 'range')
  /** @type {Array<string>} */
  const matches = []
  let rightIndex = -1

  while (++rightIndex < right.length) {
    const range = right[rightIndex].toLowerCase()

    // Ignore wildcards in lookup mode.
    if (first && range === '*') continue

    let leftIndex = -1
    /** @type {Array<string>} */
    const next = []

    while (++leftIndex < left.length) {
      if (check(left[leftIndex].toLowerCase(), range)) {
        // Exit if this is a lookup and we have a match.
        if (first) return [left[leftIndex]]

        matches.push(left[leftIndex])
      } else {
        next.push(left[leftIndex])
      }
    }

    left = next
  }

  return matches
}

/**
 * Basic Filtering (Section 3.3.1) matches a language priority list consisting
 * of basic language ranges (Section 2.1) to sets of language tags.
 *
 * @type {Check}
 */
function basic(tag, range) {
  return range === '*' || tag === range || tag.startsWith(range + '-')
}

/**
 * Extended Filtering (Section 3.3.2) matches a language priority list
 * consisting of extended language ranges (Section 2.2) to sets of language
 * tags.
 *
 * @type {Check}
 */
function extended(tag, range) {
  // 3.3.2.1
  const left = tag.split('-')
  const right = range.split('-')
  let leftIndex = 0
  let rightIndex = 0

  // 3.3.2.2
  if (right[rightIndex] !== '*' && left[leftIndex] !== right[rightIndex]) {
    return false
  }

  leftIndex++
  rightIndex++

  // 3.3.2.3
  while (rightIndex < right.length) {
    // 3.3.2.3.A
    if (right[rightIndex] === '*') {
      rightIndex++
      continue
    }

    // 3.3.2.3.B
    if (!left[leftIndex]) return false

    // 3.3.2.3.C
    if (left[leftIndex] === right[rightIndex]) {
      leftIndex++
      rightIndex++
      continue
    }

    // 3.3.2.3.D
    if (left[leftIndex].length === 1) return false

    // 3.3.2.3.E
    leftIndex++
  }

  // 3.3.2.4
  return true
}

/**
 * Lookup (Section 3.4) matches a language priority list consisting of basic
 * language ranges to sets of language tags to find the one exact language tag
 * that best matches the range.
 *
 * @type {Check}
 */
function best(tag, range) {
  let right = range

  while (true) {
    if (right === '*' || tag === right) return true

    let index = right.lastIndexOf('-')

    if (index < 0) return false

    if (right.charAt(index - 2) === '-') index -= 2

    right = right.slice(0, index)
  }
}

/**
 * Validate tags or ranges, and cast them to arrays.
 *
 * @param {Array<string> | string} values
 *   Tags or ranges.
 * @param {string} name
 *   Kind of value (used in errors).
 * @returns {Array<string>}
 *   List of values.
 */
function cast(values, name) {
  if (typeof values === 'string') {
    if (values) return [values]
  } else if (Array.isArray(values)) {
    let index = -1

    while (++index < values.length) {
      const value = values[index]

      if (typeof value !== 'string' || !value) {
        throw new Error(
          'Unexpected ' +
            describe(name, value) +
            ' at index ' +
            index +
            ', expected non-empty string'
        )
      }
    }

    return values
  }

  throw new Error(
    'Unexpected ' +
      describe(name, values) +
      ', expected non-empty string or list of strings'
  )
}

/**
 * Describe a bad value for an error message.
 *
 * @param {string} name
 *   Kind.
 * @param {unknown} value
 *   Value that was passed.
 * @returns {string}
 *   Description.
 */
function describe(name, value) {
  return value === '' ? 'empty ' + name : name + ' `' + String(value) + '`'
}
