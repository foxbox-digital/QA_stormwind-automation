const { test, expect } = require('../../fixtures/fixtures');

/**
 * Student - 404 / Invalid URL Handling Tests
 * Verifies that invalid course and path URLs surface a user-friendly
 * "not found" error page rather than a blank or broken layout.
 *
 * Uses raw studentPage (authenticated) so the experience matches what a
 * logged-in student would see when following a stale deep-link.
 */
test.describe('Student - 404 Invalid URL Handling', () => {

    test('should display a not-found page for an invalid course URL', async ({ studentPage }) => {
        // STEP 1: Navigate to a URL that does not exist
        await studentPage.goto('/stormwind-developer/this-course-does-not-exist-999');
        await studentPage.waitForLoadState('domcontentloaded');

        // STEP 2: Page surfaces a 404 / not-found message
        await expect(
            studentPage.getByText(/page not found|404|doesn.t exist|can.t be found|not found/i).first()
        ).toBeVisible();
    });

    test('should display a not-found page for an invalid category URL', async ({ studentPage }) => {
        // STEP 1: Navigate to a bogus topic/category path
        await studentPage.goto('/stormwind-developer/no-such-category-xyzabc');
        await studentPage.waitForLoadState('domcontentloaded');

        // STEP 2: Page surfaces a 404 / not-found message
        await expect(
            studentPage.getByText(/page not found|404|doesn.t exist|can.t be found|not found/i).first()
        ).toBeVisible();
    });

});
