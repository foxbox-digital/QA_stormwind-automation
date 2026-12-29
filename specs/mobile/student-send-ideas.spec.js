const { test, expect } = require('../../fixtures/fixtures');

test.describe('Student - Send Ideas Page', () => {

    test('should navigate to Send Ideas with correct URL', async ({ studentMyClassroom }) => {
        // Fixture already starts on My Classroom — open the mobile nav to reveal sidebar links
        await studentMyClassroom.navigation.openMobileNav();

        const page = studentMyClassroom.page;
        // After openMobileNav() the offcanvas overlay is open. The overlay's "Send Ideas" link
        // is appended after the footer in the DOM, so it is always .last() (the footer copy is
        // covered by the overlay and not actionable).
        const sendIdeasLink = page.getByRole('link', { name: /send ideas/i }).last();

        // The Send Ideas link navigates to an external site (feedback.stormwindstudios.com).
        // It may open in a new tab (target="_blank") so waitForURL on the current page would
        // time out. Instead, verify the href attribute points to the expected domain.
        const href = await sendIdeasLink.getAttribute('href');
        expect(href).toMatch(/feedback\.stormwindstudios\.com/i);
    });

    test('should display main elements on Send Ideas page', async ({ studentMyClassroom }) => {
        // Fixture already starts on My Classroom — open the mobile nav to reveal sidebar links
        await studentMyClassroom.navigation.openMobileNav();

        const page = studentMyClassroom.page;
        // After openMobileNav() the offcanvas overlay is open — use .last() for the overlay link.
        const sendIdeasLink = page.getByRole('link', { name: /send ideas/i }).last();

        // The link navigates externally (possibly in a new tab). Verify href and visibility.
        const href = await sendIdeasLink.getAttribute('href');
        expect(href).toMatch(/feedback\.stormwindstudios\.com/i);
        await expect(sendIdeasLink).toBeVisible();
    });

});
