const { test, expect } = require('../../fixtures/fixtures');

/**
 * Student - Notifications Tests
 * Tests the notifications bell badge and notification widget in the main navigation.
 *
 * On desktop viewports (≥992px) the notification widget block
 * (#block-notificationwidgetblock) is always visible (d-none d-lg-block).
 * The bell badge (a[href="#notifications-panel"]) is a Bootstrap dropdown
 * toggle that opens a mobile-only dropdown version of the same list.
 */
test.describe('Student - Notifications', () => {

    test('should display the notifications bell badge in the main navigation', async ({ studentNavigation }) => {
        // STEP 1: Land on a stable authenticated page
        await studentNavigation.navigateToCourses();

        // STEP 2: Open mobile nav — the bell badge is inside the collapsed hamburger menu
        await studentNavigation.openMobileNav();

        // STEP 3: Notifications bell badge link is present in the expanded nav
        await studentNavigation.expectNotificationsBadgeVisible();
    });

    test('should render notification items via the mobile bell badge dropdown', async ({ studentNavigation, studentPage }) => {
        // STEP 1: Land on a stable authenticated page
        await studentNavigation.navigateToCourses();

        // STEP 2: Open mobile nav and click the bell badge to open the dropdown
        // (#block-notificationwidgetblock has d-none d-lg-block — hidden on mobile)
        await studentNavigation.openMobileNav();
        await studentNavigation.notificationsBadgeLink.click();

        // STEP 3: Dropdown contains at least one notification item OR a "no notifications" message
        const itemCount = await studentNavigation.notificationItems.count();
        const emptyMsg = studentPage.getByText(/no notifications|you're all caught up|nothing here/i).first();
        const hasEmptyMsg = await emptyMsg.isVisible().catch(() => false);
        expect(itemCount > 0 || hasEmptyMsg).toBeTruthy();
    });

});
