const { test, expect } = require('../../fixtures/fixtures');

test.describe('Student - Send Ideas Page', () => {

    test('should navigate to Send Ideas with correct URL', async ({ studentMyClassroom }) => {
        // Fixture already starts on My Classroom — open the mobile nav to reveal sidebar links
        await studentMyClassroom.navigation.openMobileNav();

        const page = studentMyClassroom.page;
        const sendIdeasLink = page.getByRole('link', { name: ' Send Ideas' }).first();
        await Promise.all([
            page.waitForURL(/feedback\.stormwindstudios\.com/, { timeout: 30000 }),
            sendIdeasLink.click()
        ]);

        expect(page.url()).toContain('feedback.stormwindstudios.com');
    });

    test('should display main elements on Send Ideas page', async ({ studentMyClassroom }) => {
        // Fixture already starts on My Classroom — open the mobile nav to reveal sidebar links
        await studentMyClassroom.navigation.openMobileNav();

        const page = studentMyClassroom.page;
        const sendIdeasLink = page.getByRole('link', { name: ' Send Ideas' }).first();
        await Promise.all([
            page.waitForURL(/feedback\.stormwindstudios\.com/, { timeout: 30000 }),
            sendIdeasLink.click()
        ]);
        await page.waitForLoadState('domcontentloaded');

        await expect(page.getByRole('heading', { name: /Have something to say/i })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Search for requests' })).toBeVisible();
        await expect(page.getByRole('complementary', { name: 'Feedback' })
            .getByRole('link', { name: 'Create A New Post' })).toBeVisible();
    });

});
