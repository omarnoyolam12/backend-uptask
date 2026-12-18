export const extractId = (value: unknown): string | undefined => {
    if (!value) return undefined;
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
        const record = value as { toHexString?: () => string; id?: unknown; _id?: unknown };
        if (typeof record.toHexString === 'function') return String(value);
        return (record.id || record._id)?.toString();
    }
    return String(value);
};
