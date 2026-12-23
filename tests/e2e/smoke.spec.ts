import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const en = JSON.parse(readFileSync('src/i18n/en.json', 'utf8')) as Record<string, unknown>;
const rawKey = new RegExp(
  `\\b(${Object.keys(en)
    .filter((k) => typeof en[k] === 'object')
    .join('|')})\\.[a-z][\\w-]*\\b`,
);
const open = [
  '',
  'search',
  'search?q=river',
  'book/b082',
  'book/b010',
  'explore',
  'e-resources',
  'remote-access',
  'research-guides',
  'research-guides/cs',
  'her-research',
  'her-research?item=t001',
  'heritage',
  'visit?call=891.4',
  'services',
  'events',
  'news',
  'gift-a-book',
  'about',
  'staff',
  'faq',
  'contact',
  'accessibility',
  'privacy',
  'login',
];
const mine = [
  'my',
  'my/reader/b084',
  'my/reader/pp01',
  'my/bookings',
  'my/thesis',
  'my/circles',
  'my/papers',
  'my/reserves',
  'my/requests',
];
const desk = ['overview', 'approvals', 'circulation', 'catalogue', 'users', 'content'].map(
  (t) => `admin?tab=${t}`,
);

function watch(page: Page) {
  const errors: string[] = [];
  page.on(
    'console',
    (m) =>
      ['error', 'warning'].includes(m.type()) &&
      !/GPU stall|WebGL|GroupMarker/.test(m.text()) &&
      errors.push(m.text()),
  );
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}
/** Loader off, and the language set, before the app starts. */
const prepare = (page: Page, lang = 'en') =>
  page.addInitScript((l) => {
    sessionStorage.setItem('wum-loader-seen', '1');
    if (!localStorage.getItem('wum-library-prefs'))
      localStorage.setItem('wum-library-prefs', JSON.stringify({ state: { lang: l }, version: 0 }));
  }, lang);
const signIn = async (page: Page, who: 'student' | 'faculty' | 'librarian') => {
  await page.goto('login');
  await page.getByLabel('Or type a demo user name').fill(`demo.${who}`);
  await page.locator('form').getByRole('button', { name: 'Sign in' }).click();
  await expect(page.locator('main h1')).not.toHaveText('Open your library');
};
async function check(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('main h1').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expect(page.locator('main h1')).toHaveCount(1);
  await expect(page.getByText(/not on our shelves|ہماری الماری میں نہیں/)).toHaveCount(0);
  expect(await page.title()).toMatch(/WUM Digital Library/);
  expect(
    (await page.locator('body').innerText()).match(rawKey)?.[0],
    `${path} shows a missing text key`,
  ).toBeUndefined();
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(over, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
}
for (const path of open)
  test(`opens /${path}`, async ({ page }) => {
    const errors = watch(page);
    await prepare(page);
    await check(page, path);
    expect(errors).toEqual([]);
  });
for (const [who, paths] of [
  ['student', mine],
  ['librarian', desk],
] as const)
  test(`opens the ${who} pages`, async ({ page }) => {
    const errors = watch(page);
    await prepare(page);
    await signIn(page, who);
    for (const p of paths) await check(page, p);
    expect(errors).toEqual([]);
  });
for (const paths of [open.slice(0, 13), open.slice(13)])
  test(`fits a small phone in Urdu: ${paths[0] || 'home'} onwards`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    const errors = watch(page);
    await prepare(page, 'ur');
    for (const p of paths) await check(page, p);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    expect(errors).toEqual([]);
  });

