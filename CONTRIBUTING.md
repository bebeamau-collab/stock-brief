# Contributing

Thanks for helping improve Stock Brief.

## Before opening a pull request

1. Keep the public project free of credentials, customer data, brokerage information, and restricted paid-data exports.
2. Cite the original source and its data date when adding or changing financial facts.
3. Distinguish revenue share from profit share. Do not infer segment profit from revenue mix.
4. Mark unavailable or conflicting data with a concise note rather than fabricating a value.
5. Keep the detailed report and visual summary consistent.
6. Preserve keyboard support, visible focus states, 44 px touch targets, and responsive layouts.

## Local validation

```sh
node --check app.js
node --check ter.js
node --check recent-reports.js
python3 scripts/validate.py
```

## Pull requests

Describe what changed, why it changed, the affected data dates, and how the result was verified. Screenshots are encouraged for layout changes.
