// ============================================================
// 공용 유틸
// ============================================================
export const rand  = (a, b) => a + Math.random() * (b - a);
export const pick  = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const $     = (id) => document.getElementById(id);
