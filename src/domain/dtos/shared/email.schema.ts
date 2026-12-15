import { z } from 'zod';

export const normalizedEmailSchema = z.preprocess(
    (value) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
    z.email('El email no tiene un formato válido'),
);
