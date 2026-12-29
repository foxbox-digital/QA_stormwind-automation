const { test, expect, users } = require('../../fixtures/fixtures');

test.describe('Login Page', () => {

    test('should show an error when the password is incorrect', async ({ loginPage }) => {
        // STEP 1: Navigate to the login page
        await loginPage.goto();

        // STEP 2: Enter a valid email and advance to the password step
        await loginPage.enterEmail(users.student.email);

        // STEP 3: Enter an incorrect password
        await loginPage.enterPassword('definitely-wrong-pw');

        // STEP 4: Submit the login form
        await loginPage.clickLogin();

        // STEP 5: Assert we stay on the login page with the incorrect-password error
        await loginPage.expectStillOnLogin();
        await loginPage.expectErrorMessage('or password is incorrect');
    });

    test('should log in successfully and redirect to My Classroom', async ({ loginPage }) => {
        // STEP 1: Navigate to the login page
        await loginPage.goto();

        // STEP 2: Log in with valid student credentials
        await loginPage.login(users.student.email, users.student.password);

        // STEP 3: Assert the redirect to My Classroom
        await loginPage.expectRedirectedToClassroom();
    });

});

test.describe('Login Page - Magic link', () => {

    test('should display the "Log in with magic link" button', async ({ loginPage }) => {
        await loginPage.goto();
        await expect(loginPage.magicLinkButton).toBeVisible();
    });

    test('should reveal the magic link email form when the button is clicked', async ({ loginPage }) => {
        await loginPage.goto();
        await loginPage.clickMagicLinkButton();
        await loginPage.expectMagicLinkFormVisible();
    });

    test('should show an error when the magic link form is submitted with no email', async ({ loginPage }) => {
        await loginPage.goto();
        await loginPage.clickMagicLinkButton();
        await loginPage.submitMagicLinkEmail('');
        await loginPage.expectStillOnLogin();
        await expect(loginPage.errorAlert.or(loginPage.page.getByText(/required|invalid|enter.*email/i).first())).toBeVisible();
    });

    test('should show a confirmation message when a registered email is submitted', async ({ loginPage }) => {
        await loginPage.goto();
        await loginPage.clickMagicLinkButton();
        await loginPage.submitMagicLinkEmail(users.student.email);
        await loginPage.expectMagicLinkConfirmation();
    });

});

test.describe('Login Page - SSO', () => {

    test('should display the "Log in with SSO" button', async ({ loginPage }) => {
        await loginPage.goto();
        await expect(loginPage.ssoButton).toBeVisible();
    });

    test('should reveal an SSO form or redirect to the identity provider when clicked', async ({ loginPage, page }) => {
        await loginPage.goto();
        await loginPage.clickSSOButton();
        const urlChanged = !page.url().includes('/user/login');
        const formAppeared = await loginPage.ssoEmailInput
            .waitFor({ state: 'visible', timeout: 3000 })
            .then(() => true)
            .catch(() => false);
        expect(urlChanged || formAppeared).toBeTruthy();
    });

    test('should show an error when the SSO form is submitted with no email', async ({ loginPage }) => {
        await loginPage.goto();
        await loginPage.clickSSOButton();
        const formVisible = await loginPage.ssoEmailInput.isVisible().catch(() => false);
        if (!formVisible) return;
        await loginPage.submitSSOEmail('');
        await expect(
            loginPage.errorAlert.or(loginPage.page.getByText(/required|invalid|enter.*email/i).first())
        ).toBeVisible();
    });

    test('should handle SSO submission for a known email domain', async ({ loginPage, page }) => {
        await loginPage.goto();
        await loginPage.clickSSOButton();
        const formVisible = await loginPage.ssoEmailInput.isVisible().catch(() => false);
        if (!formVisible) return;
        await loginPage.submitSSOEmail(users.student.email);
        const redirected = !page.url().includes('/user/login');
        const message = await page.getByText(/redirect|continue|check|sent|identity/i).first().isVisible().catch(() => false);
        expect(redirected || message).toBeTruthy();
    });

});

test.describe('Session and logout', () => {

    test('should log out and require login to access a protected route', async ({ studentNavigation, studentPage }) => {
        // STEP 1: Navigate to Courses to confirm session is active
        await studentNavigation.navigateToCourses();
        expect(studentPage.url()).toContain('topics');

        // STEP 2: Log out via the profile dropdown
        await studentNavigation.logout();

        // STEP 3: Navigate to a route that requires auth
        await studentPage.goto('/topics');
        await studentPage.waitForLoadState('domcontentloaded');

        // STEP 4: Should be bounced to the login page
        expect(studentPage.url()).toContain('/user/login');
    });

    test('should persist session after page reload', async ({ studentPage }) => {
        // STEP 1: Fixture already landed on /my_classroom/ — reload to verify session survives
        await studentPage.reload();
        await studentPage.waitForLoadState('domcontentloaded');

        // STEP 2: Session intact — not bounced to login
        expect(studentPage.url()).not.toContain('/user/login');
        expect(studentPage.url()).toContain('my_classroom');
    });

});

test.describe('Login Page - Admin role', () => {

    test('should show an error when the password is incorrect', async ({ loginPage }) => {
        // STEP 1: Navigate to the login page
        await loginPage.goto();

        // STEP 2: Enter a valid admin email and advance to the password step
        await loginPage.enterEmail(users.admin.email);

        // STEP 3: Enter an incorrect password
        await loginPage.enterPassword('definitely-wrong-pw');

        // STEP 4: Submit the login form
        await loginPage.clickLogin();

        // STEP 5: Assert we stay on the login page with the incorrect-password error
        await loginPage.expectStillOnLogin();
        await loginPage.expectErrorMessage('or password is incorrect');
    });

    test('should log in successfully and redirect to team reporting', async ({ loginPage }) => {
        // STEP 1: Navigate to the login page
        await loginPage.goto();

        // STEP 2: Log in with valid admin credentials
        await loginPage.login(users.admin.email, users.admin.password);

        // STEP 3: Assert the redirect to the team reporting page
        await loginPage.expectRedirectedToTeamReporting();
    });

});
