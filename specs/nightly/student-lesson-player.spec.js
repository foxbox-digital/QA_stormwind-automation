const { test, expect } = require('../../fixtures/fixtures');

/**
 * Student - Lesson Player Tests (Nightly)
 * Mirror of specs/student/student-lesson-player.spec.js for CI nightly runs.
 *
 * Tests the Wistia video player, TOC sidebar, feedback widget, and supplements
 * on individual lesson pages (/replay/{lessonId}/{slug}?cid={courseId}).
 *
 * Target: Python Foundations — Intro Lesson
 * URL: /replay/22009/python-course-intro?cid=22032
 *
 * NOTE: Tests are intentionally read-only / non-state-changing.
 * - Feedback thumbs-up is NOT clicked (would write a vote to the API).
 * - Video play is NOT triggered (would mark the lesson as in-progress/complete).
 * - Thumbs-down only expands the local panel; Cancel closes it without sending.
 */
test.describe('Student - Lesson Player', () => {

    test.beforeEach(async ({ studentCourseDetailsSupplements }) => {
        // The supplements spec unenrolls the student from Python Foundations;
        // the lesson feedback widget is inactive for unenrolled students.
        await studentCourseDetailsSupplements.enrollIfNeeded();
    });

    test('should load lesson page with correct title and breadcrumb', async ({ studentLessonPlayer }) => {
        // STEP 1: Navigate to Python Foundations intro lesson
        await studentLessonPlayer.goto();

        // STEP 2: Lesson title heading is present
        await studentLessonPlayer.expectLessonTitleVisible();
        const title = await studentLessonPlayer.getLessonTitle();
        expect(title.trim().length).toBeGreaterThan(0);

        // STEP 3: Breadcrumb contains a link back to the course detail page
        await expect(studentLessonPlayer.breadcrumbCourseLink).toBeVisible();
    });

    test('should render the Wistia player control bar with all expected controls', async ({ studentLessonPlayer }) => {
        // STEP 1: Navigate to lesson
        await studentLessonPlayer.goto();

        // STEP 2: Hover over the video to reveal the Wistia control bar
        await studentLessonPlayer.revealControlBar();

        // STEP 3: Control bar group is visible
        await studentLessonPlayer.expectControlBarVisible();

        // STEP 4: All five standard Wistia controls are accessible
        await studentLessonPlayer.expectMuteButtonVisible();
        await studentLessonPlayer.expectCaptionsButtonVisible();
        await studentLessonPlayer.expectSettingsButtonVisible();
        await studentLessonPlayer.expectFullscreenButtonVisible();
    });

    test('should expose a seek bar with a valid positive video duration', async ({ studentLessonPlayer }) => {
        // STEP 1: Navigate to lesson
        await studentLessonPlayer.goto();

        // STEP 2: Hover to reveal controls
        await studentLessonPlayer.revealControlBar();

        // STEP 3: Seek slider is present and aria-valuemax reports a real duration (> 0)
        await expect(studentLessonPlayer.seekBar).toBeVisible();
        const duration = await studentLessonPlayer.getVideoDuration();
        expect(duration).toBeGreaterThan(0);
    });

    test('should open the settings menu when the settings button is clicked', async ({ studentLessonPlayer }) => {
        // Settings menu contains the playback speed options.

        // STEP 1: Navigate and reveal controls
        await studentLessonPlayer.goto();
        await studentLessonPlayer.revealControlBar();

        // STEP 2: Click the settings button
        await studentLessonPlayer.clickSettingsButton();

        // STEP 3: aria-expanded transitions to true, confirming the menu opened
        await expect(studentLessonPlayer.settingsButton).toHaveAttribute('aria-expanded', 'true');
    });

    test('should open the captions menu when the captions button is clicked', async ({ studentLessonPlayer }) => {
        // Captions menu exposes 3 language tracks: English, Français, Español.

        // STEP 1: Navigate and reveal controls
        await studentLessonPlayer.goto();
        await studentLessonPlayer.revealControlBar();

        // STEP 2: Click the captions button
        await studentLessonPlayer.clickCaptionsButton();

        // STEP 3: aria-expanded transitions to true, confirming the menu opened
        await expect(studentLessonPlayer.captionsButton).toHaveAttribute('aria-expanded', 'true');
    });

    test('should display the TOC sidebar with module sections and lesson items', async ({ studentLessonPlayer }) => {
        // STEP 1: Navigate to lesson and wait for Wistia to finish loading
        // (Wistia layout shifts can make the sidebar temporarily unavailable
        // right at domcontentloaded; revealControlBar() gates on player readiness)
        await studentLessonPlayer.goto();
        await studentLessonPlayer.revealControlBar();

        // STEP 2: TOC container is visible
        await studentLessonPlayer.expectTocVisible();

        // STEP 3: At least one module section is present
        const sessionCount = await studentLessonPlayer.tocSessions.count();
        expect(sessionCount).toBeGreaterThan(0);

        // STEP 4: Multiple lesson items are listed
        const lessonCount = await studentLessonPlayer.tocLessonItems.count();
        expect(lessonCount).toBeGreaterThan(1);
    });

    test('should mark the current lesson module as active in the TOC', async ({ studentLessonPlayer }) => {
        // STEP 1: Navigate to lesson
        await studentLessonPlayer.goto();

        // STEP 2: Exactly one session section carries the active class
        await studentLessonPlayer.expectActiveSessionVisible();
    });

    test('should navigate to a different lesson when clicking a TOC lesson link', async ({ studentLessonPlayer, studentPage }) => {
        // STEP 1: Navigate to Python Foundations intro lesson
        await studentLessonPlayer.goto();
        const originalUrl = studentPage.url();

        // STEP 2: Click the second lesson link in the TOC (index 1, skipping current)
        await studentLessonPlayer.clickTocLessonAt(1);

        // STEP 3: URL changes to a different /replay/ lesson page
        expect(studentPage.url()).toContain('/replay/');
        expect(studentPage.url()).not.toBe(originalUrl);
    });

    test('should display the lesson feedback widget with thumbs-up and thumbs-down buttons', async ({ studentLessonPlayer }) => {
        // STEP 1: Navigate to lesson
        await studentLessonPlayer.goto();

        // STEP 2: "Was this lesson helpful?" widget is visible
        await studentLessonPlayer.expectFeedbackWidgetVisible();

        // STEP 3: Both vote buttons are present
        await studentLessonPlayer.expectThumbsUpVisible();
        await studentLessonPlayer.expectThumbsDownVisible();
    });

    test('should expand feedback detail panel on No click and collapse it on Cancel', async ({ studentLessonPlayer }) => {
        // Clicking thumbs-down expands the chip panel WITHOUT submitting anything.
        // Cancel closes the panel without sending feedback — no API write occurs.

        // STEP 1: Navigate to lesson
        await studentLessonPlayer.goto();

        // STEP 2: Click the thumbs-down button to expand the detail panel
        await studentLessonPlayer.clickThumbsDown();

        // STEP 3: Feedback chip panel is now visible
        await studentLessonPlayer.expectFeedbackPanelVisible();
        await studentLessonPlayer.expectFeedbackChipsVisible();

        // STEP 4: Click Cancel to close the panel without submitting
        await studentLessonPlayer.clickFeedbackCancel();
        await studentLessonPlayer.expectFeedbackPanelHidden();
    });

});
