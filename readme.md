<!--lint disable no-html-->

# bcp-47-match

[![Build][badge-build-image]][badge-build-url]
[![Coverage][badge-coverage-image]][badge-coverage-url]
[![Downloads][badge-downloads-image]][badge-downloads-url]
[![Size][badge-size-image]][badge-size-url]

Match [BCP 47][rfc-editor-bcp-47] language tags with language ranges per
[RFC 4647][rfc-editor-rfc-4647].

## Contents

* [What is this?](#what-is-this)
* [When should I use this?](#when-should-i-use-this)
* [Install](#install)
* [Use](#use)
* [API](#api)
  * [`basicFilter(tags[, ranges])`](#basicfiltertags-ranges)
  * [`extendedFilter(tags[, ranges])`](#extendedfiltertags-ranges)
  * [`lookup(tags[, ranges])`](#lookuptags-ranges)
* [Compatibility](#compatibility)
* [Security](#security)
* [Related](#related)
* [Contribute](#contribute)
* [License](#license)

## What is this?

This package can match BCP 47 language tags with “language ranges”,
per RFC 4647.
This is done by the `:lang()` pseudo class in CSS,
the `Accept-Language` HTTP header,
and a few other places.

## When should I use this?

You can use this package if you want to choose a certain document based on
language tags.

## Install

This package is [ESM only][github-gist-esm].
In Node.js (version 22+),
install with [npm][npmjs-install]:

```sh
npm install bcp-47-match
```

In browsers with [`esm.sh`][esmsh]:

```html
<script type="module">
  import {basicFilter, extendedFilter, lookup} from 'https://esm.sh/bcp-47-match@3?bundle'
</script>
```

## Use

```js
import {basicFilter, extendedFilter, lookup} from 'bcp-47-match'

const tags = ['en-GB', 'de-CH', 'en', 'de']

console.log(basicFilter(tags, '*')) // => [ 'en-GB', 'de-CH', 'en', 'de' ]
console.log(basicFilter(tags, 'en')) // => [ 'en-GB', 'en' ]
console.log(basicFilter(tags, 'en-GB')) // => [ 'en-GB' ]
console.log(basicFilter(tags, ['en-GB', 'en'])) // => [ 'en-GB', 'en' ]
console.log(basicFilter(tags, 'jp')) // => []

console.log(extendedFilter(tags, '*')) // => [ 'en-GB', 'de-CH', 'en', 'de' ]
console.log(extendedFilter(tags, 'en')) // => [ 'en-GB', 'en' ]
console.log(extendedFilter(tags, 'en-GB')) // => [ 'en-GB' ]
console.log(extendedFilter(tags, '*-GB')) // => [ 'en-GB' ]
console.log(extendedFilter(tags, ['en-GB', 'en'])) // => [ 'en-GB', 'en' ]
console.log(extendedFilter(tags, 'jp')) // => []

console.log(lookup(tags, 'en')) // => 'en'
console.log(lookup(tags, 'en-GB')) // => 'en-GB'
console.log(lookup(tags, ['en-GB', 'en'])) // => 'en-GB'
console.log(lookup(tags, ['en', 'en-GB'])) // => 'en'
console.log(lookup(tags, 'jp')) // => undefined
```

## API

This package exports the identifiers
[`basicFilter`][api-basic-filter],
[`extendedFilter`][api-extended-filter], and
[`lookup`][api-lookup].
There is no default export.
It exports no [TypeScript][] types.

### `basicFilter(tags[, ranges])`

Match language tags to a list of simple ranges.

> 👉 **Note**:
> see [RFC 4647 § 3.3.1][rfc-editor-rfc-4647-basic-filtering].

Searches for matches between the first range and all tags,
and continues with further ranges.
Returns a list of matching tags in the order they matched.

<details><summary>View matching table</summary>

| Basic Filter | `*` | `de` | `de-CH` | `de-DE` | `de-*-DE` | `*-CH` |
| - | - | - | - | - | - | - |
| `de` | ✔︎ | ✔︎ | | | | |
| `de-CH` | ✔︎ | ✔︎ | ✔︎ | | | |
| `de-CH-1996` | ✔︎ | ✔︎ | ✔︎ | | | |
| `de-DE` | ✔︎ | ✔︎ | | ✔︎ | | |
| `de-DE-1996` | ✔︎ | ✔︎ | | ✔︎ | | |
| `de-DE-x-goethe` | ✔︎ | ✔︎ | | ✔︎ | | |
| `de-Deva` | ✔︎ | ✔︎ | | | | |
| `de-Deva-DE` | ✔︎ | ✔︎ | | | | |
| `de-Latf-DE` | ✔︎ | ✔︎ | | | | |
| `de-Latn-DE` | ✔︎ | ✔︎ | | | | |
| `de-Latn-DE-1996` | ✔︎ | ✔︎ | | | | |
| `de-x-DE` | ✔︎ | ✔︎ | | | | |
| `en` | ✔︎ | | | | | |
| `en-GB` | ✔︎ | | | | | |
| `zh` | ✔︎ | | | | | |
| `zh-Hans` | ✔︎ | | | | | |
| `zh-Hant` | ✔︎ | | | | | |

</details>

###### Parameters

* `tags` (`Array<string>` or `string`)
  — list of BCP 47 tags
* `ranges` (`Array<string>` or `string`, default: `'*'`)
  — list of RFC 4647 [basic ranges][rfc-editor-rfc-4647-basic-range]
  (aka, matching `/^(\*|[a-z]{1,8}(-[a-z0-9]{1,8})*)$/i`)

###### Returns

Possibly empty list of matching tags in the order they matched
(`Array<string>`).

### `extendedFilter(tags[, ranges])`

Match language tags to a list of extended ranges.

> 👉 **Note**:
> see [RFC 4647 § 3.3.2][rfc-editor-rfc-4647-extended-filtering].

Searches for matches between the first range and all tags,
and continues with further ranges.
Returns a list of matching tags in the order they matched.

<details><summary>View matching table</summary>

| Extended Filter | `*` | `de` | `de-CH` | `de-DE` | `de-*-DE` | `*-CH` |
| - | - | - | - | - | - | - |
| `de` | ✔︎ | ✔︎ | | | | |
| `de-CH` | ✔︎ | ✔︎ | ✔︎ | | | ✔︎ |
| `de-CH-1996` | ✔︎ | ✔︎ | ✔︎ | | | ✔︎ |
| `de-DE` | ✔︎ | ✔︎ | | ✔︎ | ✔︎ | |
| `de-DE-1996` | ✔︎ | ✔︎ | | ✔︎ | ✔︎ | |
| `de-DE-x-goethe` | ✔︎ | ✔︎ | | ✔︎ | ✔︎ | |
| `de-Deva` | ✔︎ | ✔︎ | | | | |
| `de-Deva-DE` | ✔︎ | ✔︎ | | ✔︎ | ✔︎ | |
| `de-Latf-DE` | ✔︎ | ✔︎ | | ✔︎ | ✔︎ | |
| `de-Latn-DE` | ✔︎ | ✔︎ | | ✔︎ | ✔︎ | |
| `de-Latn-DE-1996` | ✔︎ | ✔︎ | | ✔︎ | ✔︎ | |
| `de-x-DE` | ✔︎ | ✔︎ | | | | |
| `en` | ✔︎ | | | | | |
| `en-GB` | ✔︎ | | | | | |
| `zh` | ✔︎ | | | | | |
| `zh-Hans` | ✔︎ | | | | | |
| `zh-Hant` | ✔︎ | | | | | |

</details>

###### Parameters

* `tags` (`Array<string>` or `string`)
  — list of BCP 47 tags
* `ranges` (`Array<string>` or `string`, default: `'*'`)
  — list of RFC 4647 [extended ranges][rfc-editor-rfc-4647-extended-range]
  (aka, matching `/^(\*|[a-z]{1,8})(-(\*|[a-z0-9]{1,8}))*$/i`)

###### Returns

Possibly empty list of matching tags in the order they matched
(`Array<string>`).

### `lookup(tags[, ranges])`

Find the best language tag that matches a list of ranges.

> 👉 **Note**:
> see [RFC 4647 § 3.4][rfc-editor-rfc-4647-lookup].

Searches for a match between the first range and all tags,
and continues with further ranges.
Returns the first match, if any.

<details><summary>View matching table</summary>

| Lookup | `*` | `de` | `de-CH` | `de-DE` | `de-*-DE` | `*-CH` |
| - | - | - | - | - | - | - |
| `de` | | ✔︎︎ | ✔︎︎ | ✔︎ | ✔︎ | ✔︎ |
| `de-CH` | | | ✔︎ | | | ✔︎ |
| `de-CH-1996` | | | | | | ✔︎ |
| `de-DE` | | | | ✔︎ | | ✔︎ |
| `de-DE-1996` | | | | | | ✔︎ |
| `de-DE-x-goethe` | | | | | | ✔︎ |
| `de-Deva` | | | | | | ✔︎ |
| `de-Deva-DE` | | | | | | ✔︎ |
| `de-Latf-DE` | | | | | | ✔︎ |
| `de-Latn-DE` | | | | | | ✔︎ |
| `de-Latn-DE-1996` | | | | | | ✔︎ |
| `de-x-DE` | | | | | | ✔︎ |
| `en` | | | | | | ✔︎ |
| `en-GB` | | | | | | ✔︎ |
| `zh` | | | | | | ✔︎ |
| `zh-Hans` | | | | | | ✔︎ |
| `zh-Hant` | | | | | | ✔︎ |

</details>

###### Parameters

* `tags` (`Array<string>` or `string`)
  — list of BCP 47 tags
* `ranges` (`Array<string>` or `string`, optional)
  — list of RFC 4647 [basic ranges][rfc-editor-rfc-4647-basic-range]
  (`*` is ignored)

###### Returns

First matching tag in `tags` (`string`),
or `undefined` when nothing matched.

## Compatibility

This package is compatible with maintained versions of Node.js.

When we cut a new major release,
we drop support for unmaintained versions of Node.
This means we try to keep the current release line,
`bcp-47-match@3`,
compatible with Node.js 22.

## Security

This package is safe.

## Related

* [`wooorm/bcp-47`][github-bcp-47]
  — parse and serialize BCP 47 language tags
* [`wooorm/bcp-47-normalize`][github-bcp-47-normalize]
  — normalize, canonicalize, and format BCP 47 tags
* [`wooorm/iso-3166`][github-iso-3166]
  — ISO 3166 codes
* [`wooorm/iso-639-2`][github-iso-639-2]
  — ISO 639-2 codes
* [`wooorm/iso-639-3`][github-iso-639-3]
  — ISO 639-3 codes
* [`wooorm/iso-15924`][github-iso-15924]
  — ISO 15924 codes
* [`wooorm/un-m49`][github-un-m49]
  — UN M49 codes

## Contribute

Yes please!
See [How to Contribute to Open Source][opensource-guide-contribute].

## License

[MIT][file-license] © [Titus Wormer][wooorm]

<!-- Definitions -->

[api-basic-filter]: #basicfiltertags-ranges

[api-extended-filter]: #extendedfiltertags-ranges

[api-lookup]: #lookuptags-ranges

[badge-build-image]: https://github.com/wooorm/bcp-47-match/workflows/main/badge.svg

[badge-build-url]: https://github.com/wooorm/bcp-47-match/actions

[badge-coverage-image]: https://img.shields.io/codecov/c/github/wooorm/bcp-47-match.svg

[badge-coverage-url]: https://codecov.io/github/wooorm/bcp-47-match

[badge-downloads-image]: https://img.shields.io/npm/dm/bcp-47-match.svg

[badge-downloads-url]: https://www.npmjs.com/package/bcp-47-match

[badge-size-image]: https://img.shields.io/bundlejs/size/bcp-47-match

[badge-size-url]: https://bundlejs.com/?q=bcp-47-match

[esmsh]: https://esm.sh

[file-license]: license

[github-bcp-47]: https://github.com/wooorm/bcp-47

[github-bcp-47-normalize]: https://github.com/wooorm/bcp-47-normalize

[github-gist-esm]: https://gist.github.com/sindresorhus/a39789f98801d908bbc7ff3ecc99d99c

[github-iso-15924]: https://github.com/wooorm/iso-15924

[github-iso-3166]: https://github.com/wooorm/iso-3166

[github-iso-639-2]: https://github.com/wooorm/iso-639-2

[github-iso-639-3]: https://github.com/wooorm/iso-639-3

[github-un-m49]: https://github.com/wooorm/un-m49

[npmjs-install]: https://docs.npmjs.com/cli/install

[opensource-guide-contribute]: https://opensource.guide/how-to-contribute/

[rfc-editor-bcp-47]: https://www.rfc-editor.org/info/bcp47/

[rfc-editor-rfc-4647]: https://www.rfc-editor.org/rfc/rfc4647

[rfc-editor-rfc-4647-basic-filtering]: https://www.rfc-editor.org/rfc/rfc4647#section-3.3.1

[rfc-editor-rfc-4647-basic-range]: https://www.rfc-editor.org/rfc/rfc4647#section-2.1

[rfc-editor-rfc-4647-extended-filtering]: https://www.rfc-editor.org/rfc/rfc4647#section-3.3.2

[rfc-editor-rfc-4647-extended-range]: https://www.rfc-editor.org/rfc/rfc4647#section-2.2

[rfc-editor-rfc-4647-lookup]: https://www.rfc-editor.org/rfc/rfc4647#section-3.4

[typescript]: https://www.typescriptlang.org

[wooorm]: https://wooorm.com
