const BasePage = require('../base.page');
const AdminNavigationPage = require('./admin-navigation.page');

/**
 * AdminStudentDetailPage - Individual student detail page
 * URL: /team/{teamId}/student/{studentId}
 * Reachable by clicking a student name link in the admin dashboard table.
 *
 * Page structure:
 *   - Admin sub-nav tabs (sw-page-tabs__link): Dashboard, Skills Assessments Board,
 *       Learning Paths Board, Due dates, Manage Users
 *   - In-page engagement tabs (nav-link, anchor hrefs): Course Engagement,
 *       Learning Path Engagement, Skills Assessment Engagement
 */
class AdminStudentDetailPage extends BasePage {
    constructor(page) {
        super(page);

        this.navigation = new AdminNavigationPage(page);

        // Student name in page-level heading
        this.studentNameHeading = page.locator('h1.page-title');

        // Admin sub-nav tabs (navigate within team context).
        // Scoped to the sub-nav container to avoid matching any same-class links in the main nav.
        this.subNav = page.locator('nav.sw-page-tabs, .sw-page-tabs').first();
        this.tabDueDates = this.subNav.locator('a.sw-page-tabs__link').filter({ hasText: 'Due dates' });
        this.tabSkillsAssessments = this.subNav.locator('a.sw-page-tabs__link').filter({ hasText: 'Skills Assessments Board' });

        // In-page engagement tabs (anchor links — stay on same student detail URL)
        this.tabCourseEngagement = page.locator('a.nav-link').filter({ hasText: 'Course Engagement' });
        this.tabLearningPathEngagement = page.locator('a.nav-link').filter({ hasText: 'Learning Path Engagement' });
        this.tabSkillsEngagement = page.locator('a.nav-link').filter({ hasText: 'Skills Assessment Engagement' });
    }

    // ── Navigation ─────────────────────────────────────────────────────

    async goto(teamId, studentId) {
        await this.page.goto(`/team/${teamId}/student/${studentId}`);
        await this.page.waitForLoadState('domcontentloaded');
    }

    isOnCorrectURL(teamId, studentId) {
        const url = this.page.url();
        return url.includes(`/team/${teamId}/student/${studentId}`);
    }

    // ── Tab navigation ─────────────────────────────────────────────────

    // REUSE_METHOD: clickCourseEngagementTab
    async clickCourseEngagementTab() {
        await this.tabCourseEngagement.click();
    }

    // REUSE_METHOD: clickDueDatesTab
    async clickDueDatesTab() {
        await Promise.all([
            this.page.waitForURL(/\/due-date\//),
            this.tabDueDates.click(),
        ]);
    }

    // ── Assertions ─────────────────────────────────────────────────────

    async expectNavigationVisible() {
        await this.navigation.expectMainNavVisible();
    }

    async expectAdminSubNavVisible() {
        await this.navigation.expectAdminSubNavVisible();
    }

    async expectStudentNameHeadingVisible() {
        await this.expectVisible(this.studentNameHeading);
    }

    async expectStudentEngagementTabsVisible() {
        await this.expectVisible(this.tabCourseEngagement);
        await this.expectVisible(this.tabLearningPathEngagement);
        await this.expectVisible(this.tabSkillsEngagement);
    }

    async expectStudentRowTabsVisible() {
        await this.expectStudentEngagementTabsVisible();
        await this.expectVisible(this.tabDueDates);
    }
}

module.exports = AdminStudentDetailPage;
