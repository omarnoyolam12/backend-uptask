import { jest } from '@jest/globals';

const mockEmailsSend =
    jest.fn<(payload: unknown) => Promise<{ error: { message: string } | null }>>();

jest.unstable_mockModule('resend', () => ({
    Resend: jest.fn().mockImplementation(() => ({
        emails: {
            send: mockEmailsSend,
        },
    })),
}));

const { ResendEmailSender } =
    await import('../../../../src/infrastructure/adapters/resend-email-sender.adapter');

describe('ResendEmailSender', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockEmailsSend.mockResolvedValue({ error: null });
    });

    it('should send email to original recipient when devRedirectTo is not set', async () => {
        const sender = new ResendEmailSender({
            apiKey: 're_123',
            from: 'UpTask <onboarding@resend.dev>',
        });

        await sender.send({
            to: 'user@example.com',
            subject: 'Hola',
            html: '<p>Test</p>',
        });

        expect(mockEmailsSend).toHaveBeenCalledWith({
            from: 'UpTask <onboarding@resend.dev>',
            to: 'user@example.com',
            subject: 'Hola',
            html: '<p>Test</p>',
        });
    });

    it('should redirect recipient when devRedirectTo is configured', async () => {
        const sender = new ResendEmailSender({
            apiKey: 're_123',
            from: 'UpTask <onboarding@resend.dev>',
            devRedirectTo: 'dev@example.com',
        });

        await sender.send({
            to: 'user@example.com',
            subject: 'Hola',
            html: '<p>Test</p>',
        });

        expect(mockEmailsSend).toHaveBeenCalledWith(
            expect.objectContaining({
                to: 'dev@example.com',
            }),
        );
    });

    it('should throw when Resend returns an error', async () => {
        mockEmailsSend.mockResolvedValue({ error: { message: 'Invalid API key' } });
        const sender = new ResendEmailSender({ apiKey: 'bad', from: 'from@example.com' });

        await expect(
            sender.send({ to: 'a@b.com', subject: 'S', html: '<p>H</p>' }),
        ).rejects.toThrow('Failed to send email: Invalid API key');
    });

    it('should send confirmation email with rendered template', async () => {
        const sender = new ResendEmailSender({ apiKey: 're_123', from: 'from@example.com' });

        await sender.sendConfirmationEmail('user@example.com', 'Omar', '123456');

        expect(mockEmailsSend).toHaveBeenCalledWith(
            expect.objectContaining({
                to: 'user@example.com',
                subject: 'Confirma tu cuenta en UpTask',
                html: expect.stringContaining('123456'),
            }),
        );
    });

    it('should send resend confirmation email with rendered template', async () => {
        const sender = new ResendEmailSender({ apiKey: 're_123', from: 'from@example.com' });

        await sender.sendResendConfirmationEmail('user@example.com', 'Omar', '654321');

        expect(mockEmailsSend).toHaveBeenCalledWith(
            expect.objectContaining({
                to: 'user@example.com',
                subject: 'Tu nuevo código de confirmación - UpTask',
                html: expect.stringContaining('654321'),
            }),
        );
    });

    it('should send password reset email with rendered template', async () => {
        const sender = new ResendEmailSender({ apiKey: 're_123', from: 'from@example.com' });

        await sender.sendPasswordResetEmail('user@example.com', 'Omar', '987654');

        expect(mockEmailsSend).toHaveBeenCalledWith(
            expect.objectContaining({
                to: 'user@example.com',
                subject: 'Restablece tu contraseña - UpTask',
                html: expect.stringContaining('987654'),
            }),
        );
    });
});
