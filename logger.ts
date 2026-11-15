/**
 * 【链路位置】仅在 worker-script 里找不到 channel 时打 warn（与业务项目 logger 可互换）。
 * 【是否必拷】是（若你删掉 Logger.warn 调用可删本文件并改 worker-script 为 console）。
 */
export class Logger {
  public static warn(message: string) {
    console.warn(`[web-worker-shell]: ${message}`);
  }

  public static error(message: string) {
    console.error(`[web-worker-shell]: ${message}`);
  }
}
