import { expect, test } from '@playwright/test';

const ROUTES = ['/', '/car', '/engineering', '/restoration', '/showroom'];

for (const route of ROUTES) {
  test(`renders ${route} from a sub-folder without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(`./#${route}`);
    await expect(page.locator('h1').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    // Reload on a deep link must not 404 (HashRouter).
    await page.reload();
    await expect(page.locator('h1').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('engine assembles forward and disassembles backward', async ({ page }) => {
  await page.goto('./#/engineering');
  const section = page.locator('section[aria-labelledby="assembly-title"]');
  const { top, h, vh } = await section.evaluate((s) => ({ top: s.getBoundingClientRect().top + scrollY, h: (s as HTMLElement).offsetHeight, vh: innerHeight }));
  const caption = page.locator('#assembly-title');
  const goTo = async (p: number) => {
    await page.evaluate((y) => window.scrollTo(0, y), top + (h - vh) * p);
    await page.waitForTimeout(900);
  };
  await goTo(0.9);
  await expect(caption).toHaveText('M198 в сборе');
  await goTo(0.02);
  await expect(caption).toHaveText('Блок цилиндров');
});
