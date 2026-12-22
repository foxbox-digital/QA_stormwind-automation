const { test, expect } = require('../../fixtures/fixtures');

test.describe('Student - Newsletter Link', () => {
    test('newsletter sidebar link points to partners.stormwind.com', async ({ studentNewsletter }) => {
        // Fixture already starts on My Classroom — open the mobile nav to reveal sidebar links
        await studentNewsletter.navigation.openMobileNav();
        await studentNewsletter.expectNewsletterLinkVisible();
        const href = await studentNewsletter.getNewsletterLinkHref();
        expect(href).toMatch(/partners\.stormwind\.com\/.*newsletter/i);
    });
});
