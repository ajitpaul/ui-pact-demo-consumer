# ui-pact-demo-consumer
Consumer-driven UI contract testing demonstration

## Interactive checkout demonstration

Open `index.html` in a browser (no build or dependencies). Choose the compatible baseline, open the plan selector, press ArrowDown and then Enter. The simulated request log should show only confirmation. Switch to the regressed candidate and repeat: navigation produces an extra request. The demo is an illustrative independent simulation, not the actual provider fixture or a live UI Pact verification run. No network requests or payments occur. The JSON contract remains the artifact verified by the provider repository.
