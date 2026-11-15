/**
 * 【链路位置】主线程 ↔ Worker 消息体形状：channel + payload + 可选 id（主线程生成，回传须带回）。
 * 【是否必拷】是。
 */
import { WorkerMessageChannelEnum } from './worker-message-channel';

export interface IMessagePayload<T = unknown> {
  channel: WorkerMessageChannelEnum;
  payload?: T;
  id?: number;
}
