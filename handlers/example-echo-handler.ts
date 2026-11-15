/**
 * 【链路位置】Worker 内实际逻辑之一：channel 命中本文件 → 处理 payload → postMessageToMain（带 id）。
 * 【是否必拷】可删/可改名；保留则作最小示例。加业务 = 复制模式新建 xxx-handler.ts + 枚举。
 */
import { IMessagePayload } from '../message-payload';
import { postMessageToMain } from '../post-message-to-main';

/** 示例：回传时必须带上 id，主线程 postMessage 传入的 callback 才会执行 */
export default function handlerExampleEcho(message: IMessagePayload<{ text: string }>) {
  const { channel, payload, id } = message;

  postMessageToMain({
    channel,
    id,
    payload: { echo: payload?.text ?? '', at: Date.now() },
  });
}
