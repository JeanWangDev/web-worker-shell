/**
 * 【链路位置】第二个示例 handler（略重循环），演示多 channel；非必须，可删并同步删枚举与 Manager 方法。
 */
import { IMessagePayload } from '../message-payload';
import { postMessageToMain } from '../post-message-to-main';

/** 示例：模拟略重计算（同步循环）；真实项目可改为分片 + 多次 postMessageToMain */
export default function handlerExampleBatch(message: IMessagePayload<{ n: number }>) {
  const { channel, payload, id } = message;
  const n = Math.min(Math.max(0, payload?.n ?? 0), 50_000_000);

  let sum = 0;
  for (let i = 0; i < n; i += 1) {
    sum += i % 997;
  }

  postMessageToMain({
    channel,
    id,
    payload: { sum, n },
  });
}
