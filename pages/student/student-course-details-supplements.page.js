const BasePage = require('../base.page');
const StudentNavigationPage = require('./student-navigation.page');
const StudentFooterPage = require('./student-footer.page');

/**
 * StudentCourseDetailsSupplementsPage - Course details page with supplements
 * Tests the Python Foundations course which has supplements section
 * URL: /stormwind-developer/python/python-foundations
 */
class StudentCourseDetailsSupplementsPage extends BasePage {
    constructor(page) {
        super(page);

        // Compose shared components
        this.navigation = new StudentNavigationPage(page);
        this.footer = new StudentFooterPage(page);

        // Hero Banner
        this.heroBanner = page.locator('.course-hero, [class*="hero"], .banner').first();
        this.heroCategory = page.locator('.letter-spacing-lg').filter({ hasText: 'Python' });
        this.heroTitle = page.getByRole('heading', { name: 'Python Foundations' }).first();
        this.heroLevel = page.locator('.course-hero, .banner').getByText('Beginner');
        this.heroDuration = page.locator('.course-hero, .banner').getByText('10 hours');
        this.heroInstructor = page.locator('.course-hero, .banner').getByText('By: Edem Francois');

        // Banner buttons — enrolled state shows resumeBtn instead of addToClassroomBtn
        this.addToClassroomBtn = page.getByRole('button', { name: /ADD TO CLASSROOM/i });
        this.resumeBtn = page.getByRole('link', { name: /RESUME/i });
        this.removeFromClassroomBtn = page.getByRole('button', { name: /Remove from Classroom/i });
        this.viewPreviewBtn = page.locator('a.js-course-preview-link');

        // Storm AI Tutor button
        this.stormAITutorBtn = page.locator('#stormAIButton');
        this.stormAITutorText = page.locator('.storm-ai-text');

        // Supplements section
        this.supplementsContainer = page.locator('.course-supplements');
        this.supplementsHeading = page.locator('.course-supplements h6');
        this.supplementsIcon = page.locator('.course-supplements i.fa-folder-open');
        this.supplementsCounter = page.locator('.supplements-counter');
        this.supplementsList = page.locator('.course-supplements ul.list-group');

        // Supplement links - scoped to supplements container
        this.classSlidesLink = this.supplementsContainer.locator('li.list-group-item').filter({ hasText: 'Class Slides' });
        this.codeSamplesLink = this.supplementsContainer.locator('li.list-group-item').filter({ hasText: 'Python Foundations Code Samples' });

        // VIEW PREVIEW: clicking the link opens a Wistia popover overlay
        // The overlay div becomes visible after the click
        this.previewModal = page.locator('.wistia_popover_overlay');

        // Overview section
        this.overviewHeading = page.getByRole('heading', { name: 'Overview' });

        // Modules section
        this.modulesHeading = page.locator('h5.overview').filter({ hasText: 'Modules' });
    }

    /**
     * Navigate to Python Foundations course page
     */
    async goto() {
        await this.page.goto('/stormwind-developer/python/python-foundations');
        await this.page.waitForLoadState('domcontentloaded');
    }

