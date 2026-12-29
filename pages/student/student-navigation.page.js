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

        // Sidebar links — regex avoids brittle leading-space accessible names.
        // On mobile the overlay uses shorter labels: "Support" instead of
        // "Contact Support", so the contact-support regex matches both.
        // "My Live Schedule" is absent from the mobile overlay entirely.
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
        // My Classroom URL is team-specific (e.g. /my_classroom/145163). The plain
        // /my_classroom path is a 404 on this platform. Navigate via the nav link's
        // href so we always use the correct user-specific URL (same pattern as
        // navigateToLeaderboard which has the same constraint).
        if (await this.mobileNavToggle.isVisible()) {
            // Mobile: Bootstrap nav is collapsed — link is CSS-hidden but still in the DOM.
            const href = await this.page.locator('a[href*="/my_classroom"]').first().getAttribute('href').catch(() => null);
            if (href) {
                await this.page.goto(href);
                await this.page.waitForLoadState('domcontentloaded');
                return;
            }
        }
        // Desktop (or fallback): click the visible My Classroom nav link.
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
        if (await this.mobileNavToggle.isVisible()) {
            // Mobile: Leaderboard is absent from the offcanvas overlay. The nav link
            // still exists in the DOM (just hidden) — read its href and navigate directly.
            const href = await this.page.locator('a[href*="leaderboard"]').first().getAttribute('href').catch(() => null);
            if (href) {
                await this.page.goto(href);
                await this.page.waitForLoadState('domcontentloaded');
                return;
            }
        }
        await this.openMobileNav();
        await this.leaderboardLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    // Sidebar navigation methods — each opens the mobile nav first so they
    // work regardless of whether the caller already opened it.
    //
    // On mobile, after openMobileNav() the offcanvas overlay covers the page footer.
    // Footer links (first in DOM) become non-interactable behind the overlay; the
    // overlay's copies of those links are appended after the footer in the DOM, so
    // they are always .last(). Use .last() on mobile, .first() (the locator default)
    // on desktop where there is no overlay.
    async clickWebinars() {
        const isMobile = await this.isMobileViewport();
        await this.openMobileNav();
        if (isMobile) {
            await this.page.getByRole('link', { name: /webinars/i }).last().click();
        } else {
            await this.sidebarWebinars.click();
        }
        await this.page.waitForLoadState('domcontentloaded');
    }

    async clickNewsletter() {
        const isMobile = await this.isMobileViewport();
        await this.openMobileNav();
        if (isMobile) {
            await this.page.getByRole('link', { name: /newsletter/i }).last().click();
        } else {
            await this.sidebarNewsletter.click();
        }
        await this.page.waitForLoadState('domcontentloaded');
    }

    async clickLiveCourseCalendar() {
        const isMobile = await this.isMobileViewport();
        await this.openMobileNav();
        if (isMobile) {
            await this.page.getByRole('link', { name: /live course calendar/i }).last().click();
        } else {
            await this.sidebarLiveCourseCalendar.click();
        }
        await this.page.waitForLoadState('domcontentloaded');
    }

    async clickContactSupport() {
        const isMobile = await this.isMobileViewport();
        await this.openMobileNav();
        // No waitForLoadState — Contact Support opens a modal, not a new page.
        if (isMobile) {
            await this.page.getByRole('link', { name: /contact.?support|^support$/i }).last().click();
        } else {
            await this.sidebarContactSupport.click();
        }
    }

    async clickSendIdeas() {
        const isMobile = await this.isMobileViewport();
        await this.openMobileNav();
        if (isMobile) {
            await this.page.getByRole('link', { name: /send ideas/i }).last().click();
        } else {
            await this.sidebarSendIdeas.click();
        }
        await this.page.waitForLoadState('domcontentloaded');
    }

    async clickMyLiveSchedule() {
        const isMobile = await this.isMobileViewport();
        await this.openMobileNav();
        // My Live Schedule is absent from the mobile overlay — no-op on mobile.
        if (isMobile) return;
        await this.sidebarMyLiveSchedule.click();
        // Modal opens, no page navigation
    }

    // Returns true on mobile viewports. Works even when the overlay is already open:
    // the hamburger toggle is CSS-hidden once the overlay is showing, so it also
    // checks whether the overlay logout link is visible (which only appears on mobile).
    async isMobileViewport() {
        if (await this.mobileNavToggle.isVisible()) return true;
        const overlayLogout = this.page.locator('a[href*="/user/logout"]:not(.nav-link)').first();
        return await overlayLogout.isVisible().catch(() => false);
    }

    // Opens the mobile offcanvas nav and waits for it to be fully visible.
    async openMobileNav() {
        if (!await this.mobileNavToggle.isVisible()) return;
        // Two logout links exist in the DOM: one in the Bootstrap navbar collapse
        // (class="nav-link ...", always hidden on mobile) and one in the offcanvas overlay
        // (different class). :not(.nav-link) targets only the overlay link so the
        // waitFor resolves when the overlay actually opens.
        const overlayLogout = this.page.locator('a[href*="/user/logout"]:not(.nav-link)').first();
        const isOpen = await overlayLogout.isVisible().catch(() => false);
        if (!isOpen) {
            await this.mobileNavToggle.click();
            await overlayLogout.waitFor({ state: 'visible', timeout: 5000 });
        }
    }

    // Closes the mobile offcanvas overlay (presses Escape) so subsequent page
    // interactions aren't blocked by the overlay intercepting pointer events.
    // No-op on desktop or when the overlay is already closed.
    async closeMobileNav() {
        const overlayLogout = this.page.locator('a[href*="/user/logout"]:not(.nav-link)').first();
        const isOpen = await overlayLogout.isVisible().catch(() => false);
        if (!isOpen) return;
        await this.page.keyboard.press('Escape');
        await overlayLogout.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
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
        const isMobile = await this.isMobileViewport();
        await this.openMobileNav();
        if (isMobile) {
            // Mobile: overlay is now open. Main nav links are present in the overlay
            // but their DOM positions overlap page-content links making them unreliable
            // to target by role/name. sidebarWebinars being visible is the definitive
            // proof the full nav overlay loaded (openMobileNav waits for it).
            await this.expectVisible(this.sidebarWebinars);
            // Close the overlay so subsequent page interactions (clicks, scrolls) are not
            // blocked by the overlay intercepting pointer events.
            await this.closeMobileNav();
            return;
        }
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
        const isMobile = await this.isMobileViewport();
        await this.openMobileNav();
        await this.expectVisible(this.sidebarWebinars);
        await this.expectVisible(this.sidebarNewsletter);
        await this.expectVisible(this.sidebarLiveCourseCalendar);
        await this.expectVisible(this.sidebarContactSupport);
        await this.expectVisible(this.sidebarSendIdeas);
        // Close the overlay so subsequent page interactions are not blocked
        if (isMobile) await this.closeMobileNav();
    }
}

module.exports = StudentNavigationPage;
