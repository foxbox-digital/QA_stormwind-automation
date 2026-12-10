const BasePage = require('../base.page');
const AdminNavigationPage = require('./admin-navigation.page');
const StudentFooterPage = require('../student/student-footer.page');

/**
 * AdminAddUsersPage - Add Users page for managers
 * URL: /team/{teamId}/manage-users/{userId}/add?group={groupId}
 * (Dec 2026 Drupal update changed URL from /setup/team/{userId}/invitations?group={groupId})
 */
class AdminAddUsersPage extends BasePage {
    constructor(page) {
        super(page);

        // Compose shared components
        this.navigation = new AdminNavigationPage(page);
        this.footer = new StudentFooterPage(page);

        // Page title
        this.pageTitle = page.getByRole('heading', { name: 'Add Users' });

        // Description / license info area (Dec 2026 redesign — no group description text, license info in buttons)
        this.licensesAvailableText = page.getByRole('button', { name: /Available Licenses/i });
        this.needMoreLicensesBtn = page.getByRole('button', { name: 'Need more licenses?' });

        // ========== USER INPUT FORM ==========
        // Placeholders updated in Dec 2026 redesign
        this.firstNameInput = page.getByPlaceholder('First name').first();
        this.lastNameInput = page.getByPlaceholder('Last Name').first();
        this.emailInput = page.getByPlaceholder('name@company.com').first();

        // Add Row button (was a link "Add row" before Dec 2026 redesign)
        this.addRowLink = page.getByRole('button', { name: 'Add Row' });

        // ========== ACTION BUTTONS ==========
        // Cancel is an <a> and Save is a <button>, both inside .sw-add-users__actions (Dec 2026 redesign)
        this.cancelBtn = page.locator('.sw-add-users__actions').getByRole('link', { name: 'Cancel' });
        this.saveBtn = page.locator('.sw-add-users__actions').getByRole('button', { name: 'Save' });

    }

    /**
     * Navigate to Add Users page
     */
    async goto() {
        await this.page.goto('/team/19126/manage-users/145164/add?group=19126');
        await this.page.waitForLoadState('domcontentloaded');
    }

    /**
     * Check if on correct URL
     * @returns {boolean}
     */
    async isOnCorrectURL() {
        const url = this.page.url();
        return url.includes('/manage-users/');
    }

    // --- Assertions ---

    /**
     * Assert navigation bar is visible
     */
    async expectNavigationVisible() {
        await this.navigation.expectMainNavVisible();
    }

    /**
     * Assert admin sub-navigation is visible
     */
    async expectAdminSubNavVisible() {
        await this.navigation.expectAdminSubNavVisible();
    }

    /**
     * Assert page title is visible
     */
    async expectPageTitleVisible() {
        await this.expectVisible(this.pageTitle);
    }

    /**
     * Assert license info area is visible
     */
    async expectDescriptionVisible() {
        await this.expectVisible(this.licensesAvailableText);
        await this.expectVisible(this.needMoreLicensesBtn);
    }

    /**
     * Assert user form inputs are visible
     */
    async expectUserFormVisible() {
        await this.expectVisible(this.firstNameInput);
        await this.expectVisible(this.lastNameInput);
        await this.expectVisible(this.emailInput);
        await this.expectVisible(this.addRowLink);
    }

    /**
     * Assert action buttons are visible
     */
    async expectActionButtonsVisible() {
        await this.expectVisible(this.cancelBtn);
        await this.expectVisible(this.saveBtn);
    }

    /**
     * Assert complete Add Users page
     */
    async expectAddUsersPageComplete() {
        await this.expectNavigationVisible();
        await this.expectAdminSubNavVisible();
        await this.expectPageTitleVisible();
        await this.expectDescriptionVisible();
        await this.expectUserFormVisible();
        await this.expectActionButtonsVisible();
    }
}

module.exports = AdminAddUsersPage;
