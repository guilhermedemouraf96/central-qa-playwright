import type { Locator, Page } from '@playwright/test';

export class RegisterPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly confirmPassword: Locator;
  readonly continueButton: Locator;
  readonly loginLink: Locator;
  readonly duplicateEmailMessage: Locator;
  readonly profileHeading: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel('E-mail', { exact: true });
    this.password = page.getByLabel(/^Senha/);
    this.confirmPassword = page.getByLabel('Confirmar senha');
    this.continueButton = page.getByRole('button', { name: 'Continuar' });
    this.loginLink = page.getByRole('link', { name: 'Fazer login' });
    this.duplicateEmailMessage = page.getByText('Este e-mail já está cadastrado.');
    this.profileHeading = page.getByRole('heading', { name: 'Sobre você' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/cadastro');
  }

  async fillCredentials(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.confirmPassword.fill(password);
  }

  async continueToProfile(): Promise<void> {
    await this.continueButton.click();
  }

  async fillProfile(firstName: string, lastName: string): Promise<void> {
    await this.page.getByLabel('Nome *', { exact: true }).fill(firstName);
    await this.page.getByLabel('Sobrenome *', { exact: true }).fill(lastName);
    await this.page
      .getByLabel('Profissão / Cargo *')
      .selectOption({ label: 'QA Engineer' });
  }

  async createAccount(): Promise<void> {
    await this.page.getByRole('button', { name: 'Criar conta' }).click();
  }
}
