const BasePage = require('../base.page');

/**
 * StudentNavigationPage - Shared navigation component for all student pages
 * Contains top navigation bar and sidebar elements
 */
class StudentNavigationPage extends BasePage {
    constructor(page) {
        super(page);

        // Top Navigation - Main tabs
        this.myClassroomLink = page.getByRole('link', { name: 'My Classroom' });
        this.coursesLink = page.getByRole('link', { name: 'Courses' }).first();
        this.learningPathsLink = page.getByRole('link', { name: 'Learning Paths' }).first();
        this.skillsAssessmentsLink = page.getByRole('link', { name: /skill.?assessments/i }).first();
        this.leaderboardLink = page.getByRole('link', { name: 'Leaderboard' });
        // Admin tab: manager/admin-only. Should NOT be present for the student role.
        this.adminLink = page.getByRole('link', { name: 'Admin', exact: true });

        // User profile/account
        this.profileIcon = page.locator('.profile-icon');
        this.userMenu = page.locator('.user-menu');

        // Profile dropdown menu (opened via the "Toggle Dropdown" control)
        this.profileMenuToggle = page.getByRole('button', { name: /toggle dropdown/i }).first();
        this.menuMyProfile = page.getByRole('link', { name: /^\s*My Profile\s*$/i }).first();
        this.menuSecurity = page.getByRole('link', { name: /^\s*Security\s*$/i }).first();
        this.menuActivity = page.getByRole('link', { name: /^\s*Activity\s*$/i }).first();
        this.menuMyGoals = page.getByRole('link', { name: /^\s*My Goals\s*$/i }).first();
        this.menuLogout = page.getByRole('link', { name: /^\s*Log ?out\s*$/i }).first();

        // Global nav search (Drupal Views search API field — id is stable)
        this.navSearchInput = page.locator('#edit-search-api-fulltext');

        // Notifications: bell badge link in the nav + always-visible notification widget block
        // The widget block (#block-notificationwidgetblock) is always rendered on desktop
        // (d-none d-lg-block). The badge link toggles a Bootstrap dropdown for mobile.
        this.notificationsBadgeLink = page.locator('a[href="#notifications-panel"]').first();
        this.notificationsWidget = page.locator('#block-notificationwidgetblock');
        this.notificationItems = page.locator('#block-notificationwidgetblock li');

        // Mobile hamburger toggle — only visible on viewports < lg (< 992px)
        this.mobileNavToggle = page.getByRole('button', { name: 'Toggle navigation' });

        // Sidebar links (right side) — regex avoids brittle leading-space accessible names
        this.sidebarWebinars = page.getByRole('link', { name: /webinars/i }).first();
        this.sidebarNewsletter = page.getByRole('link', { name: /newsletter/i }).first();
        this.sidebarLiveCourseCalendar = page.getByRole('link', { name: /live course calendar/i }).first();
        this.sidebarMyLiveSchedule = page.getByRole('link', { name: /my live schedule/i }).first();
        this.sidebarContactSupport = page.getByRole('link', { name: /contact support/i }).first();
        this.sidebarSendIdeas = page.getByRole('link', { name: /send ideas/i }).first();
    }

    // Navigation methods - Main tabs
    async navigateToMyClassroom() {
        await this.dismissNotificationPopup();
        await this.openMobileNav();
        await this.myClassroomLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToCourses() {
        await this.dismissNotificationPopup();
        await this.coursesLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToLearningPaths() {
        await this.dismissNotificationPopup();
        await this.learningPathsLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToSkillsAssessments() {
        await this.skillsAssessmentsLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToLeaderboard() {
        await this.dismissNotificationPopup();
        await this.openMobileNav();
        await this.leaderboardLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    // Sidebar navigation methods — each opens the mobile nav first so they
    // work regardless of whether the caller already opened it.
    async clickWebinars() {
        await this.openMobileNav();
        await this.sidebarWebinars.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async clickNewsletter() {
        await this.openMobileNav();
        await this.sidebarNewsletter.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async clickLiveCourseCalendar() {
        await this.openMobileNav();
        await this.sidebarLiveCourseCalendar.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async clickContactSupport() {
        await this.openMobileNav();
        await this.sidebarContactSupport.click();
    }

    async clickSendIdeas() {
        await this.openMobileNav();
        await this.sidebarSendIdeas.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async clickMyLiveSchedule() {
        await this.openMobileNav();
        await this.sidebarMyLiveSchedule.click();
        // Modal opens, no page navigation
    }

    // Opens the mobile hamburger menu and waits for collapsed nav links to appear.
    async openMobileNav() {
        if (!await this.mobileNavToggle.isVisible()) return;
        // aria-expanded is reliably toggled by Bootstrap's collapse plugin on the
        // hamburger button regardless of BS version (3 uses .in, 4+ uses .show).
        // This avoids the false-positive from checking a nav link that also appears
        // in page content (e.g. "My Classroom" link on the My Classroom page).
        const isOpen = (await this.mobileNavToggle.getAttribute('aria-expanded')) === 'true';
        if (!isOpen) {
            await this.mobileNavToggle.click();
            // Wait for Leaderboard link to become visible — it only exists inside
            // the Bootstrap collapse, never in page content, so it's unambiguous.
            await this.leaderboardLink.waitFor({ state: 'visible', timeout: 5000 });
        }
    }

    async searchCourses(term) {
        await this.navSearchInput.fill(term);
        await this.navSearchInput.press('Enter');
        await this.page.waitForLoadState('domcontentloaded');
    }

    async logout() {
        // Direct navigation is more reliable than the dropdown interaction,
        // which can close before the click resolves on some page contexts.
        await this.page.goto('/user/logout');
        await this.page.waitForLoadState('domcontentloaded');
    }

    async expectNavSearchVisible() {
        await this.expectVisible(this.navSearchInput);
    }

    async expectNotificationsBadgeVisible() {
        await this.expectVisible(this.notificationsBadgeLink);
    }

    async expectNotificationsWidgetVisible() {
        await this.expectVisible(this.notificationsWidget);
    }

    // Assertions - Main navigation
    async expectMainNavVisible() {
        await this.openMobileNav();
        await this.expectVisible(this.myClassroomLink);
        await this.expectVisible(this.coursesLink);
        await this.expectVisible(this.learningPathsLink);
        await this.expectVisible(this.skillsAssessmentsLink);
        await this.expectVisible(this.leaderboardLink);
    }

    // Assertion - Admin tab must be absent for the student role
    async expectAdminLinkHidden() {
        await this.expectHidden(this.adminLink);
    }

    // Profile dropdown menu
    async openProfileMenu() {
        await this.profileMenuToggle.click();
    }

    async expectProfileMenuItemsVisible() {
        await this.expectVisible(this.menuMyProfile);
        await this.expectVisible(this.menuSecurity);
        await this.expectVisible(this.menuActivity);
        await this.expectVisible(this.menuMyGoals);
        await this.expectVisible(this.menuLogout);
    }

    // Assertions - Sidebar
    async expectSidebarLinksVisible() {
        await this.openMobileNav();
        await this.expectVisible(this.sidebarWebinars);
        await this.expectVisible(this.sidebarNewsletter);
        await this.expectVisible(this.sidebarLiveCourseCalendar);
        await this.expectVisible(this.sidebarContactSupport);
        await this.expectVisible(this.sidebarSendIdeas);
    }
}

module.exports = StudentNavigationPage;
