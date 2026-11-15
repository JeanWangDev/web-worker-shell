/**
 * 【链路位置】最上游条件：仅浏览器里会创建 Worker（SSR/Node 不创建，避免报错）。
 * 【是否必拷】是。base-worker.ts 依赖 isClient。
 * 【到其他项目】可直接用；若你的项目用别的环境判断，可改 import 或替换实现。
 */
export const isClient = typeof window !== 'undefined';
export const isSSR = !isClient;
