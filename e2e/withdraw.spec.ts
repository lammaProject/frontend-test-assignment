import { test, expect, Page } from '@playwright/test';

const TEST_EMAIL = 'test@example.com';
const TEST_PASSWORD = 'password123';

async function login(page: Page) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(TEST_EMAIL);
  await page.getByLabel('Password').fill(TEST_PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('/withdraw');
}

async function fillForm(page: Page) {
  await page.getByLabel('Currency').click();
  await page.getByText('USDT — Tether').click();
  await page.getByLabel(/Amount/).fill('100');
  await page.getByLabel('Destination wallet address').fill('0xabc123');
  await page.getByLabel('Confirm').check();
}

test.describe('WithdrawForm', () => {
  test('happy path: успешная отправка формы', async ({ page }) => {
    await login(page);

    // Мокаем успешный ответ API
    await page.route('/api/withdrawals', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            data: {
              id: 'wd_1',
              amount: 100,
              destination: '0xabc123',
              currency: 'USDT',
              status: 'pending',
              created_at: new Date().toISOString(),
              idempotency_key: 'test-key',
            },
          }),
        });
      }
    });

    await fillForm(page);
    await page.getByRole('button', { name: 'Submit' }).click();

    await expect(page.getByText('success')).toBeVisible();
  });

  test('ошибка API: 409 показывается понятным текстом', async ({ page }) => {
    await login(page);

    await page.route('/api/withdrawals', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 409,
          contentType: 'application/json',
          body: JSON.stringify({
            error: 'conflict',
            message: 'A withdrawal with this idempotency key already exists.',
          }),
        });
      }
    });

    await fillForm(page);
    await page.getByRole('button', { name: 'Submit' }).click();

    // Баг: createWithdrawal не проверяет response.ok — onError не вызовется,
    // поэтому этот тест упадёт пока баг не будет исправлен
    await expect(
      page.getByText('A withdrawal with this idempotency key already exists.')
    ).toBeVisible();
  });

  test('защита от двойного submit: кнопка задизейблена во время запроса', async ({ page }) => {
    await login(page);

    // Замедляем ответ чтобы поймать состояние loading
    await page.route('/api/withdrawals', async (route) => {
      if (route.request().method() === 'POST') {
        await new Promise((r) => setTimeout(r, 1000));
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            data: {
              id: 'wd_2',
              amount: 100,
              destination: '0xabc123',
              currency: 'USDT',
              status: 'pending',
              created_at: new Date().toISOString(),
              idempotency_key: 'test-key-2',
            },
          }),
        });
      }
    });

    await fillForm(page);

    const submitBtn = page.getByRole('button', { name: 'Submit' });
    await submitBtn.click();

    // Сразу после клика кнопка должна быть задизейблена
    await expect(submitBtn).toBeDisabled();
  });
});
