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

test.describe('Login Page - Magic link', () => {

    test('should display the "Log in with magic link" button', async ({ loginPage }) => {
        // STEP 1: Navigate to the login page
        await loginPage.goto();

        // STEP 2: Button is visible below the standard login form
        await expect(loginPage.magicLinkButton).toBeVisible();
    });

    test('should reveal the magic link email form when the button is clicked', async ({ loginPage }) => {
        // STEP 1: Navigate to the login page
        await loginPage.goto();

        // STEP 2: Click the magic link button
        await loginPage.clickMagicLinkButton();

        // STEP 3: A dedicated email input and send button appear
        await loginPage.expectMagicLinkFormVisible();
    });

    test('should show an error when the magic link form is submitted with no email', async ({ loginPage }) => {
        // STEP 1: Navigate and open the magic link form
        await loginPage.goto();
        await loginPage.clickMagicLinkButton();

        // STEP 2: Submit without entering an email
        await loginPage.submitMagicLinkEmail('');

        // STEP 3: An error message is displayed (page does not navigate away)
        await loginPage.expectStillOnLogin();
        await expect(loginPage.errorAlert.or(loginPage.page.getByText(/required|invalid|enter.*email/i).first())).toBeVisible();
    });

    test('should show a confirmation message when a registered email is submitted', async ({ loginPage }) => {
        // STEP 1: Navigate and open the magic link form
        await loginPage.goto();
        await loginPage.clickMagicLinkButton();

        // STEP 2: Submit with the student's registered email
        await loginPage.submitMagicLinkEmail(users.student.email);

        // STEP 3: A confirmation message appears — the actual link goes to the inbox,
        //         which is out of scope for E2E; we verify the form accepted the submission
        await loginPage.expectMagicLinkConfirmation();
    });

});

test.describe('Login Page - SSO', () => {

    test('should display the "Log in with SSO" button', async ({ loginPage }) => {
        // STEP 1: Navigate to the login page
        await loginPage.goto();

        // STEP 2: SSO button is visible below the standard login form
        await expect(loginPage.ssoButton).toBeVisible();
    });

    test('should reveal an SSO form or redirect to the identity provider when clicked', async ({ loginPage, page }) => {
        // STEP 1: Navigate to the login page
        await loginPage.goto();

        // STEP 2: Click the SSO button
        await loginPage.clickSSOButton();

        // STEP 3: Either an SSO email/domain form is shown, or the page has navigated
        //         away to the identity provider — both are valid outcomes.
        //         waitFor (not isVisible) gives the JS toggle up to 3s to settle.
        const urlChanged = !page.url().includes('/user/login');
        const formAppeared = await loginPage.ssoEmailInput
            .waitFor({ state: 'visible', timeout: 3000 })
            .then(() => true)
            .catch(() => false);
        expect(urlChanged || formAppeared).toBeTruthy();
    });

    test('should show an error when the SSO form is submitted with no email', async ({ loginPage }) => {
        // STEP 1: Navigate and open the SSO form
        await loginPage.goto();
        await loginPage.clickSSOButton();

        // STEP 2: Only run this check if an in-page SSO form was revealed
        //         (some implementations redirect directly to the IdP with no in-page form)
        const formVisible = await loginPage.ssoEmailInput.isVisible().catch(() => false);
        if (!formVisible) return;

        // STEP 3: Submit with no email
        await loginPage.submitSSOEmail('');

        // STEP 4: An error is shown; page stays on the login domain
        await expect(
            loginPage.errorAlert.or(loginPage.page.getByText(/required|invalid|enter.*email/i).first())
        ).toBeVisible();
    });

    test('should handle SSO submission for a known email domain', async ({ loginPage, page }) => {
        // STEP 1: Navigate and open the SSO form
        await loginPage.goto();
        await loginPage.clickSSOButton();

        // STEP 2: Only continue if an in-page SSO form is present
        const formVisible = await loginPage.ssoEmailInput.isVisible().catch(() => false);
        if (!formVisible) return;

        // STEP 3: Submit with the student's email
        await loginPage.submitSSOEmail(users.student.email);

        // STEP 4: Either redirects to the IdP OR shows a confirmation/next-step message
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

});
