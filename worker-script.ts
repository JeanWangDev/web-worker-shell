/**
 * 【链路位置】Worker 线程入口：收到主线程 Uint8Array → decode → 按 channel 调 handlers 里 default 函数。
 * 【是否必拷】是。require.context 自动扫 handlers，新增 handler 一般不用改本文件。
 * 【到其他项目】需 Webpack 系 + @types/webpack-env；Vite 见 README 改 glob。
 */
/// <reference types="webpack-env" />
import path from 'path';

import { IMessagePayload } from './message-payload';
import { WorkerMessageChannelEnum } from './worker-message-channel';
import { Logger } from './logger';
import { TextBinaryConverter } from './text-binary-converter';

const context = require.context('./handlers', true, /\.ts$/);

const filePaths = context.keys().filter(p => p.startsWith('./'));

const fnMap = filePaths.reduce((prev, next) => ({ ...prev, [path.basename(next, '.ts')]: context(next).default }), {}) as {
  [K in WorkerMessageChannelEnum]: (message: IMessagePayload) => void;
};

self.onmessage = function (event: MessageEvent<Uint8Array>) {
  const data = TextBinaryConverter.decode(event.data) as IMessagePayload;
  const { channel, payload } = data;

  const fn = fnMap[channel];

  if (fn) {
    fn(data);
    return;
  }

  Logger.warn(`worker-script 没有找到对应的handler, channel: ${channel}, payload: ${JSON.stringify(payload)}`);
};
