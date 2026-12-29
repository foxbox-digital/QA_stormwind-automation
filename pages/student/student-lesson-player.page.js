const { expect } = require('@playwright/test');
const BasePage = require('../base.page');
const StudentNavigationPage = require('./student-navigation.page');

/**
 * StudentLessonPlayerPage - Individual lesson player page
 * Covers the Wistia video player, TOC sidebar, feedback widget, and supplements
 * URL pattern: /replay/{lessonNodeId}/{lesson-slug}?cid={courseNodeId}
 *
 * Default lesson: Python Foundations — intro lesson
 * URL: /replay/22009/python-course-intro?cid=22032
 *
 * Both Python Foundations and Coding AI Copilot use the identical template
 * (node--learning-object-replay--full.html.twig) so locators are reusable.
 */
class StudentLessonPlayerPage extends BasePage {
    constructor(page) {
        super(page);

        this.navigation = new StudentNavigationPage(page);

        // ── Lesson header ────────────────────────────────────────────────
        this.lessonTitle = page.locator('#learning-object__title').first();
        this.moduleTitle = page.locator('h2.learning-object__session-title').first();
        this.breadcrumbCourseLink = page.locator('nav.sw-breadcrumbs a#courseref');

        // ── Wistia Vulcan v2 player ──────────────────────────────────────
        // Big play button overlay — visible before playback; also signals player init
        this.bigPlayButton = page.locator('button.w-big-play-button');
        // Hover target: .w-ui-container wraps all Wistia UI (video itself is under the overlay)
        this.wistiaUiContainer = page.locator('.w-ui-container').first();
        // Full control bar group
        this.controlBar = page.locator('[role="group"][aria-label^="Video controls:"]');
        // Use data-handle selectors for control bar buttons — stable regardless of open/closed
        // state (title attributes change when menus open, breaking title-based locators)
        this.playButton = page.locator('[data-handle="smallPlayButton"] button');
        this.seekBar = page.locator('[role="slider"][aria-label="Seek"]');
        this.muteButton = page.locator('[data-handle="volumeButton"] button');
        // Use .first() — after a menu opens, Wistia injects additional buttons
        // (Speed, Quality, transcript viewer, etc.) inside the same data-handle container,
        // causing strict-mode violations. The toggle button is always first.
        this.captionsButton = page.locator('[data-handle="captionsButton"] button').first();
        this.settingsButton = page.locator('[data-handle="settingsButton"] button').first();
        this.fullscreenButton = page.locator('[data-handle="fullscreenControl"] button');

        // ── TOC sidebar ──────────────────────────────────────────────────
        this.tableOfContents = page.locator('.learning-object__table-of-contents');
        this.tocSessions = page.locator('section.learning-object__table-of-contents__session');
        this.activeSession = page.locator('section.learning-object__table-of-contents__session.active');
        this.tocLessonItems = page.locator('li.list-group-item[data-node-id]');
        // lesson links — click to navigate; the [data-lesson-id] attr carries the lesson node ID
        this.tocLessonLinks = page.locator('a.lesson__progress-state[data-lesson-id]');

        // ── Lesson feedback widget ───────────────────────────────────────
        // "Was this lesson helpful?" — submitting thumbs-up writes a vote; avoid in bulk
        this.feedbackWidget = page.locator('section.sw-content-feedback');
        this.feedbackThumbUp = page.locator('button[aria-label="Yes, this lesson was helpful"]');
        this.feedbackThumbDown = page.locator('button[aria-label="No, this lesson was not helpful"]');
        // Panel that expands when thumbs-down is clicked; hidden attr present when collapsed
        this.feedbackPanel = page.locator('.sw-content-feedback__panel');
        this.feedbackChips = page.locator('button.sw-chip');
        this.feedbackCancel = page.locator('.sw-content-feedback__cancel');

        // ── Supplements section ──────────────────────────────────────────
        this.supplementsSection = page.locator('.course-supplements');
        this.supplementLinks = page.locator('.course-supplements ul.list-group li.list-group-item a[rel="nofollow"]');
        this.supplementsCounter = page.locator('.supplements-counter');
        this.stormAIButton = page.locator('#stormAIButton');
    }

    // ── Navigation helpers ───────────────────────────────────────────────

    async goto() {
        await this.page.goto('/replay/22009/python-course-intro?cid=22032');
        await this.page.waitForLoadState('domcontentloaded');
        // `domcontentloaded` fires before Wistia's JS injects the player.
        // Wait for bigPlayButton in DOM (`attached`) — fires before `visible`
        // and reliably unblocks all subsequent selectors. The extra 800ms lets
        // the page finish layout before tests interact with the feedback widget.
        await this.bigPlayButton.waitFor({ state: 'attached', timeout: 15000 });
        await this.page.waitForTimeout(800);
    }

    async isOnLessonPage() {
        return this.page.url().includes('/replay/');
    }

