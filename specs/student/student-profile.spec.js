const { test, expect } = require('../../fixtures/fixtures');

/**
 * Student - My Profile Page Tests
 * Covers all four profile tabs:
 *   Basic Information: /user/{id}/profile/basic_information/edit
 *   My Goals:          /user/{id}/profile/my_goals/edit
 *   Security:          /user/{id}/profile/security
 *   Activity:          /user/{id}/profile/activity
 *
 * Read-only validation only — no form submissions to avoid mutating test data.
 */

const STUDENT_USER_ID = 145163;

test.describe('Student - My Profile - Basic Information', () => {

    test('should display Basic Information page with profile fields and tabs', async ({ studentProfile }) => {
        // STEP 1: Navigate to Basic Information tab
        await studentProfile.gotoBasicInfo(STUDENT_USER_ID);

        // STEP 2: Validate URL
        expect(studentProfile.isOnBasicInfoURL()).toBeTruthy();

        // STEP 3: Validate "My Profile" heading
        await studentProfile.expectProfileHeadingVisible();

        // STEP 4: Validate profile sub-navigation tabs are visible
        await studentProfile.expectProfileTabsVisible();

        // STEP 5: Validate Display Name and Job Title fields
        await studentProfile.expectDisplayNameInputVisible();
        await studentProfile.expectJobTitleInputVisible();

        // STEP 6: Validate profile picture upload area is present
        await studentProfile.expectProfilePictureUploadVisible();

        // STEP 7: Validate Save button is present
        await studentProfile.expectSaveBtnVisible();
    });

});

test.describe('Student - My Profile - My Goals', () => {

    test('should display My Goals page with monthly hours selector', async ({ studentProfile }) => {
        // STEP 1: Navigate to My Goals tab
        await studentProfile.gotoMyGoals(STUDENT_USER_ID);

        // STEP 2: Validate URL
        expect(studentProfile.isOnMyGoalsURL()).toBeTruthy();

        // STEP 3: Validate "My Profile" heading persists across tabs
        await studentProfile.expectProfileHeadingVisible();

        // STEP 4: Validate monthly hours select dropdown is visible
        await studentProfile.expectMonthlyHoursSelectVisible();

        // STEP 5: Validate the dropdown contains selectable hour options
        const options = await studentProfile.getMonthlyHoursOptions();
        expect(options.length).toBeGreaterThan(0);
    });

});

test.describe('Student - My Profile - Security', () => {

    test('should display Security page with change-password form fields', async ({ studentProfile }) => {
        // STEP 1: Navigate to Security tab
        await studentProfile.gotoSecurity(STUDENT_USER_ID);

        // STEP 2: Validate URL
        expect(studentProfile.isOnSecurityURL()).toBeTruthy();

        // STEP 3: Validate "My Profile" heading persists
        await studentProfile.expectProfileHeadingVisible();

        // STEP 4: Validate Current Password, New Password, and Confirm Password fields
        await studentProfile.expectPasswordFieldsVisible();
    });

});

test.describe('Student - My Profile - Activity', () => {

    test('should display Activity page with at least one activity entry', async ({ studentProfile }) => {
        // STEP 1: Navigate to Activity tab
        await studentProfile.gotoActivity(STUDENT_USER_ID);

        // STEP 2: Validate URL
        expect(studentProfile.isOnActivityURL()).toBeTruthy();

        // STEP 3: Validate "My Profile" heading persists
        await studentProfile.expectProfileHeadingVisible();

        // STEP 4: Validate at least one activity item is listed
        await studentProfile.expectActivityListVisible();
    });

});

test.describe('Student - My Profile - Tab Navigation', () => {

    test('should navigate between all four profile tabs and land on correct URLs', async ({ studentProfile }) => {
        // Start on Basic Information
        await studentProfile.gotoBasicInfo(STUDENT_USER_ID);
        expect(studentProfile.isOnBasicInfoURL()).toBeTruthy();

        // STEP 1: Click My Goals tab
        await studentProfile.clickTabMyGoals();
        expect(studentProfile.isOnMyGoalsURL()).toBeTruthy();

        // STEP 2: Click Security tab
        await studentProfile.clickTabSecurity();
        expect(studentProfile.isOnSecurityURL()).toBeTruthy();

        // STEP 3: Click Activity tab
        await studentProfile.clickTabActivity();
        expect(studentProfile.isOnActivityURL()).toBeTruthy();

        // STEP 4: Click My Profile (Basic Information) tab to return
        await studentProfile.clickTabBasicInfo();
        expect(studentProfile.isOnBasicInfoURL()).toBeTruthy();
    });

});
