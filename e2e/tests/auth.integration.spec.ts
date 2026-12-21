import { randomUUID } from 'node:crypto';
import { expect, test } from '../fixtures/integration.fixture';
import { credentials } from '../rules/credentials';

test.describe('Integração real: frontend, backend e PostgreSQL', () => {
  test('cadastra, persiste no banco e permite entrar novamente', async ({
    authFlow,
    loginPage,
    projectsPage
  }) => {
    const email = `e2e-${randomUUID()}@example.com`;

    await authFlow.register(email, credentials.validPassword);

    await expect(projectsPage.heading).toBeVisible();
    await expect(projectsPage.emptyStateHeading).toBeVisible();

    await projectsPage.logoutButton.click();
    await expect(loginPage.submitButton).toBeVisible();
    await authFlow.login(email, credentials.validPassword, projectsPage);

    await expect(projectsPage.heading).toBeVisible();
    await expect(projectsPage.emptyStateHeading).toBeVisible();
  });

  test('faz login pela interface com uma conta persistida pela API real', async ({
    authFlow,
    backendApi,
    loginPage,
    projectsPage
  }) => {
    const email = `e2e-login-${randomUUID()}@example.com`;
    await backendApi.createUser(email);

    await authFlow.login(email, credentials.validPassword, projectsPage);

    await expect(projectsPage.emptyStateHeading).toBeVisible();
    await expect(projectsPage.heading).toBeVisible();
    await expect(loginPage.submitButton).toBeHidden();
  });

  test('rejeita cadastro com e-mail já persistido no backend', async ({
    backendApi,
    registerPage
  }) => {
    const email = `e2e-duplicate-${randomUUID()}@example.com`;
    await backendApi.createUser(email);

    await registerPage.goto();
    await registerPage.fillCredentials(email, credentials.validPassword);
    await registerPage.continueToProfile();

    await expect(registerPage.duplicateEmailMessage).toBeVisible();
    await expect(registerPage.profileHeading).toBeHidden();
  });
});