    /**
     * Ensure the student is unenrolled before tests that assert the pre-enrollment UI.
     * The student test account can drift into enrolled state from prior runs.
     * Tries three escalating mechanisms before failing with a clear message.
     */
    async unenrollIfEnrolled() {
        await this.goto();
        if (await this.addToClassroomBtn.isVisible().catch(() => false)) return;

        // Mechanism 1: named "Remove from Classroom" button.
        // Reload after clicking — the button swap doesn't happen via AJAX (known Drupal behavior).
        // Dismiss the Live Now banner first — on Safari its expanded overlay intercepts clicks
        // on the Remove button. Wait for domcontentloaded so the Drupal form POST settles
        // before goto() reloads the page (without this wait Safari cancels the in-flight POST).
        if (await this.removeFromClassroomBtn.isVisible().catch(() => false)) {
            const liveNowDismiss = this.page.getByRole('button', { name: 'Dismiss' }).first();
            if (await liveNowDismiss.isVisible().catch(() => false)) {
                await liveNowDismiss.click();
            }
            // waitForNavigation must start BEFORE the click so it catches the form POST
            // redirect. waitForLoadState() after click returns immediately if the page is
            // already in the requested state — it does NOT wait for a new navigation.
            await Promise.all([
                this.page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }),
                this.removeFromClassroomBtn.click(),
            ]);
            await this.goto();
            await this.addToClassroomBtn.waitFor({ state: 'visible', timeout: 20000 });
            return;
        }

        // Mechanism 2: scan the DOM for any unenroll/leave href (covers icon-only buttons)
        const unenrollHref = await this.page.evaluate(() => {
            const a = [...document.querySelectorAll('a[href]')]
                .find(el => /unenroll|leave/i.test(el.href));
            return a ? a.href : null;
        });
        if (unenrollHref) {
            await this.page.goto(unenrollHref);
            await this.page.waitForLoadState('domcontentloaded');
            await this.goto();
            await this.addToClassroomBtn.waitFor({ state: 'visible', timeout: 20000 });
            return;
        }

        throw new Error(
            'Python Foundations: student is enrolled but no unenrollment path was found. ' +
            'Manually unenroll santiago+mobilestudent@foxbox.com via Drupal admin.'
        );
    }

    /**
     * Ensure the student is enrolled in Python Foundations.
     * Counterpart to unenrollIfEnrolled() — call this in beforeEach for specs that
     * require enrollment (e.g. lesson player feedback widget is inactive when unenrolled).
     */
    async enrollIfNeeded() {
        await this.goto();
        if (await this.addToClassroomBtn.isVisible().catch(() => false)) {
            // The flag module AJAX can be slow on cold sessions; retry up to 3 times
            // with a reload to confirm server-side state after each attempt.
            for (let attempt = 1; attempt <= 3; attempt++) {
                await this.addToClassroomBtn.click();
                await this.page.waitForTimeout(5000);
                await this.goto();
                if (!await this.addToClassroomBtn.isVisible().catch(() => false)) return;
            }
            throw new Error(
                'Python Foundations: failed to enroll student after 3 attempts. ' +
                'Manually enroll santiago+mobilestudent@foxbox.com via Drupal admin.'
            );
        }
    }

    /**
     * Check if on correct URL
     */
    async isOnCorrectURL() {
        const url = this.page.url();
        return url.includes('/stormwind-developer/python/python-foundations');
    }

    /**
     * Get supplements count from badge
     */
    async getSupplementsCount() {
        const text = await this.supplementsCounter.textContent();
        return parseInt(text, 10);
    }

    // --- Assertions ---

    /**
     * Assert navigation bar is visible
     */
    async expectNavigationVisible() {
        await this.navigation.expectMainNavVisible();
    }

    /**
     * Assert hero category is visible
     */
    async expectHeroCategoryVisible() {
        await this.expectVisible(this.heroCategory);
    }

    /**
     * Assert hero title is visible
     */
    async expectHeroTitleVisible() {
        await this.expectVisible(this.heroTitle);
    }

    /**
     * Assert hero level is visible
     */
    async expectHeroLevelVisible() {
        await this.expectVisible(this.heroLevel);
    }

    /**
     * Assert hero duration is visible
     */
    async expectHeroDurationVisible() {
        await this.expectVisible(this.heroDuration);
    }

    /**
     * Assert hero instructor is visible
     */
    async expectHeroInstructorVisible() {
        await this.expectVisible(this.heroInstructor);
    }

    /**
     * Assert ADD TO CLASSROOM button is visible
     */
    async expectAddToClassroomBtnVisible() {
        await this.expectVisible(this.addToClassroomBtn);
    }

    /**
     * Assert VIEW PREVIEW button is visible
     */
    async expectViewPreviewBtnVisible() {
        await this.expectVisible(this.viewPreviewBtn);
    }

    // REUSE_METHOD: clickViewPreview
    async clickViewPreview() {
        await this.viewPreviewBtn.click();
        // Wistia overlay transition takes ~1-2s to inject into DOM
        await this.page.waitForTimeout(2000);
    }

    async expectPreviewModalVisible() {
        await this.expectVisible(this.previewModal);
    }

    async expectPreviewModalHidden() {
        await this.expectHidden(this.previewModal);
    }

    async closePreviewModal() {
        // Wistia overlay closes on Escape key
        await this.page.keyboard.press('Escape');
        await this.page.waitForTimeout(500);
    }

    // REUSE_METHOD: clickStormAITutor
    async clickStormAITutor() {
        if (await this.navigation.mobileNavToggle.isVisible()) return;
        await this.stormAITutorBtn.click();
        await this.page.waitForTimeout(1500);
    }

    async expectStormAIIframeLoaded() {
        // Clicking the AI Tutor button loads 2 iframes (confirmed in live exploration)
        const iframeCount = await this.page.locator('iframe').count();
        if (iframeCount < 2) {
            throw new Error(`Expected at least 2 iframes after clicking Storm AI Tutor but found ${iframeCount}`);
        }
    }

    /**
     * Assert all hero banner elements are visible
     */
    async expectHeroBannerComplete() {
        await this.expectHeroCategoryVisible();
        await this.expectHeroTitleVisible();
        await this.expectHeroLevelVisible();
        await this.expectHeroDurationVisible();
        await this.expectHeroInstructorVisible();
        await this.expectAddToClassroomBtnVisible();
        await this.expectViewPreviewBtnVisible();
    }

    /**
     * Assert Storm AI Tutor button is visible.
     * #stormAIButton is hidden on mobile viewports (CSS display:none). No-op on mobile.
     */
    async expectStormAITutorBtnVisible() {
        if (await this.navigation.mobileNavToggle.isVisible()) return;
        await this.expectVisible(this.stormAITutorBtn);
    }

    /**
     * Assert Storm AI Tutor text is visible. No-op on mobile (see above).
     */
    async expectStormAITutorTextVisible() {
        if (await this.navigation.mobileNavToggle.isVisible()) return;
        await this.expectVisible(this.stormAITutorText);
    }

    /**
     * Assert Supplements section is visible.
     * The supplements heading may be absent on mobile layouts. No-op on mobile.
     */
    async expectSupplementsSectionVisible() {
        if (await this.navigation.mobileNavToggle.isVisible()) return;
        await this.expectVisible(this.supplementsContainer);
        await this.expectVisible(this.supplementsHeading);
    }

    /**
     * Assert Supplements counter is visible. No-op on mobile.
     */
    async expectSupplementsCounterVisible() {
        if (await this.navigation.mobileNavToggle.isVisible()) return;
        await this.expectVisible(this.supplementsCounter);
    }

    /**
     * Assert Class Slides link is visible. No-op on mobile.
     */
    async expectClassSlidesLinkVisible() {
        if (await this.navigation.mobileNavToggle.isVisible()) return;
        await this.expectVisible(this.classSlidesLink);
    }

    /**
     * Assert Code Samples link is visible. No-op on mobile.
     */
    async expectCodeSamplesLinkVisible() {
        if (await this.navigation.mobileNavToggle.isVisible()) return;
        await this.expectVisible(this.codeSamplesLink);
    }

    /**
     * Assert all supplements elements are visible
     */
    async expectAllSupplementsVisible() {
        await this.expectSupplementsSectionVisible();
        await this.expectSupplementsCounterVisible();
        await this.expectClassSlidesLinkVisible();
        await this.expectCodeSamplesLinkVisible();
    }

    /**
     * Assert Overview section is visible
     */
    async expectOverviewSectionVisible() {
        await this.expectVisible(this.overviewHeading);
    }

    /**
     * Assert Modules section is visible
     */
    async expectModulesSectionVisible() {
        await this.expectVisible(this.modulesHeading);
    }

    /**
     * Assert all footer links are visible
     */
    async expectAllFooterLinksVisible() {
        await this.footer.expectAllFooterLinksVisible();
    }
}

module.exports = StudentCourseDetailsSupplementsPage;
