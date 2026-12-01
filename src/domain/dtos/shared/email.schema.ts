import { z } from 'zod';

/**
 * Normalizes string inputs (trim + lowercase) before validating email format.
 */
export const normalizedEmailSchema = z.preprocess(
    (value) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
    z.email('El email no tiene un formato válido'),
);
