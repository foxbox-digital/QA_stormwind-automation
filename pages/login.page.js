const BasePage = require('./base.page');
const URLS = require('../data/urls');

class LoginPage extends BasePage {
    constructor(page) {
        super(page);
        // Standard username/password form. Three forms share "Email" labels (main,
        // magic-link, SSO), so scope to Drupal's stable field IDs to stay unambiguous.
        this.emailInput = page.locator('#edit-name');
        this.passwordInput = page.locator('#edit-pass');
        this.loginButton = page.locator('#edit-submit');
        // Login errors render as a role="alert" region.
        this.errorAlert = page.getByRole('alert');

        // Alternative login entry points
        this.magicLinkButton = page.getByRole('button', { name: /log in with magic link/i });
        this.ssoButton = page.getByRole('button', { name: /log in with sso/i });

        // Magic link form (toggled visible after clicking magicLinkButton).
        // Uses #edit-email, distinct from the main form's #edit-name.
        this.magicLinkEmailInput = page.locator('#edit-email').first();
        this.magicLinkSubmitButton = page.getByRole('button', { name: /send.*link|get.*link|submit/i }).first();
        this.magicLinkConfirmation = page.getByText(/check your (email|inbox)|link has been sent|sent.*magic link|email.*sent/i).first();

        // SSO form (toggled visible after clicking ssoButton).
        // May instead redirect directly to the IdP — tests handle both.
        this.ssoEmailInput = page.locator('#edit-sso-email, #edit-email').last();
        this.ssoContinueButton = page.getByRole('button', { name: /continue|proceed|sign in with sso/i }).first();
    }

    async goto() {
        await this.navigate(URLS.LOGIN);
    }

    async login(email, password) {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    async enterEmail(email) {
        await this.emailInput.fill(email);
    }

    async enterPassword(password) {
        await this.passwordInput.fill(password);
    }

    async clickLogin() {
        await this.loginButton.click();
    }

    async isErrorMessageDisplayed() {
        return await this.errorAlert.isVisible();
    }

    async getErrorMessage() {
        return await this.errorAlert.textContent();
    }

    async expectErrorMessage(expectedText) {
        await this.expectVisible(this.errorAlert);
        await this.expectText(this.errorAlert, expectedText);
    }

    // REUSE_METHOD: expectStillOnLogin
    async expectStillOnLogin() {
        await this.expectUrl(/\/user\/login/);
    }

    // REUSE_METHOD: expectRedirectedToClassroom
    async expectRedirectedToClassroom() {
        await this.page.waitForURL(/\/my_classroom\//, { timeout: 30000 });
    }

    // REUSE_METHOD: expectRedirectedToTeamReporting
    async expectRedirectedToTeamReporting() {
        await this.page.waitForURL(/\/team\/\d+\/reporting/, { timeout: 30000 });
    }

    // REUSE_METHOD: expectRedirectedAwayFromLogin
    async expectRedirectedAwayFromLogin() {
        await this.page.waitForURL(url => !url.href.includes('/user/login'), { timeout: 30000 });
    }

    async expectEmailFieldHidden() {
        await this.expectHidden(this.emailInput);
    }

    // Magic link
    async clickMagicLinkButton() {
        await this.magicLinkButton.click();
    }

    async expectMagicLinkFormVisible() {
        await this.expectVisible(this.magicLinkEmailInput);
        await this.expectVisible(this.magicLinkSubmitButton);
    }

    async submitMagicLinkEmail(email) {
        await this.magicLinkEmailInput.fill(email);
        await this.magicLinkSubmitButton.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async expectMagicLinkConfirmation() {
        await this.expectVisible(this.magicLinkConfirmation);
    }

    // SSO
    async clickSSOButton() {
        await this.ssoButton.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async expectSSOFormVisible() {
        await this.expectVisible(this.ssoEmailInput);
    }

    async submitSSOEmail(email) {
        await this.ssoEmailInput.fill(email);
        await this.ssoContinueButton.click();
        await this.page.waitForLoadState('domcontentloaded');
    }
}

module.exports = LoginPage;
