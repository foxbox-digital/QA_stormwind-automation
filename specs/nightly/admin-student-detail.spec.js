const { test, expect } = require('../../fixtures/fixtures');

/**
 * Admin - Student Detail Page Tests
 * Tests the per-student detail page at /team/{teamId}/student/{studentId}.
 *
 * Page structure:
 *   - In-page engagement tabs: Course Engagement, Learning Path Engagement,
 *       Skills Assessment Engagement (anchor links, stay on student URL)
 *   - Admin sub-nav tabs: Due dates → /team/{id}/due-date/{id}, etc.
 */

const TEAM_ID = 19126;
const STUDENT_ID = 7257; // Rodrigo Admin — stable test account used in assign-course spec

test.describe('Admin - Student Detail Page', () => {

    test('should navigate to student detail page and validate tab links are present', async ({ adminStudentDetail }) => {
        // STEP 1: Navigate directly to the student detail page
        await adminStudentDetail.goto(TEAM_ID, STUDENT_ID);

        // STEP 2: Validate URL matches expected pattern
        expect(adminStudentDetail.isOnCorrectURL(TEAM_ID, STUDENT_ID)).toBeTruthy();

        // STEP 3: Validate admin navigation is still visible
        await adminStudentDetail.expectNavigationVisible();

        // STEP 4: Validate admin sub-navigation is still visible
        await adminStudentDetail.expectAdminSubNavVisible();

        // STEP 5: Validate student name heading is visible
        await adminStudentDetail.expectStudentNameHeadingVisible();

        // STEP 6: Validate in-page engagement tabs and Due dates sub-nav tab are present
        await adminStudentDetail.expectStudentRowTabsVisible();
    });

    test('should navigate through student tabs and stay within the team context', async ({ adminStudentDetail }) => {
        // STEP 1: Navigate to student detail page
        await adminStudentDetail.goto(TEAM_ID, STUDENT_ID);

        // STEP 2: Click Course Engagement tab (anchor link — stays on same student URL)
        await adminStudentDetail.clickCourseEngagementTab();
        expect(adminStudentDetail.page.url()).toContain('/student/');

        // STEP 3: Navigate back to student detail
        await adminStudentDetail.goto(TEAM_ID, STUDENT_ID);

        // STEP 4: Click Due Dates sub-nav tab — navigates to /team/.../due-date/...
        await adminStudentDetail.clickDueDatesTab();
        expect(adminStudentDetail.page.url()).toContain('due-date');
        expect(adminStudentDetail.page.url()).toContain('/team/');
    });

});
