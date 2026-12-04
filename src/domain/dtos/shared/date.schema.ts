import { z } from 'zod';

/**
 * Validates an optional Date or non-empty date string and converts it to a Date instance.
 */
export const createOptionalDateSchema = (errorMessage = 'La fecha debe tener un formato válido') =>
    z
        .union([z.date(), z.string().trim().min(1)], { error: errorMessage })
        .transform((value) => (value instanceof Date ? value : new Date(value)))
        .refine((date) => !Number.isNaN(date.getTime()), { message: errorMessage })
        .optional();
