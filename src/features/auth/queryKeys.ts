/*
Query Key Factory > أسلوب تنظيم شائع

*/
export const authQueryKeys = {
  all: ['auth'] as const,
  session: () => [...authQueryKeys.all, 'session'] as const,
}