    // Ensure the Wistia player is fully loaded and event listeners are active.
    // Waits for the settings button (last to appear), then hovers on the
    // Wistia UI container — hover is required for Wistia's click handlers to
    // respond correctly in headless mode (confirmed via DOM diagnostics).
    async revealControlBar() {
        await this.settingsButton.waitFor({ state: 'visible', timeout: 15000 });
        await this.wistiaUiContainer.hover({ force: true });
        await this.page.waitForTimeout(400);
    }

    async getLessonTitle() {
        return this.lessonTitle.textContent();
    }

    // Returns the video duration in seconds from aria-valuemax on the seek slider.
    // Waits for the attribute to be populated — Wistia sets it after manifest load,
    // which can lag behind settingsButton visibility on slow connections.
    async getVideoDuration() {
        await expect(this.seekBar).toHaveAttribute('aria-valuemax', /\d+/, { timeout: 10000 });
        const max = await this.seekBar.getAttribute('aria-valuemax');
        return parseInt(max, 10);
    }

    // REUSE_METHOD: clickTocLessonAt
    async clickTocLessonAt(index) {
        const link = this.tocLessonLinks.nth(index);
        const isMobile = await this.navigation.isMobileViewport();
        if (isMobile) {
            // Mobile lesson player intercepts TOC link clicks with AJAX and loads the
            // lesson in-place without URL change. Navigate directly via href instead.
            const href = await link.getAttribute('href').catch(() => null);
            if (href) {
                await this.page.goto(href);
                await this.page.waitForLoadState('domcontentloaded');
                return;
            }
        }
        const currentUrl = this.page.url();
        // Desktop: click triggers full navigation. waitForURL predicate uses .href
        // (predicate receives a URL object, not a string). Require a DIFFERENT replay
        // URL so the predicate doesn't resolve immediately on the current URL.
        // domcontentloaded because Wistia keeps network busy after navigation.
        await Promise.all([
            this.page.waitForURL(url => url.href.includes('/replay/') && url.href !== currentUrl,
                { waitUntil: 'domcontentloaded' }),
            link.click({ force: true }),
        ]);
    }

    // REUSE_METHOD: clickSettingsButton
    async clickSettingsButton() {
        // force:true bypasses Playwright's pointer-interception check; Wistia
        // overlays intercept pointer events on the natural click path.
        await this.settingsButton.click({ force: true });
    }

    // REUSE_METHOD: clickCaptionsButton
    async clickCaptionsButton() {
        await this.captionsButton.click({ force: true });
    }

    // REUSE_METHOD: clickThumbsDown
    async clickThumbsDown() {
        // Scroll into view first — the feedback widget is below the fold and force:true
        // skips the implicit scroll, so the click fires off-screen and the handler never runs.
        await this.feedbackThumbDown.scrollIntoViewIfNeeded();
        await this.feedbackThumbDown.click({ force: true });
        await this.feedbackPanel.waitFor({ state: 'visible', timeout: 10000 });
    }

    // REUSE_METHOD: clickFeedbackCancel
    async clickFeedbackCancel() {
        await this.feedbackCancel.click();
        // Wait for the panel to be hidden again before asserting
        await this.feedbackPanel.waitFor({ state: 'hidden', timeout: 5000 });
    }

    // ── Assertions ───────────────────────────────────────────────────────

    async expectLessonTitleVisible() {
        await this.expectVisible(this.lessonTitle);
    }

    async expectControlBarVisible() {
        await this.expectVisible(this.controlBar);
    }

    async expectPlayButtonVisible() {
        await this.expectVisible(this.playButton);
    }

    async expectMuteButtonVisible() {
        // Wistia removes the volume/mute button on mobile (device hardware buttons control volume).
        const isMobile = await this.navigation.mobileNavToggle.isVisible();
        if (isMobile) return;
        await this.expectVisible(this.muteButton);
    }

    async expectCaptionsButtonVisible() {
        await this.expectVisible(this.captionsButton);
    }

    async expectSettingsButtonVisible() {
        await this.expectVisible(this.settingsButton);
    }

    async expectFullscreenButtonVisible() {
        await this.expectVisible(this.fullscreenButton);
    }

    async expectTocVisible() {
        await this.expectVisible(this.tableOfContents);
    }

    async expectActiveSessionVisible() {
        await this.expectVisible(this.activeSession);
    }

    async expectFeedbackWidgetVisible() {
        await this.expectVisible(this.feedbackWidget);
    }

    async expectThumbsUpVisible() {
        await this.expectVisible(this.feedbackThumbUp);
    }

    async expectThumbsDownVisible() {
        await this.expectVisible(this.feedbackThumbDown);
    }

    async expectFeedbackPanelVisible() {
        await this.expectVisible(this.feedbackPanel);
    }

    async expectFeedbackPanelHidden() {
        await this.expectHidden(this.feedbackPanel);
    }

    async expectFeedbackChipsVisible() {
        const count = await this.feedbackChips.count();
        if (count === 0) throw new Error('No feedback chip buttons found in expanded panel');
        await this.expectVisible(this.feedbackChips.first());
    }
}

module.exports = StudentLessonPlayerPage;
