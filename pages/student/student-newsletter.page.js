const BasePage = require('../base.page');
const StudentNavigationPage = require('./student-navigation.page');

/**
 * StudentNewsletterPage - Newsletter sidebar link (navigates current tab to partners.stormwind.com)
 * We assert the link href rather than following it — the external domain is outside our control.
 */
class StudentNewsletterPage extends BasePage {
    constructor(page) {
        super(page);
        this.navigation = new StudentNavigationPage(page);
    }

    async getNewsletterLinkHref() {
        return await this.navigation.sidebarNewsletter.getAttribute('href');
    }

    async expectNewsletterLinkVisible() {
        await this.expectVisible(this.navigation.sidebarNewsletter);
    }
}
module.exports = StudentNewsletterPage;
