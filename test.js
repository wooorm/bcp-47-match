import assert from 'node:assert/strict'
import test from 'node:test'
import {basicFilter, extendedFilter, lookup} from 'bcp-47-match'

test('core', async function (t) {
  await t.test('should expose the public api', async function () {
    assert.deepEqual(Object.keys(await import('bcp-47-match')), [
      'basicFilter',
      'extendedFilter',
      'lookup'
    ])
  })
})

test('basicFilter', async function (t) {
  await t.test('input', async function (t) {
    await t.test('should throw w/o `tags`', async function () {
      assert.throws(function () {
        // @ts-expect-error: test runtime behavior.
        basicFilter()
      }, /^Error: Unexpected tag `undefined`, expected non-empty string or list of strings$/)
    })

    await t.test('should throw w/ an empty string', async function () {
      assert.throws(function () {
        basicFilter('')
      }, /^Error: Unexpected empty tag, expected non-empty string or list of strings$/)
    })

    await t.test('should throw w/ an empty string range', async function () {
      assert.throws(function () {
        basicFilter('de', '')
      }, /^Error: Unexpected empty range, expected non-empty string or list of strings$/)
    })

    await t.test('should throw w/ a non-string', async function () {
      assert.throws(function () {
        // @ts-expect-error: test runtime behavior.
        basicFilter(1)
      }, /^Error: Unexpected tag `1`, expected non-empty string or list of strings$/)
    })

    await t.test(
      'should throw w/ an empty string in a list',
      async function () {
        assert.throws(function () {
          basicFilter('de', ['de', ''])
        }, /^Error: Unexpected empty range at index 1, expected non-empty string$/)
      }
    )

    await t.test('should support an empty list', async function () {
      assert.deepEqual(basicFilter([], 'de'), [])
    })

    await t.test('should support a tag', async function () {
      assert.deepEqual(basicFilter('de', 'de'), ['de'])
    })
  })

  await t.test('wildcard', async function (t) {
    await t.test('should default to `*` w/o `ranges`', async function () {
      assert.deepEqual(basicFilter('de-de'), ['de-de'])
    })

    await t.test('should match all tags w/ `*`', async function () {
      assert.deepEqual(
        basicFilter(
          ['de-de', 'de-DE', 'de-DE-1996', 'de-Deva', 'de-Latn-DE'],
          '*'
        ),
        ['de-de', 'de-DE', 'de-DE-1996', 'de-Deva', 'de-Latn-DE']
      )
    })
  })

  await t.test('matching', async function (t) {
    await t.test(
      'should match tags equal to a range, case-insensitively',
      async function () {
        assert.deepEqual(basicFilter(['de', 'DE', 'en'], 'de'), ['de', 'DE'])
      }
    )

    await t.test(
      'should match tags starting with a range and `-`, case-insensitively',
      async function () {
        assert.deepEqual(
          basicFilter(
            ['de-DE', 'DE-DE', 'de-DE-1996', 'de-CH-1996'],
            ['de-de', 'de-CH']
          ),
          ['de-DE', 'DE-DE', 'de-DE-1996', 'de-CH-1996']
        )
      }
    )

    await t.test(
      'should match tags w/ a range in another case',
      async function () {
        assert.deepEqual(basicFilter('de-de', 'de-DE'), ['de-de'])
      }
    )

    await t.test(
      'should not match tags w/ other subtags in between',
      async function () {
        assert.deepEqual(basicFilter(['de-Deva', 'de-Latn-DE'], 'de-de'), [])
      }
    )

    await t.test('should not match tags w/ other languages', async function () {
      assert.deepEqual(basicFilter(['en', 'nb'], ['de', 'de-de', 'no']), [])
    })

    await t.test('should not match tags w/ other regions', async function () {
      assert.deepEqual(basicFilter('zh-Hans', 'zh-CN'), [])
    })

    await t.test(
      'should not match a range in the middle of a tag',
      async function () {
        assert.deepEqual(
          basicFilter(['en-de-x', 'sgn-DE', 'zh-Hant-TW'], ['de', 'hant-tw']),
          []
        )
      }
    )
  })

  await t.test('order', async function (t) {
    await t.test('should keep the order of tags', async function () {
      assert.deepEqual(basicFilter(['de-de', 'de', 'en-GB', 'en'], 'en'), [
        'en-GB',
        'en'
      ])
    })

    await t.test(
      'should return matches of earlier ranges first',
      async function () {
        assert.deepEqual(
          basicFilter(['de-de', 'de', 'en-GB', 'en'], ['en', 'de']),
          ['en-GB', 'en', 'de-de', 'de']
        )
      }
    )

    await t.test(
      'should return matches of earlier ranges first (more specific)',
      async function () {
        assert.deepEqual(
          basicFilter(['de-de', 'de', 'en-GB', 'en'], ['en-gb', 'de-de']),
          ['en-GB', 'de-de']
        )
      }
    )

    await t.test('should return each tag once', async function () {
      assert.deepEqual(
        basicFilter(['de-de', 'de', 'en-GB', 'en'], ['de-de', 'de']),
        ['de-de', 'de']
      )
    })
  })
})

