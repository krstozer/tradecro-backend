# .mocharc.yml
# Mocha configuration for TradeCRO backend tests

require:
  - tests/helpers/hooks.js    # global root hooks

spec:
  - tests/**/*.test.js

timeout:  10000               # 10s per test (DB ops can be slow)
exit:     true                # force exit after tests complete
recursive: true

# Uncomment for verbose output:
# reporter: spec
