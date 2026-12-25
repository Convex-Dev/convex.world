import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import sitemap from '../src/app/sitemap';

async function mockPeer(page: Page) {
  await page.route('**/api/v1/**', async route => {
    const address = route.request().url().match(/accounts\/(\d+)/)?.[1];
    await route.fulfill({ json: address
      ? { address: Number(address), key: '11'.repeat(32), balance: 1_000_000_000, memorySize: 100 }
      : { value: 123, info: {} },
    });
  });
}

test('desktop navigation supports focus, Tab and Escape', async ({ page }) => {
  await page.goto('/downloads/');
  const trigger = page.locator('.nav-dropdown-trigger').first();
  await trigger.focus();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(page.locator('.nav-dropdown-menu a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Tab');
  await expect(page.locator('.nav-dropdown-trigger').nth(1)).toBeFocused();
});

test('mobile menu keeps keyboard focus inside and restores it on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/downloads/');
  const button = page.getByRole('button', { name: 'Toggle menu' });
  await button.click();
  const menu = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(menu.locator('a').first()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(button).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(menu.getByRole('button')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(menu).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
});

test('private-key dialog labels, contains and restores keyboard focus', async ({ page }) => {
  await mockPeer(page);
  await page.goto('/sandbox/');
  await page.getByRole('textbox', { name: 'Address', exact: true }).fill('12');
  const connect = page.getByRole('button', { name: 'Connect', exact: true });
  await connect.click();
  const dialog = page.getByRole('dialog', { name: 'Import private key' });
  const seed = page.getByLabel('Private key seed');
  await expect(seed).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(seed).toBeFocused();
  await seed.fill('invalid');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Import', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('alert')).toContainText('Invalid format');
  await page.keyboard.press('Tab');
  await expect(seed).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(connect).toBeFocused();
});

test('late account responses cannot replace the selected account', async ({ page }) => {
  await mockPeer(page);
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/v1/accounts/12', async route => {
    await held;
    await route.fulfill({ json: { address: 12, key: '11'.repeat(32), balance: 12_000_000_000 } });
  });
  await page.goto('/sandbox/');
  const address = page.getByRole('textbox', { name: 'Address', exact: true });
  const request = page.waitForRequest('**/api/v1/accounts/12');
  await address.fill('12');
  await request;
  await address.fill('13');
  const balance = page.locator('.repl-account-balance');
  await expect(balance).toContainText('1.000000000');
  const response = page.waitForResponse('**/api/v1/accounts/12');
  release();
  await response;
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect(balance).toContainText('1.000000000');
  await expect(balance).not.toContainText('12.000000000');
});

test('switching to an unreachable peer clears the connected indicator', async ({ page }) => {
  await mockPeer(page);
  await page.route('https://peer.convex.live/api/v1/**', route => route.abort());
  await page.goto('/sandbox/');
  await expect(page.locator('.repl-indicator')).toHaveAttribute('aria-label', 'Connected');
  await page.getByRole('button', { name: 'Select network' }).click();
  await page.getByRole('button', { name: 'Protonet (convex.live)' }).click();
  await expect(page.locator('.repl-indicator')).toHaveAttribute('aria-label', 'Disconnected');
  await expect(page.locator('.repl-output')).toContainText('Could not connect');
});

test('network selection supports keyboard dismissal and restores focus', async ({ page }) => {
  await mockPeer(page);
  await page.goto('/sandbox/');
  const trigger = page.getByRole('button', { name: 'Select network' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Protonet (convex.live)' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  const testnet = page.getByRole('button', { name: 'Testnet', exact: true });
  await expect(testnet).toBeFocused();
  await expect(testnet).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Enter');
  await expect(trigger).toBeFocused();
});

test('inspector displays units and peer failures without inventing accounts', async ({ page }) => {
  await mockPeer(page);
  let fail = false;
  await page.route('**/api/v1/query', route => route.fulfill({ json: fail
    ? { errorCode: 'NETWORK', value: 'Peer offline' }
    : { value: [1_000_000_000, { allowance: 2597, environment: null }] },
  }));
  await page.goto('/demo/');
  const inspector = page.locator('.live-inspector');
  await inspector.getByRole('textbox', { name: 'Account address or CNS name' }).fill('12');
  await inspector.getByRole('button', { name: 'Lookup' }).click();
  await expect(inspector.locator('.inspector-result')).toContainText('1.000000000 CVM');
  await expect(inspector.locator('.inspector-result')).toContainText('Memory allowance2.6K bytes');
  fail = true;
  await inspector.getByRole('button', { name: 'Lookup' }).click();
  await expect(inspector.getByRole('alert')).toContainText('NETWORK: Peer offline');
  await expect(inspector.locator('.inspector-result')).toHaveCount(0);
});

test('install commands can be copied from the keyboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/downloads/');
  const command = page.getByRole('button', { name: /install\.sh/ });
  await command.focus();
  await page.keyboard.press('Enter');
  await expect(command.getByRole('status')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('/install.sh | bash');
});

test('section titles scroll beneath the site header', async ({ page }) => {
  await page.goto('/coin/');
  const title = page.locator('.section-header').first();
  await title.evaluate(el => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY));
  await expect.poll(() => page.evaluate(() =>
    Boolean(document.elementFromPoint(window.innerWidth / 2, 40)?.closest('.site-header')))).toBe(true);
});

test('all public exports contain page-specific canonical and social metadata', async ({ page }) => {
  for (const entry of sitemap()) {
    const pathname = new URL(entry.url).pathname;
    const html = readFileSync(`out${pathname}index.html`, 'utf8');
    const tags = await page.evaluate(source => {
      const doc = new DOMParser().parseFromString(source, 'text/html');
      const content = (selector: string) => doc.querySelector(selector)?.getAttribute('content');
      return {
        title: doc.title,
        description: content('meta[name="description"]'),
        canonical: [...doc.querySelectorAll('link[rel="canonical"]')].map(el => el.getAttribute('href')),
        ogTitle: content('meta[property="og:title"]'),
        ogDescription: content('meta[property="og:description"]'),
        ogUrl: content('meta[property="og:url"]'),
        ogImage: content('meta[property="og:image"]'),
        twitterTitle: content('meta[name="twitter:title"]'),
        twitterDescription: content('meta[name="twitter:description"]'),
      };
    }, html);
    expect(tags.canonical, pathname).toEqual([entry.url]);
    expect(tags.ogUrl, pathname).toBe(entry.url);
    expect(tags.ogTitle, pathname).toBe(tags.title);
    expect(tags.twitterTitle, pathname).toBe(tags.title);
    expect(tags.ogDescription, pathname).toBe(tags.description);
    expect(tags.twitterDescription, pathname).toBe(tags.description);
    expect(tags.ogImage, pathname).toBe('https://convex.world/brand/social-card.png');
  }
});
