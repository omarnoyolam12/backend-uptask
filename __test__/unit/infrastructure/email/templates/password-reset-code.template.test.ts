import { passwordResetCodeTemplate } from '../../../../../src/infrastructure/email/templates/password-reset-code.template';

describe('passwordResetCodeTemplate', () => {
    it('should render password reset email HTML with user name, code, 15 min TTL and ignore notice', () => {
        const html = passwordResetCodeTemplate({
            name: 'Omar',
            code: '654321',
        });

        expect(html).toContain('Restablece tu contraseña - UpTask');
        expect(html).toContain('Hola, Omar');
        expect(html).toContain('654321');
        expect(html).toContain('15 minutos');
        expect(html).toContain('Si no lo pediste, ignora este correo');
        expect(html).toContain(
            'Ingresa este código en la aplicación para restablecer tu contraseña.',
        );
    });
});
