const BasePage = require('../base.page');
const StudentNavigationPage = require('./student-navigation.page');

/**
 * StudentProfilePage - User profile sub-pages
 * Covers all four profile tabs:
 *   Basic Information: /user/{id}/profile/basic_information/edit
 *   My Goals:          /user/{id}/profile/my_goals/edit
 *   Security:          /user/{id}/profile/security
 *   Activity:          /user/{id}/profile/activity
 */
class StudentProfilePage extends BasePage {
    constructor(page) {
        super(page);

        this.navigation = new StudentNavigationPage(page);

        // Profile section heading shared across all tabs
        this.profileHeading = page.getByRole('heading', { name: 'My Profile' }).first();

        // Profile navigation tabs — visible tab bar uses class spectre-profile-tabs__link
        this.tabBasicInfo = page.locator('a.spectre-profile-tabs__link').filter({ hasText: 'Basic Information' });
        this.tabMyGoals = page.locator('a.spectre-profile-tabs__link').filter({ hasText: 'My Goals' });
        this.tabSecurity = page.locator('a.spectre-profile-tabs__link').filter({ hasText: 'Security' });
        this.tabActivity = page.locator('a.spectre-profile-tabs__link').filter({ hasText: 'Activity' });

        // ── Basic Information fields ─────────────────────────────────────
        this.displayNameInput = page.locator('#edit-field-user-display-name-0-value');
        this.jobTitleInput = page.locator('#edit-field-user-job-title-0-value');
        // File input is hidden; target the visible "Upload New" label instead
        this.profilePictureUpload = page.locator('label.edit-user-picture');
        this.saveBtn = page.locator('#edit-submit');

        // ── My Goals ────────────────────────────────────────────────────
        // Native <select> is hidden by the custom spectre-profile-goals widget
        this.monthlyHoursSelect = page.locator('[name="field_user_time_goal"]');
        this.monthlyGoalsUi = page.locator('.spectre-profile-goals__ui');
        this.monthlyGoalsCards = page.locator('.spectre-profile-goals__cards');

        // ── Security / Change Password ───────────────────────────────────
        this.currentPasswordInput = page.locator('#edit-current-pass');
        this.newPasswordInput = page.locator('#edit-pass-pass1');
        this.confirmPasswordInput = page.locator('#edit-pass-pass2');

        // ── Activity ─────────────────────────────────────────────────────
        // The activity table lives inside div.student-activity--profile; first table is courses
        this.activityList = page.locator('.student-activity--profile table').first();
    }

    // ── Navigation helpers ───────────────────────────────────────────────

    async gotoBasicInfo(userId) {
        await this.page.goto(`/user/${userId}/profile/basic_information/edit`);
        await this.page.waitForLoadState('domcontentloaded');
    }

    async gotoMyGoals(userId) {
        await this.page.goto(`/user/${userId}/profile/my_goals/edit`);
        await this.page.waitForLoadState('domcontentloaded');
    }

    async gotoSecurity(userId) {
        await this.page.goto(`/user/${userId}/profile/security`);
        await this.page.waitForLoadState('domcontentloaded');
    }

    async gotoActivity(userId) {
        await this.page.goto(`/user/${userId}/profile/activity`);
        await this.page.waitForLoadState('domcontentloaded');
    }

    // REUSE_METHOD: clickTabMyGoals
    async clickTabMyGoals() {
        await Promise.all([
            this.page.waitForURL(/\/profile\/my_goals/),
            this.tabMyGoals.click(),
        ]);
    }

    // REUSE_METHOD: clickTabSecurity
    async clickTabSecurity() {
        await Promise.all([
            this.page.waitForURL(/\/profile\/security/),
            this.tabSecurity.click(),
        ]);
    }

    // REUSE_METHOD: clickTabActivity
    async clickTabActivity() {
        await Promise.all([
            this.page.waitForURL(/\/profile\/activity/),
            this.tabActivity.click(),
        ]);
    }

    // REUSE_METHOD: clickTabBasicInfo
    async clickTabBasicInfo() {
        await Promise.all([
            this.page.waitForURL(/\/profile\/basic_information/),
            this.tabBasicInfo.click(),
        ]);
    }

    isOnBasicInfoURL() {
        return this.page.url().includes('/profile/basic_information');
    }

    isOnMyGoalsURL() {
        return this.page.url().includes('/profile/my_goals');
    }

    isOnSecurityURL() {
        return this.page.url().includes('/profile/security');
    }

    isOnActivityURL() {
        return this.page.url().includes('/profile/activity');
    }

    async getMonthlyHoursOptions() {
        return this.monthlyGoalsCards.locator('.spectre-profile-goals__option').evaluateAll(
            els => els.map(e => e.textContent.trim()).filter(t => t.length > 0)
        );
    }

    // ── Assertions ───────────────────────────────────────────────────────

    async expectProfileHeadingVisible() {
        await this.expectVisible(this.profileHeading);
    }

    async expectProfileTabsVisible() {
        await this.expectVisible(this.tabMyGoals);
        await this.expectVisible(this.tabSecurity);
        await this.expectVisible(this.tabActivity);
    }

    // Basic Information assertions
    async expectDisplayNameInputVisible() {
        await this.expectVisible(this.displayNameInput);
    }

    async expectJobTitleInputVisible() {
        await this.expectVisible(this.jobTitleInput);
    }

    async expectProfilePictureUploadVisible() {
        await this.expectVisible(this.profilePictureUpload);
    }

    async expectSaveBtnVisible() {
        await this.expectVisible(this.saveBtn);
    }

    // My Goals assertions — custom UI replaces native <select>
    async expectMonthlyHoursSelectVisible() {
        await this.expectVisible(this.monthlyGoalsUi);
    }

    // Security assertions
    async expectPasswordFieldsVisible() {
        await this.expectVisible(this.currentPasswordInput);
        await this.expectVisible(this.newPasswordInput);
        await this.expectVisible(this.confirmPasswordInput);
    }

    // Activity assertions
    async expectActivityListVisible() {
        await this.expectVisible(this.activityList);
    }
}

module.exports = StudentProfilePage;
