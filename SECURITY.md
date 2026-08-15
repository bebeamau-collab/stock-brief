# Security Policy

## Supported version

Only the latest version on the default branch is supported.

## Reporting a vulnerability

Please use GitHub private vulnerability reporting when it is available for this repository. Do not open a public Issue containing credentials, customer information, brokerage data, financial account details, cookies, tokens, or a working exploit.

Include the affected file or feature, reproduction steps, expected impact, and a minimal proof of concept that does not expose real user data.

## Data handling

The public project must not contain:

- API keys, access tokens, cookies, passwords, private keys, or `.env` files.
- Bank FCN quotations, brokerage login information, or customer portfolios.
- Paid-data exports that cannot be redistributed.
- Personal financial records or other identifying information.

Rotate any credential immediately if it is accidentally committed, even if the commit is later removed.
