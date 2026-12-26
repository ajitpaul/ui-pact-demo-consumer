import { test, expect, type Page } from '@playwright/test';
import contract from '../contracts/checkout.v2.json' with { type: 'json' };

// Run the consumer-owned declarative scenario against the real, bundled UI.
// This is an application integration test, not the UI Pact verifier.
async function observeScenario(page: Page) {
  const control = page.getByRole('combobox', { name: 'Subscription plan' });
  const results: { expected: unknown; actual: unknown }[] = [];
  for (const step of contract.scenarios[0].steps) {
    if (step.action === 'click') await control.click();
    else if (step.action === 'press') await control.press(step.key!);
    else if (step.assert === 'events') results.push({
      expected: step.equals,
      actual: JSON.parse(await page.getByTestId('events').textContent() ?? 'null')
    });
    else throw new Error('Unsupported scenario step');
  }
  return results;
}

test('baseline fulfills every consumer event assertion', async ({ page }) => {
  await page.goto('/');
  for (const { expected, actual } of await observeScenario(page)) expect(actual).toEqual(expected);
  await expect(page.getByTestId('selected-plan')).toHaveText('Premium');
  await expect(page.getByTestId('request-count')).toHaveText('1');
});

test('candidate violates both assertions with real early and duplicate callbacks', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Provider implementation').selectOption('candidate');
  const results = await observeScenario(page);
  expect(results).toEqual([
    { expected: [], actual: ['Premium'] },
    { expected: ['Premium'], actual: ['Premium', 'Premium'] }
  ]);
  await expect(page.getByTestId('request-count')).toHaveText('2');
  await expect(page.getByRole('status')).toContainText('Multiple callbacks');
});

test('mode changes reset the checkout and the shared Toggle works independently', async ({ page }) => {
  await page.goto('/');
  await observeScenario(page);
  await page.getByLabel('Provider implementation').selectOption('candidate');
  await expect(page.getByTestId('request-count')).toHaveText('0');
  await expect(page.getByTestId('selected-plan')).toHaveText('Basic');
  const toggle = page.getByRole('button', { name: 'Billing reminders' });
  await toggle.press('Space');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('request-count')).toHaveText('0');
});
