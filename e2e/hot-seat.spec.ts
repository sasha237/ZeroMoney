import { expect, test } from '@playwright/test';

test('two complete hot-seat turns preserve privacy and carry a hawala trace', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'FOLLOW THE MONEY' })).toBeVisible();
  await page.getByRole('button', { name: 'START OPERATION' }).click();
  await expect(page.getByRole('heading', { name: 'Route the collective’s funds' })).toBeVisible();

  await page.getByRole('button', { name: 'HAWALA', exact: true }).click();
  await page.getByRole('button', { name: '+ ADD TO ORDERS' }).click();
  await expect(page.getByText('NEW TRANSFERS 1/5')).toBeVisible();
  await page.getByRole('button', { name: 'LOCK FUNDING ORDERS' }).click();
  await expect(page.getByText('Corporation, take control.')).toBeVisible();
  await page.getByRole('button', { name: 'BEGIN CORPORATION PHASE' }).click();
  await expect(page.getByRole('heading', { name: 'Trace the money—or cut it off' })).toBeVisible();
  await expect(page.getByText('LEADER', { exact: true })).toHaveCount(0);

  await page.getByRole('button', { name: '⌕ OBSERVE NEXT ARRIVALS' }).click();
  await page.getByRole('button', { name: 'RESOLVE TURN' }).click();
  await expect(page.getByRole('heading', { name: 'Turn 1 resolved' })).toBeVisible();
  await page.getByRole('button', { name: 'CONTINUE' }).click();
  await page.getByRole('button', { name: 'BEGIN HACKERS PHASE' }).click();
  await expect(page.getByText('T1', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'LOCK FUNDING ORDERS' }).click();
  await page.getByRole('button', { name: 'BEGIN CORPORATION PHASE' }).click();

  await page.getByRole('button', { name: /A1 READY/ }).click();
  await expect(page.getByRole('heading', { name: 'SPOTTED SIGNALS' })).toBeVisible();
  await expect(page.getByText('UNKNOWN').first()).toBeVisible();
  await page.getByRole('button', { name: 'TRACE SIGNAL', exact: true }).first().click();
  await page.getByRole('button', { name: 'RESOLVE TURN' }).click();
  await expect(page.getByRole('heading', { name: 'Turn 2 resolved' })).toBeVisible();
  await page.getByRole('button', { name: 'CONTINUE' }).click();
  await page.getByRole('button', { name: 'BEGIN HACKERS PHASE' }).click();
  await page.getByRole('button', { name: 'LOCK FUNDING ORDERS' }).click();
  await page.getByRole('button', { name: 'BEGIN CORPORATION PHASE' }).click();
  await page.getByRole('button', { name: /A1 READY/ }).click();
  await expect(page.getByText('Hawala Rahman', { exact: true }).last()).toBeVisible();
  expect(errors).toEqual([]);
});

test('transaction validation, rules, and new-game flow remain usable', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'START OPERATION' }).click();
  const amount = page.getByRole('spinbutton');
  await amount.fill('6000');
  await expect(page.getByRole('button', { name: '+ ADD TO ORDERS' })).toBeDisabled();
  await amount.fill('2000');
  await page.getByRole('button', { name: '+ ADD TO ORDERS' }).click();
  await page.getByRole('button', { name: 'Remove draft transfer 1' }).click();
  await expect(page.getByText('NEW TRANSFERS 0/5')).toBeVisible();
  await page.getByRole('button', { name: 'Help', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'How to play' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(page.getByText('TURN 1', { exact: true })).toBeVisible();
});

test('Russian and English switches work on title and play screens in the requested order', async ({ page }) => {
  await page.goto('/');
  const menuActions = page.locator('.menu-topbar .topbar-actions > *');
  await expect(menuActions.nth(0)).toHaveAttribute('aria-label', 'Help');
  await expect(menuActions.nth(1)).toHaveAttribute('aria-label', 'Language');
  await expect(menuActions.nth(2)).toHaveRole('button');
  await expect(menuActions.nth(2)).toHaveText('New game');

  await page.getByRole('button', { name: 'RU', exact: true }).click();
  await expect(page.getByRole('button', { name: 'НАЧАТЬ ОПЕРАЦИЮ' })).toBeVisible();
  await expect(page.getByText('Корпорация', { exact: true })).toBeVisible();
  await expect(page.getByText('Хакеры', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'НАЧАТЬ ОПЕРАЦИЮ' }).click();
  await expect(page.getByRole('heading', { name: 'Переведите средства коллектива' })).toBeVisible();
  await expect(page.getByText('ФАЗА: ХАКЕРЫ', { exact: true })).toBeVisible();

  const playActions = page.locator('.topbar-actions > *');
  await expect(playActions.nth(1)).toHaveAttribute('aria-label', 'Справка');
  await expect(playActions.nth(2)).toHaveAttribute('aria-label', 'Язык');
  await expect(playActions.nth(3)).toHaveText('Новая игра');

  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Route the collective’s funds' })).toBeVisible();
  await page.getByRole('button', { name: 'RU', exact: true }).click();
  await page.getByRole('button', { name: 'ХАВАЛА', exact: true }).click();
  await page.getByRole('button', { name: '+ ДОБАВИТЬ В ПРИКАЗЫ' }).click();
  await page.getByRole('button', { name: 'ЗАФИКСИРОВАТЬ ФИНАНСОВЫЕ ПРИКАЗЫ' }).click();
  await expect(page.getByText('Корпорация, примите управление.')).toBeVisible();
  await page.getByRole('button', { name: 'НАЧАТЬ ФАЗУ: КОРПОРАЦИЯ' }).click();
  await expect(page.getByRole('heading', { name: 'Проследите деньги — или перекройте поток' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'АНАЛИТИКИ' })).toBeVisible();
  await page.getByRole('button', { name: '⌕ НАБЛЮДАТЬ НОВЫЕ ПОСТУПЛЕНИЯ' }).click();
  await page.getByRole('button', { name: 'ЗАВЕРШИТЬ ХОД' }).click();
  await expect(page.getByRole('heading', { name: 'Ход 1 завершён' })).toBeVisible();
  await expect(page.getByText('Приказы хода 1 разрешены.')).toBeVisible();
});
