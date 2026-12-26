# UI Pact demo consumer

An independent checkout application that consumes the actual example design system and owns its behavioral contract.

**[Live checkout demonstration](https://ajitpaul.github.io/ui-pact-demo-consumer/)** · [UI Pact verification engine](https://github.com/ajitpaul/ui-pact)

## Run locally

Requires Git and Node 22 or later.

    npm run setup
    npm ci
    npm run dev

The setup script checks out the public provider repository at the immutable revision in [provider.json](provider.json). npm links its private example design-system package into the consumer; no component implementation is copied into this repository or published to npm. Changing the pin is an explicit dependency upgrade.

## Demonstration

1. Start with the compatible baseline. Open the plan selector, press ArrowDown and inspect the callback log. It remains empty.
2. Press Enter. The plan changes to Premium and exactly one local quote request is logged.
3. Switch to the regressed candidate and repeat. The provider component emits on navigation and again on confirmation, producing two local quote requests.

Both implementations use the same component API. The billing reminder toggle reuses another component from the same package and does not trigger quote requests. No network requests or payments occur; the quote log is a local representation of downstream checkout side effects.

The independent [consumer contract](contracts/checkout.v2.json) remains the JSON artifact verified by the provider. The demo observes callbacks from actual shared components; it does not run the UI Pact engine in the browser.

## Verification and deployment

    npm run typecheck
    npm run build
    npx playwright install chromium
    npm test

The browser tests execute the checkout contract steps against the built application, assert exact callback payloads for both provider modes, and check reset and Toggle behavior. They are consumer integration tests, not replacements for provider-side contract verification.

The demo workflow builds and tests on pull requests and deploys the built static site from main. Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** before merging the migration from the old branch-hosted HTML. Deployment uses the existing Pages URL and no backend or secrets.
