import { request, test as base } from '@playwright/test';
import { BackendApi } from '../api/backend-api';
import { AuthFlow } from '../flows/auth.flow';
import { LoginPage } from '../pages/login.page';
import { ProjectsPage } from '../pages/projects.page';
import { RegisterPage } from '../pages/register.page';

interface Fixtures {
  backendApi: BackendApi;
  authFlow: AuthFlow;
  loginPage: LoginPage;
  projectsPage: ProjectsPage;
  registerPage: RegisterPage;
}

export const test = base.extend<Fixtures>({
  backendApi: async ({}, use) => {
    const context = await request.newContext({
      baseURL: process.env['API_URL'] ?? 'http://127.0.0.1:18080'
    });
    await use(new BackendApi(context));
    await context.dispose();
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  projectsPage: async ({ page }, use) => {
    await use(new ProjectsPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  authFlow: async ({ loginPage, registerPage }, use) => {
    await use(new AuthFlow(loginPage, registerPage));
  }
});

export { expect } from '@playwright/test';