test('sends private pages to sign-in and back again', async ({ page }) => {
  await prepare(page);
  await page.goto('my/bookings');
  await expect(page).toHaveURL(/login\?next=/);
  await page.getByRole('button', { name: /^Student/ }).click();
  await expect(page).toHaveURL(/my\/bookings/);
  await page.goto('admin');
  await expect(page).toHaveURL(/\/my$/);
});
test('finds a book from the command palette', async ({ page }) => {
  await prepare(page);
  await page.goto('');
  await expect(page.locator('h1')).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search or jump to a page' }).fill('algorithms at the loom');
  await expect(page.getByRole('option', { name: /Algorithms at the Loom/ }).first()).toBeVisible();
  await page
    .getByRole('option', { name: /^Algorithms at the Loom/ })
    .first()
    .click();
  await expect(page.locator('main h1')).toHaveText('Algorithms at the Loom');
});
test('switches language and theme and remembers both', async ({ page }) => {
  await prepare(page);
  await page.goto('visit');
  await page.getByRole('button', { name: 'اردو میں دیکھیں' }).first().click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ur');
  await expect(page.locator('main h1')).toHaveText('دو کیمپس، ایک لائبریری');
  const theme = await page.locator('html').getAttribute('data-theme');
  await page
    .getByRole('button', { name: theme === 'dark' ? 'ہلکا رنگ اپنائیں' : 'گہرا رنگ اپنائیں' })
    .first()
    .click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme === 'dark' ? 'light' : 'dark');
});
test('carries a cabin request from student to head to librarian', async ({ page }) => {
  await prepare(page);
  const leave = () => page.getByRole('button', { name: 'Sign out' }).click();
  await signIn(page, 'student');
  await page.goto('my/bookings');
  await page.getByRole('button', { name: 'Cabin 3' }).click();
  await page
    .getByRole('button', { name: /, Free$/ })
    .last()
    .click();
  await page.getByLabel('What will you work on?').fill('Smoke test chapter');
  await page.getByRole('button', { name: 'Request this time' }).click();
  await expect(page.getByText('Sent to your department head')).toBeVisible();
  await leave();
  await signIn(page, 'faculty');
  await page.goto('my/bookings');
  await page
    .locator('li', { hasText: 'Smoke test chapter' })
    .getByRole('button', { name: 'Approve' })
    .click();
  await leave();
  await signIn(page, 'librarian');
  await page.goto('admin?tab=approvals');
  await page.locator('li', { hasText: 'Cabin 3' }).getByRole('button', { name: 'Approve' }).click();
  await expect(page.getByText('Booking confirmed')).toBeVisible();
});
test('highlights a passage, adds a note and keeps both', async ({ page }) => {
  await prepare(page);
  await signIn(page, 'student');
  await page.goto('my/reader/b084');
  await page.locator('[data-p="0"]').click({ clickCount: 3 });
  await page.getByRole('button', { name: 'Highlight in saffron' }).click();
  await page.getByLabel('Note', { exact: true }).fill('Remember this');
  await page.getByLabel('Note', { exact: true }).blur();
  await page.reload();
  await expect(page.locator('[data-p] mark')).toHaveCount(1);
  await page.getByRole('button', { name: 'Notes (1)' }).click();
  await expect(page.locator('aside textarea')).toHaveValue('Remember this');
});
test('answers questions in the Rehnuma panel', async ({ page }) => {
  const errors = watch(page);
  await prepare(page);
  await page.goto('visit');
  await page.getByRole('button', { name: 'Rehnuma' }).click();
  await page.getByRole('button', { name: /water pollution/ }).click();
  await expect(page.getByRole('link', { name: 'groundwater' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Ask Rehnuma' }).fill('Cite Algorithms at the Loom');
  await page.keyboard.press('Enter');
  await expect(page.getByText('APA 7')).toBeVisible();
  expect(errors).toEqual([]);
});
for (const next of ['//example.com', '/\\example.com', '/\t/example.com', 'https://example.com'])
  test(`sign-in never leaves the site: ${JSON.stringify(next)}`, async ({ page }) => {
    await prepare(page);
    await page.goto(`login?next=${encodeURIComponent(next)}`);
    await page.getByRole('button', { name: /^Student/ }).click();
    await expect(page).toHaveURL(/wum-digital-library\/my$/);
  });
test('shows the library photos and loads the anthem only on request', async ({ page }) => {
  const errors = watch(page);
  const video: string[] = [];
  await page.route(/youtube/, (route) => {
    video.push(route.request().url());
    return route.fulfill({ contentType: 'text/html', body: '<title>video</title>' });
  });
  await prepare(page);
  await page.goto('');
  const gallery = page.getByRole('region', { name: 'Inside the library' });
  await expect(async () => {
    await page.mouse.wheel(0, 500);
    await expect(gallery).toBeVisible({ timeout: 300 });
  }).toPass();
  await gallery.scrollIntoViewIfNeeded();
  await gallery.getByRole('button', { name: 'Enlarge: Reading area' }).click();
  const box = page.getByRole('dialog');
  await expect(box.getByRole('img', { name: 'Reading area' })).toBeVisible();
  await box.getByRole('button', { name: 'Next' }).click();
  await expect(box.getByRole('img', { name: 'Open shelves by subject' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
  expect(video).toEqual([]);
  await page.getByRole('button', { name: 'Play the anthem' }).click();
  await expect(page.getByTitle('The Women University Multan Anthem')).toBeVisible();
  await expect.poll(() => video[0]).toContain('X07NBZc3PRQ');
  expect(errors).toEqual([]);
});
