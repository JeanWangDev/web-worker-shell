/**
 * 【链路位置】主线程与 Worker 统一 JSON→Uint8Array，和 postMessage 传输格式一致。
 * 【是否必拷】是（也可换成直接传对象，但需主从两端一起改）。
 */
export class TextBinaryConverter {
  private static encoder = new TextEncoder();
  private static decoder = new TextDecoder();

  public static encode(payload: unknown) {
    return this.encoder.encode(JSON.stringify(payload));
  }

  public static decode(payload: AllowSharedBufferSource) {
    return JSON.parse(this.decoder.decode(payload));
  }
}
