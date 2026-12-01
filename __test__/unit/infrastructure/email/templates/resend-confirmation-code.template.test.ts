import { resendConfirmationCodeTemplate } from '../../../../../src/infrastructure/email/templates/resend-confirmation-code.template';

describe('resendConfirmationCodeTemplate', () => {
    it('should render resend confirmation email HTML with user name and new code', () => {
        const html = resendConfirmationCodeTemplate({
            name: 'Omar',
            code: '654321',
        });

        expect(html).toContain('Nuevo código de confirmación - UpTask');
        expect(html).toContain('Tu nuevo código de verificación');
        expect(html).toContain('Hola, Omar');
        expect(html).toContain('654321');
    });
});