test('extendedFilter', async function (t) {
  await t.test('input', async function (t) {
    await t.test('should throw w/o `tags`', async function () {
      assert.throws(function () {
        // @ts-expect-error: test runtime behavior.
        extendedFilter()
      }, /^Error: Unexpected tag `undefined`, expected non-empty string or list of strings$/)
    })

    await t.test('should throw w/ an empty string', async function () {
      assert.throws(function () {
        extendedFilter('')
      }, /^Error: Unexpected empty tag, expected non-empty string or list of strings$/)
    })

    await t.test('should throw w/ an empty string range', async function () {
      assert.throws(function () {
        extendedFilter('de', '')
      }, /^Error: Unexpected empty range, expected non-empty string or list of strings$/)
    })

    await t.test('should throw w/ a non-string', async function () {
      assert.throws(function () {
        // @ts-expect-error: test runtime behavior.
        extendedFilter(1)
      }, /^Error: Unexpected tag `1`, expected non-empty string or list of strings$/)
    })

    await t.test('should support a tag', async function () {
      assert.deepEqual(extendedFilter('de-DE', 'de-DE'), ['de-DE'])
    })
  })

  await t.test('wildcard', async function (t) {
    await t.test('should default to `*` w/o `ranges`', async function () {
      assert.deepEqual(extendedFilter('de-de'), ['de-de'])
    })

    await t.test('should match all tags w/ `*`', async function () {
      const tags = [
        'de-de',
        'de-DE',
        'de-Latn-DE',
        'de-Latf-DE',
        'de-DE-x-goethe',
        'de-Latn-DE-1996',
        'de-Deva-DE',
        'de',
        'de-x-DE',
        'de-Deva'
      ]
      assert.deepEqual(extendedFilter(tags, '*'), tags)
    })

    await t.test(
      'should match any subtag w/ `*` in a range',
      async function () {
        assert.deepEqual(
          extendedFilter(
            [
              'de-DE',
              'de-de',
              'de-Latn-DE',
              'de-Latf-DE',
              'de-DE-x-goethe',
              'de-Latn-DE-1996',
              'de-Deva-DE'
            ],
            'de-*-DE'
          ),
          [
            'de-DE',
            'de-de',
            'de-Latn-DE',
            'de-Latf-DE',
            'de-DE-x-goethe',
            'de-Latn-DE-1996',
            'de-Deva-DE'
          ]
        )
      }
    )

    await t.test(
      'should not match missing subtags w/ `*` in a range',
      async function () {
        assert.deepEqual(
          extendedFilter(['de', 'de-x-DE', 'de-Deva'], 'de-*-DE'),
          []
        )
      }
    )
  })

  await t.test('matching', async function (t) {
    await t.test(
      'should match tags w/ the subtags of a range, case-insensitively',
      async function () {
        assert.deepEqual(
          extendedFilter(['de-DE', 'de-de', 'de-CH-1996'], ['de-DE', 'de-CH']),
          ['de-DE', 'de-de', 'de-CH-1996']
        )
      }
    )

    await t.test(
      'should match tags w/ other subtags in between',
      async function () {
        assert.deepEqual(
          extendedFilter(
            [
              'de-Latn-DE',
              'de-Latf-DE',
              'de-DE-x-goethe',
              'de-Latn-DE-1996',
              'de-Deva-DE'
            ],
            'de-DE'
          ),
          [
            'de-Latn-DE',
            'de-Latf-DE',
            'de-DE-x-goethe',
            'de-Latn-DE-1996',
            'de-Deva-DE'
          ]
        )
      }
    )

    await t.test(
      'should not match tags w/o a subtag of a range',
      async function () {
        assert.deepEqual(extendedFilter(['de', 'de-Deva'], 'de-DE'), [])
      }
    )

    await t.test('should not match across a singleton', async function () {
      assert.deepEqual(extendedFilter('de-x-DE', 'de-DE'), [])
    })

    await t.test('should not match tags w/ other languages', async function () {
      assert.deepEqual(extendedFilter(['en', 'nb'], ['de', 'de-de', 'no']), [])
    })

    await t.test('should not match tags w/ other regions', async function () {
      assert.deepEqual(extendedFilter('zh-Hans', 'zh-CN'), [])
    })
  })

  await t.test('order', async function (t) {
    await t.test('should keep the order of tags', async function () {
      assert.deepEqual(
        extendedFilter(
          ['de', 'de-de', 'de-DE-x-goethe', 'de-Deva', 'de-Deva-DE', 'de-x-DE'],
          'de-*-DE'
        ),
        ['de-de', 'de-DE-x-goethe', 'de-Deva-DE']
      )
    })

    await t.test(
      'should return matches of earlier ranges first',
      async function () {
        assert.deepEqual(
          extendedFilter(['de-de', 'de', 'en-GB', 'en'], ['en', 'de']),
          ['en-GB', 'en', 'de-de', 'de']
        )
      }
    )

    await t.test(
      'should return matches of earlier ranges first (more specific)',
      async function () {
        assert.deepEqual(
          extendedFilter(['de-de', 'de', 'en-GB', 'en'], ['en-gb', 'de-de']),
          ['en-GB', 'de-de']
        )
      }
    )

    await t.test('should return each tag once', async function () {
      assert.deepEqual(
        extendedFilter(['de-de', 'de', 'en-GB', 'en'], ['de-de', 'de']),
        ['de-de', 'de']
      )
    })
  })
})

