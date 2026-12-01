const { test, expect } = require('../../fixtures/fixtures');

test.describe('Student - Newsletter Link', () => {
    test('newsletter sidebar link points to partners.stormwind.com', async ({ studentNewsletter }) => {
        await studentNewsletter.navigation.navigateToMyClassroom();
        await studentNewsletter.expectNewsletterLinkVisible();
        const href = await studentNewsletter.getNewsletterLinkHref();
        expect(href).toMatch(/partners\.stormwind\.com\/.*newsletter/i);
    });
});
