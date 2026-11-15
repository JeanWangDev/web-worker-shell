/**
 * 【链路位置】业务门面（示例）：单例、sendXxx → BaseWorker.postMessage；subscribe → on(WORKER_EVENT) + switch(channel)。
 * 你项目里对应 OrderPanelWorkerManager / FutuAccountInformationWorkerManager 等。
 * 【是否必拷】建议拷：作为模板改名；若只想要底层，可只拷 BaseWorker + handlers。
 * 【演示】shell-demo.tsx 展示如何监听事件与发任务。
 */
import { BaseWorker } from './base-worker';
import { IMessagePayload } from './message-payload';
import { WORKER_EVENT } from './worker-event';
import { WorkerMessageChannelEnum } from './worker-message-channel';

/** 与业务侧 *WorkerManager 相同套路：单例、sendXxx、subscribe 里 switch(channel) 消费结果（此处不落全局 store，仅作演示） */
export class ShellWorkerManager extends BaseWorker {
  private static instance: ShellWorkerManager;

  public static getInstance() {
    if (!this.instance) {
      this.instance = new ShellWorkerManager();
    }
    return this.instance;
  }

  private constructor() {
    super();
  }

  /** 最近一次 Worker 回包（便于演示页或单测读取；业务项目里通常直接写 zustand/redux） */
  public lastEcho?: { echo: string; at: number };
  public lastBatch?: { sum: number; n: number };

  public subscribe() {
    const handleWorkerManagerCallback = (message: IMessagePayload) => {
      const { channel, payload } = message;

      switch (channel) {
        case WorkerMessageChannelEnum.EXAMPLE_ECHO: {
          this.lastEcho = payload as { echo: string; at: number };
          break;
        }
        case WorkerMessageChannelEnum.EXAMPLE_BATCH: {
          this.lastBatch = payload as { sum: number; n: number };
          break;
        }
        default:
          break;
      }
    };

    this.on(WORKER_EVENT, handleWorkerManagerCallback);

    return () => {
      this.off(WORKER_EVENT, handleWorkerManagerCallback);
    };
  }

  public sendEchoToWorker(text: string, callback?: VoidFunction) {
    this.postMessage(
      {
        channel: WorkerMessageChannelEnum.EXAMPLE_ECHO,
        payload: { text },
      },
      callback,
    );
  }

  public sendBatchToWorker(n: number, callback?: VoidFunction) {
    this.postMessage(
      {
        channel: WorkerMessageChannelEnum.EXAMPLE_BATCH,
        payload: { n },
      },
      callback,
    );
  }
}
