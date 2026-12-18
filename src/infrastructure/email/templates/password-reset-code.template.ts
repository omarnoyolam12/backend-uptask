import { buildOtpEmailLayout } from '../layout/otp-email.layout.js';

export interface PasswordResetCodeTemplateOptions {
    name: string;
    code: string;
}

export const passwordResetCodeTemplate = ({
    name,
    code,
}: PasswordResetCodeTemplateOptions): string =>
    buildOtpEmailLayout({
        pageTitle: 'Restablece tu contraseña - UpTask',
        heading: 'Restablece tu contraseña',
        name,
        code,
        introHtml:
            'Recibimos una solicitud para restablecer la contraseña de tu cuenta en <strong style="color: #191a2a; font-weight: 600;">UpTask</strong>. Ingresa el siguiente código de 6 dígitos en la aplicación (tiene una vigencia de 15 minutos):',
        manualHint: 'Ingresa este código en la aplicación para restablecer tu contraseña.',
        noticeHtml:
            'Si no lo pediste, ignora este correo. Tu contraseña actual no cambiará y tu cuenta permanecerá protegida.',
    });
