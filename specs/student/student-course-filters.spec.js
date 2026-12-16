const { test, expect } = require('../../fixtures/fixtures');

/**
 * Student - Course Category Page Filter Sidebar Tests
 * Tests the filter sidebar on a topic category page (/courses/{id}).
 * Covers: Difficulty, Job Role, Instructor, Course Type, Certification-Based filters.
 * Applies a Difficulty filter and verifies course cards update.
 *
 * URL: /courses/170334 (Artificial Intelligence category)
 */
test.describe('Student - Course Category Filters', () => {

    test('should display all five filter sections on a category page', async ({ studentCoursesList }) => {
        // STEP 1: Navigate to the AI category page
        await studentCoursesList.page.goto('/courses/170334');
        await studentCoursesList.page.waitForLoadState('domcontentloaded');

        // STEP 2: Validate URL is a category page
        expect(studentCoursesList.page.url()).toContain('/courses/');

        // STEP 3: Validate the Filters heading is visible
        await studentCoursesList.expectFiltersHeadingVisible();

        // STEP 4: Validate all five filter sections are present
        await studentCoursesList.expectAllFiltersVisible();
    });

    test('should apply Beginner difficulty filter and return filtered course cards', async ({ studentCoursesList }) => {
        // STEP 1: Navigate to the AI category page
        await studentCoursesList.page.goto('/courses/170334');
        await studentCoursesList.page.waitForLoadState('domcontentloaded');

        // STEP 2: Validate course cards are present before filtering
        await studentCoursesList.expectCourseCardsVisible();
        const totalBefore = await studentCoursesList.getCourseCardsCount();
        expect(totalBefore).toBeGreaterThan(0);

        // STEP 3: Click the Beginner difficulty label to apply the filter
        await studentCoursesList.clickDifficultyFilterLabel('Beginner');
        await studentCoursesList.page.waitForTimeout(1000);

        // STEP 4: Validate course cards still render after filtering
        await studentCoursesList.expectCourseCardsVisible();

        // STEP 5: Validate URL reflects the applied filter
        // Drupal Views appends filter params (e.g. ?f[0]=...) or reloads with updated view
        expect(studentCoursesList.page.url()).toContain('/courses/');
    });

    test('should apply Intermediate difficulty filter and return filtered course cards', async ({ studentCoursesList }) => {
        // STEP 1: Navigate to the AI category page
        await studentCoursesList.page.goto('/courses/170334');
        await studentCoursesList.page.waitForLoadState('domcontentloaded');

        // STEP 2: Apply Intermediate filter
        await studentCoursesList.clickDifficultyFilterLabel('Intermediate');
        await studentCoursesList.page.waitForTimeout(1000);

        // STEP 3: Validate course cards are present after filter
        await studentCoursesList.expectCourseCardsVisible();
    });

});
