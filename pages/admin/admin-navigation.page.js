const BasePage = require('../base.page');

/**
 * AdminNavigationPage - Shared navigation component for all admin pages
 * Contains main navigation bar and admin sub-navigation
 */
class AdminNavigationPage extends BasePage {
    constructor(page) {
        super(page);

        // Main Navigation Bar - Same as student plus Admin link
        this.logo = page.locator('.navbar-brand, .logo').first();
        this.myClassroomLink = page.getByRole('link', { name: 'My Classroom' });
        this.coursesLink = page.getByRole('link', { name: 'Courses' }).first();
        this.learningPathsLink = page.getByRole('link', { name: 'Learning Paths' }).first();
        this.skillsAssessmentsLink = page.getByRole('link', { name: /skills?\s*assessments/i }).first();
        this.leaderboardLink = page.getByRole('link', { name: 'Leaderboard' });

        // Search and user elements
        this.searchInput = page.getByPlaceholder('Search for a course');
        this.searchButton = page.locator('button[type="submit"]').or(page.locator('.search-button'));
        this.notificationsBell = page.locator('.notifications, [class*="notification"], .fa-bell').first();
        this.profileIcon = page.locator('.profile-icon, .user-avatar, [class*="profile"]').first();

        // Mobile hamburger toggle — only visible on viewports < lg (< 992px)
        this.mobileNavToggle = page.getByRole('button', { name: 'Toggle navigation' });
        this.sidebarWebinars = page.getByRole('link', { name: ' Webinars' }).first();

        // Admin Sub-navigation (secondary nav bar)
        // Container: <ul class="sw-page-tabs__list"> (replaced #admin-shortcuts in Dec 2026 Drupal update)
        this.adminSubNav = page.locator('.sw-page-tabs__list');

        // Dashboard: <a href="/team/19126/reporting/..."><span class="sw-page-tabs__label">Dashboard</span></a>
        this.dashboardTab = this.adminSubNav.locator('a').filter({ hasText: 'Dashboard' });

        // Skills Assessments Board: renamed from "Skills Assessments Data" in Dec 2026 Drupal update
        this.skillsAssessmentsDataTab = this.adminSubNav.locator('a').filter({ hasText: 'Skills Assessments Board' });

        // Due dates: <a href="/team/19126/due-date/..."><span class="sw-page-tabs__label">Due dates</span></a>
        this.dueDatesTab = this.adminSubNav.locator('a').filter({ hasText: 'Due dates' });

        // Manage Users: renamed from "Add Users", new URL /team/.../manage-users/... (Dec 2026 Drupal update)
        this.addUsersTab = this.adminSubNav.locator('a').filter({ hasText: 'Manage Users' });

        // Learning Paths Board: renamed from "Manage Learning Paths" in Dec 2026 Drupal update
        this.manageLearningPathsTab = this.adminSubNav.locator('a').filter({ hasText: 'Learning Paths Board' });
    }

    // Opens the mobile hamburger menu and waits for the sidebar to fully expand.
    async openMobileNav() {
        if (!await this.mobileNavToggle.isVisible()) return;
        const isOpen = await this.sidebarWebinars.isVisible().catch(() => false);
        if (!isOpen) {
            await this.mobileNavToggle.click();
            await this.sidebarWebinars.waitFor({ state: 'visible', timeout: 10000 });
        }
    }

    // Main navigation methods
    async navigateToMyClassroom() {
        await this.myClassroomLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToCourses() {
        await this.coursesLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToLearningPaths() {
        await this.learningPathsLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToSkillsAssessments() {
        await this.skillsAssessmentsLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToLeaderboard() {
        await this.leaderboardLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    // Admin sub-navigation methods
    async navigateToDashboard() {
        await this.dashboardTab.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToSkillsAssessmentsData() {
        await this.skillsAssessmentsDataTab.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToDueDates() {
        await this.dueDatesTab.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToAddUsers() {
        await this.addUsersTab.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToManageLearningPaths() {
        await this.manageLearningPathsTab.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    // Search functionality
    async searchForCourse(courseName) {
        await this.searchInput.fill(courseName);
        await this.searchButton.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    // Assertions - Main navigation
    async expectMainNavVisible() {
        await this.expectVisible(this.myClassroomLink);
        await this.expectVisible(this.coursesLink);
        await this.expectVisible(this.learningPathsLink);
        await this.expectVisible(this.skillsAssessmentsLink);
        await this.expectVisible(this.leaderboardLink);
        // The admin dashboard is reached through the admin sub-navigation; there
        // is no separate "Admin" item in the main sidebar.
    }

    // Assertions - Admin sub-navigation
    async expectAdminSubNavVisible() {
        await this.expectVisible(this.dashboardTab);
        await this.expectVisible(this.skillsAssessmentsDataTab);
        await this.expectVisible(this.dueDatesTab);
        await this.expectVisible(this.addUsersTab);
        await this.expectVisible(this.manageLearningPathsTab);
    }

    // Assert all navigation elements
    async expectAllNavigationVisible() {
        await this.expectMainNavVisible();
        await this.expectAdminSubNavVisible();
    }
}

module.exports = AdminNavigationPage;
