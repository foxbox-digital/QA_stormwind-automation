const { test, expect, users, URLS } = require('../../fixtures/fixtures');

/**
 * Admin - Mobile Restriction Tests
 *
 * The Stormwind LMS admin portal is not part of the default mobile experience.
 * After login on a mobile user agent, the LMS redirects admin users to My Classroom
 * instead of the admin reporting dashboard. Admin portal pages remain accessible
 * via direct URL navigation, but that is not the intended mobile entry point.
 */
test.describe('Admin - Portal Not Available on Mobile', () => {

    test('should redirect admin to My Classroom after login (not to the admin portal)', async ({ loginPage, page }) => {
        // STEP 1: Navigate to login page and authenticate as admin
        await loginPage.goto();
        await loginPage.login(users.admin.email, users.admin.password);

        // STEP 2: LMS redirects admin users to My Classroom on mobile instead of
        // the admin reporting dashboard (/team/.../reporting/...)
        await page.waitForURL(/\/my_classroom\//, { timeout: 30000 });

        // STEP 3: Confirm the URL is My Classroom, not the admin portal
        expect(page.url()).toContain('my_classroom');
        expect(page.url()).not.toContain('/reporting/');
        expect(page.url()).not.toContain('/team/');
    });

});
