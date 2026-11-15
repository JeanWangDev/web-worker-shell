/**
 * 【链路位置】主线程枢纽：持有浏览器 Worker 实例；发消息 encode；收消息 decode；
 * 用 id 对齐单次 callback；再 emit(WORKER_EVENT) 给 ShellWorkerManager.subscribe / 业务 Manager。
 * 【是否必拷】是（整条链路核心）。
 * 【配合】env.ts、text-binary-converter.ts、worker-script.ts、worker-event.ts、message-payload.ts
 * 【演示】shell-demo.tsx 里 on(WORKER_EVENT) 收到的就是这里 emit 出去的 data。
 */
import EventEmitter from 'eventemitter3';
import { IMessagePayload } from './message-payload';
import { WORKER_EVENT } from './worker-event';
import { isClient } from './env';
import { TextBinaryConverter } from './text-binary-converter';

export class BaseWorker extends EventEmitter {
  private worker?: Worker;

  private pendingCallbackMap = new Map<number, VoidFunction>();

  private id = 0;

  constructor() {
    super();

    if (isClient) {
      this.worker = new Worker(new URL(`./worker-script.ts`, import.meta.url), {
        type: 'module',
      });

      this.worker.onmessage = this.onmessage.bind(this);

      this.worker.onerror = this.onerror.bind(this);
    }
  }

  public postMessage(payload: IMessagePayload, callback?: VoidFunction) {
    const id = this.nextId();

    if (callback) {
      this.pendingCallbackMap.set(id, callback);
    }

    const buffer = TextBinaryConverter.encode({ ...payload, id });

    this.worker?.postMessage(buffer);
  }

  private onmessage(event: MessageEvent<Uint8Array>) {
    const data = TextBinaryConverter.decode(event.data) as IMessagePayload;

    const { id } = data;

    if (id && this.pendingCallbackMap.has(id)) {
      this.pendingCallbackMap.get(id)!();
      this.pendingCallbackMap.delete(id);
    }

    this.emit(WORKER_EVENT, data);
  }

  private onerror(event: ErrorEvent) {
    console.error('worker发生错误', event);
  }

  private nextId() {
    return ++this.id;
  }

  public terminateWorker() {
    this.worker?.terminate();
    this.worker = undefined;
    this.pendingCallbackMap.clear();
    this.removeAllListeners();
  }
}
