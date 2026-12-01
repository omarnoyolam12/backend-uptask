import { confirmationCodeTemplate } from '../../../../../src/infrastructure/email/templates/confirmation-code.template';

describe('confirmationCodeTemplate', () => {
    it('should render confirmation email HTML with user name, code, and optional confirmUrl', () => {
        const html = confirmationCodeTemplate({
            name: 'Omar',
            code: '123456',
            confirmUrl: 'https://uptask.dev/confirm/123456',
        });

        expect(html).toContain('Verifica tu correo electrónico - UpTask');
        expect(html).toContain('Hola, Omar');
        expect(html).toContain('123456');
        expect(html).toContain('https://uptask.dev/confirm/123456');
    });
});
