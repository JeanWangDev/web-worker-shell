/**
 * 【链路位置】Worker 内唯一出口：handler 算完后调此函数回主线程（须带上入参里的 id，callback 才触发）。
 * 【是否必拷】是。
 */
import { TextBinaryConverter } from './text-binary-converter';
import { IMessagePayload } from './message-payload';

export function postMessageToMain(message: IMessagePayload) {
  self.postMessage(TextBinaryConverter.encode(message));
}
