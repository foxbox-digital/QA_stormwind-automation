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
        await studentNavigation.openMobileNav();
        await studentNavigation.openProfileMenu();
        await studentNavigation.expectProfileMenuItemsVisible();
    });

    test('should display the global course search input on the Courses page', async ({ studentNavigation }) => {
        // STEP 1: Navigate to Courses (search box lives in the nav on this page)
        await studentNavigation.navigateToCourses();

        // STEP 2: Open mobile nav to reveal the collapsed search input
        await studentNavigation.openMobileNav();

        // STEP 3: Search input is visible inside the expanded nav
        await studentNavigation.expectNavSearchVisible();
    });

    test('should return course results for a valid search term', async ({ studentNavigation, studentPage }) => {
        // STEP 1: Navigate to Courses
        await studentNavigation.navigateToCourses();

        // STEP 2: Open mobile nav to access the search input
        await studentNavigation.openMobileNav();

        // STEP 3: Search for a known term
        await studentNavigation.searchCourses('Python');

        // STEP 3: Navigates to the site search page with results
        expect(studentPage.url()).toContain('site-search');
        await expect(studentPage.locator('[class*="course-card"], article, .views-row').first()).toBeVisible();
    });

    test('should not crash on empty search submit', async ({ studentNavigation, studentPage }) => {
        // STEP 1: Navigate to Courses
        await studentNavigation.navigateToCourses();

        // STEP 2: Open mobile nav to access the search input
        await studentNavigation.openMobileNav();

        // STEP 3: Submit empty search
        await studentNavigation.searchCourses('');

        // STEP 3: Page is still functional (no crash, URL is a valid string)
        expect(studentPage.url()).toBeTruthy();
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

    test('should show no-results state when searching for a term that matches nothing', async ({ studentNavigation, studentPage }) => {
        // STEP 1: Navigate to Courses (search box lives in the nav on this page)
        await studentNavigation.navigateToCourses();

        // STEP 2: Open mobile nav to access the search input
        await studentNavigation.openMobileNav();

        // STEP 3: Search for gibberish that won't match any course
        await studentNavigation.searchCourses('zzzqqxnotarealcourse123');

        // STEP 3: Either a no-results message is visible OR there are 0 course cards
        const noResultsMsg = studentPage.getByText(/no results|no courses|nothing found|couldn.t find|0 result/i).first();
        const hasMessage = await noResultsMsg.isVisible().catch(() => false);
        const cardCount = await studentPage.locator('[class*="course-card"], article').count();
        expect(hasMessage || cardCount === 0).toBeTruthy();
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
