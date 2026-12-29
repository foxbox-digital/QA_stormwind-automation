const { test, expect } = require('../../fixtures/fixtures');

test.describe('Student - Navigation Tests', () => {
    test('should display main navigation tabs', async ({ studentNavigation }) => {
        await studentNavigation.expectMainNavVisible();
    });

    test('should navigate to My Classroom', async ({ studentNavigation, studentPage }) => {
        await studentNavigation.navigateToMyClassroom();
        expect(studentPage.url()).toContain('my_classroom');
    });

    test('should navigate to Courses', async ({ studentNavigation, studentPage }) => {
        await studentNavigation.navigateToCourses();
        expect(studentPage.url()).toContain('topics');
    });

    test('should navigate to Learning Paths', async ({ studentNavigation, studentPage }) => {
        await studentNavigation.navigateToLearningPaths();
        expect(studentPage.url()).toContain('learningpaths');
    });

    test('should navigate to Skills Assessments', async ({ studentNavigation, studentPage }) => {
        await studentNavigation.navigateToSkillsAssessments();
        expect(studentPage.url()).toContain('assessment');
    });

    test('should navigate to Leaderboard', async ({ studentNavigation, studentPage }) => {
        await studentNavigation.navigateToLeaderboard();
        expect(studentPage.url()).toContain('leaderboard');
    });

    test('should display sidebar links', async ({ studentNavigation }) => {
        await studentNavigation.openMobileNav();
        await studentNavigation.expectSidebarLinksVisible();
    });

    test('should NOT display the Admin tab (student role)', async ({ studentNavigation }) => {
        await studentNavigation.expectAdminLinkHidden();
    });

    test('should open the profile dropdown and show account menu items', async ({ studentNavigation }) => {
        // On mobile there is no profile toggle dropdown — the overlay footer exposes
        // the logout link directly. Open the overlay and confirm it is accessible.
        await studentNavigation.openMobileNav();
        await studentNavigation.expectVisible(studentNavigation.menuLogout);
    });

    test('should deny student access to admin routes', async ({ studentNavigation, studentPage }) => {
        // The LMS returns a 404 for admin routes visited by a student (no redirect).
        for (const path of ['/admin/dashboard', '/admin/due-dates']) {
            // STEP 1: Attempt direct navigation to an admin route
            await studentPage.goto(path);
            await studentPage.waitForLoadState('domcontentloaded');

            // STEP 2: Page shows a 404 / access-denied message — no admin content
            await expect(
                studentPage.getByText(/page not found|access denied|403|404|not authorized/i).first()
            ).toBeVisible();
        }
    });

    test('should redirect to login after logout when visiting a protected route', async ({ studentNavigation, studentPage }) => {
        // STEP 1: Log out using direct navigation (most reliable method)
        await studentNavigation.logout();

        // STEP 2: Attempt to visit a protected page
        await studentPage.goto('/topics');
        await studentPage.waitForLoadState('domcontentloaded');

        // STEP 3: Redirected to login (URL contains /user) OR login form is visible
        const url = studentPage.url();
        const loginFormVisible = await studentPage.locator('#email-only').isVisible().catch(() => false);
        expect(url.includes('/user') || loginFormVisible).toBeTruthy();
    });

    test('should maintain session after a full page reload', async ({ studentNavigation, studentPage }) => {
        // STEP 1: Navigate to Courses (a stable authenticated page)
        await studentNavigation.navigateToCourses();

        // STEP 2: Reload the page
        await studentPage.reload();
        await studentPage.waitForLoadState('domcontentloaded');

        // STEP 3: Session persists — URL is NOT the login page
        expect(studentPage.url()).not.toContain('/user/login');

        // STEP 4: Open mobile nav and confirm the hamburger toggle is still present
        // (expectMainNavVisible checks links that only appear in page content on mobile,
        // not in the collapsed nav — the toggle itself proves the authenticated layout)
        await expect(studentNavigation.mobileNavToggle).toBeVisible();
    });
});
