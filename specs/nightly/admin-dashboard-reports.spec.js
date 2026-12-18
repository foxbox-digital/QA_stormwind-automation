const { test, expect } = require('../../fixtures/fixtures');

/**
 * Admin - Dashboard Report Buttons Tests
 * Tests the report/email action buttons on the admin dashboard and the
 * Activity Report modal that opens from the "Receive Activity Report" button.
 *
 * URL: /team/{teamId}/reporting/{userId}
 * Does NOT submit reports or confirm email sends to avoid side effects.
 */
test.describe('Admin - Dashboard Report Buttons', () => {

    test('should open Activity Report modal with date range and student selector, then close it', async ({ adminDashboard }) => {
        // STEP 1: Navigate to Dashboard
        await adminDashboard.goto();

        // STEP 2: Validate we're on the correct URL
        const isCorrectURL = await adminDashboard.isOnCorrectURL();
        expect(isCorrectURL).toBeTruthy();

        // STEP 3: Validate the Receive Activity Report button is visible
        await adminDashboard.expectTeamActivitySectionVisible();

        // STEP 4: Click the Receive Activity Report button to open modal
        await adminDashboard.clickReceiveActivityReport();

        // STEP 5: Validate the modal is open with date range toggle visible
        // - Date inputs live inside a collapsed dropdown; the visible toggle confirms the modal is open
        await adminDashboard.expectActivityReportModalVisible();

        // STEP 6: Validate the student Bootstrap Multiselect toggle is present
        await adminDashboard.expectActivityReportStudentSelectVisible();

        // STEP 7: Close the modal via the Close button
        await adminDashboard.closeActivityReportModal();
    });

});

test.describe('Admin - Dashboard Student Table Navigation', () => {

    test('should navigate to student detail page when clicking a student row link', async ({ adminDashboard, adminPage }) => {
        // STEP 1: Navigate to Dashboard
        await adminDashboard.goto();

        // STEP 2: Confirm the student search input is present
        await adminDashboard.expectTeamActivitySectionVisible();

        // STEP 3: Trigger the student list by searching for a known name
        // pressSequentially fires keyboard events the Drupal AJAX search handler listens on;
        // fill() sets the DOM value directly and does not trigger the search.
        await adminDashboard.studentSearchInput.pressSequentially('Santiago', { delay: 50 });
        // Student table only populates after a search; wait for first link to render
        await adminDashboard.firstStudentLink.waitFor({ state: 'visible' });

        // STEP 4: Validate a student link is present and targets /team/{id}/student/{id}
        const href = await adminDashboard.getFirstStudentLinkHref();
        expect(href).toMatch(/\/team\/\d+\/student\/\d+/);

        // STEP 5: Click the student link and verify navigation
        await adminDashboard.clickFirstStudentLink();
        expect(adminPage.url()).toMatch(/\/team\/\d+\/student\/\d+/);
    });

});