test('lookup', async function (t) {
  await t.test('input', async function (t) {
    await t.test('should throw w/o `tags`', async function () {
      assert.throws(function () {
        // @ts-expect-error: test runtime behavior.
        lookup()
      }, /^Error: Unexpected tag `undefined`, expected non-empty string or list of strings$/)
    })

    await t.test('should throw w/o `ranges`', async function () {
      assert.throws(function () {
        // @ts-expect-error: test runtime behavior.
        lookup('de-de')
      }, /^Error: Unexpected range `undefined`, expected non-empty string or list of strings$/)
    })

    await t.test('should throw w/ an empty string range', async function () {
      assert.throws(function () {
        lookup('de-de', '')
      }, /^Error: Unexpected empty range, expected non-empty string or list of strings$/)
    })

    await t.test('should support a tag and a range', async function () {
      assert.equal(lookup('de-de', 'de-DE'), 'de-de')
    })
  })

  await t.test('wildcard', async function (t) {
    await t.test('should ignore `*`', async function () {
      assert.equal(lookup(['de-de', 'de-DE'], '*'), undefined)
    })

    await t.test(
      'should match any tag w/ a range starting w/ `*`',
      async function () {
        assert.equal(lookup(['de-CH', 'fr-CH', 'it-CH'], '*-CH'), 'de-CH')
      }
    )
  })

  await t.test('matching', async function (t) {
    await t.test(
      'should find a tag equal to a range, case-insensitively',
      async function () {
        assert.equal(lookup(['en-GB', 'de-CH'], 'de-ch'), 'de-CH')
      }
    )

    await t.test(
      'should find a tag equal to a shortened range',
      async function () {
        assert.equal(lookup(['en-GB', 'de'], 'de-ch'), 'de')
      }
    )

    await t.test(
      'should shorten ranges past private use subtags',
      async function () {
        assert.equal(
          lookup(
            ['en-GB', 'en', 'zh-Hans', 'zh-Hant', 'zh'],
            'zh-Hant-CN-x-private1-private2'
          ),
          'zh-Hant'
        )
      }
    )

    await t.test('should not find longer tags', async function () {
      assert.equal(lookup(['en-GB', 'de-CH-1996'], 'de-ch'), undefined)
    })

    await t.test('should find nothing w/o matches', async function () {
      assert.equal(
        lookup(['en-GB', 'en', 'ja-JP', 'ja'], ['fr-FR', 'zh-Hant']),
        undefined
      )
    })
  })

  await t.test('order', async function (t) {
    await t.test('should try later ranges', async function () {
      assert.equal(
        lookup(
          ['en-GB', 'en', 'zh-Hans', 'zh-Hant', 'zh'],
          ['fr-FR', 'zh-Hant']
        ),
        'zh-Hant'
      )
    })

    await t.test(
      'should prefer a shortened earlier range to later ranges',
      async function () {
        assert.equal(
          lookup(
            ['en-GB', 'en', 'zh-Hans', 'zh-Hant', 'zh', 'fr'],
            ['fr-FR', 'zh-Hant']
          ),
          'fr'
        )
      }
    )

    await t.test('should prefer earlier ranges', async function () {
      assert.equal(
        lookup(
          ['en-GB', 'en', 'zh-Hans', 'zh-Hant', 'zh', 'fr'],
          ['zh-Hant', 'fr-FR']
        ),
        'zh-Hant'
      )
    })
  })
})
