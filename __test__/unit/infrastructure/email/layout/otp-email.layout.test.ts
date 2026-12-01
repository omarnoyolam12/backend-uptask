import {
    buildOtpEmailLayout,
    escapeHtml,
} from '../../../../../src/infrastructure/email/layout/otp-email.layout';

describe('otp-email.layout', () => {
    it('escapeHtml should escape &, <, >, ", and single quote', () => {
        expect(escapeHtml(`<script attr="a" single='b'>&</script>`)).toBe(
            '&lt;script attr=&quot;a&quot; single=&#39;b&#39;&gt;&amp;&lt;/script&gt;',
        );
    });

    it('should build HTML escaping dynamic fields and rendering manual entry notice when confirmUrl is omitted', () => {
        const html = buildOtpEmailLayout({
            pageTitle: 'Title <1>',
            heading: 'Heading & Test',
            name: 'Omar <Dev>',
            introHtml: '<p>Intro</p>',
            code: '123456',
            noticeHtml: '<p>Notice</p>',
        });

        expect(html).toContain('<title>Title &lt;1&gt;</title>');
        expect(html).toContain('Heading &amp; Test');
        expect(html).toContain('Hola, Omar &lt;Dev&gt;');
        expect(html).toContain('123456');
        expect(html).toContain('Ingresa este código en la aplicación para confirmar tu cuenta.');
        expect(html).not.toContain('Confirmar cuenta automáticamente');
    });

    it('should render CTA button when confirmUrl is provided', () => {
        const html = buildOtpEmailLayout({
            pageTitle: 'Title',
            heading: 'Heading',
            name: 'Omar',
            introHtml: 'Intro',
            code: '654321',
            noticeHtml: 'Notice',
            confirmUrl: 'https://uptask.dev/confirm?token=a&b=1',
        });

        expect(html).toContain('href="https://uptask.dev/confirm?token=a&amp;b=1"');
        expect(html).toContain('Confirmar cuenta automáticamente');
    });
});
