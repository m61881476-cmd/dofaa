import { asset } from '$app/paths';
/** رابط ملف من static/ (للملفات اللي اسمها جاي من بيانات) */
export const fileUrl = (p: string) => asset(p as Parameters<typeof asset>[0]);
