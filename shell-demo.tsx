'use client';

/**
 * =============================================================================
 * 【可运行 Demo】整链路在代码里怎么用（复制到其他项目时：把 web-worker-shell 整夹拷过去后，
 * 在任意客户端组件里 import 本组件即可试跑）
 * =============================================================================
 *
 * 链路顺序（数据怎么走）：
 *
 *   [页面按钮] sendEchoToWorker('hi')
 *        ↓
 *   ShellWorkerManager.postMessage({ channel, payload }, callback?)   ← shell-worker-manager.ts
 *        ↓
 *   BaseWorker：encode → worker.postMessage(Uint8Array)               ← base-worker.ts
 *        ↓
 *   Worker 线程 worker-script：require.context 找到 handlers/xxx-handler ← worker-script.ts
 *        ↓
 *   handler：算完后 postMessageToMain({ channel, id, payload })       ← handlers/*.ts + post-message-to-main.ts
 *        ↓
 *   BaseWorker.onmessage：decode → pendingCallbackMap(id) → emit(WORKER_EVENT, data)
 *        ↓
 *   ShellWorkerManager.subscribe 里 switch(channel) 更新 lastEcho / 你的 store
 *
 * 你要接自己业务时：复制 ShellWorkerManager 的写法，把 subscribe 里改成写 zustand/redux，
 * send 方法里 channel 与 worker-message-channel + handlers 文件名对齐即可。
 * =============================================================================
 */

import { useCallback, useEffect, useState } from 'react';
import { ShellWorkerManager } from './shell-worker-manager';
import { WorkerMessageChannelEnum } from './worker-message-channel';
import { WORKER_EVENT } from './worker-event';
import type { IMessagePayload } from './message-payload';

export function ShellDemo() {
  const [echoText, setEchoText] = useState('');
  const [batchN, setBatchN] = useState(1_000_000);
  const [log, setLog] = useState<string[]>([]);
  const [callbackHint, setCallbackHint] = useState('');
  /** Worker 回包后再更新，必须用事件驱动，不能 send 完立刻读 Manager 上的字段 */
  const [displayEcho, setDisplayEcho] = useState<unknown>(undefined);
  const [displayBatch, setDisplayBatch] = useState<unknown>(undefined);

  const pushLog = useCallback((line: string) => {
    setLog(prev => [line, ...prev].slice(0, 12));
  }, []);

  useEffect(() => {
    const mgr = ShellWorkerManager.getInstance();
    /** 与业务里 ShellWorkerManager#subscribe() 等价：on(WORKER_EVENT) → switch(channel) → 写 store；此处用 setState 演示 */
    const onWorker = (message: IMessagePayload) => {
      const { channel, payload } = message;
      switch (channel) {
        case WorkerMessageChannelEnum.EXAMPLE_ECHO:
          setDisplayEcho(payload);
          break;
        case WorkerMessageChannelEnum.EXAMPLE_BATCH:
          setDisplayBatch(payload);
          break;
        default:
          break;
      }
    };
    mgr.on(WORKER_EVENT, onWorker);
    return () => {
      mgr.off(WORKER_EVENT, onWorker);
    };
  }, []);

  const onEcho = () => {
    ShellWorkerManager.getInstance().sendEchoToWorker(echoText || 'hello', () => {
      setCallbackHint('callback 已触发（handler 回包带了 id）');
      pushLog(`[callback] 本轮请求已回主线程`);
    });
    pushLog(`[主线程] 已 postMessage，等待 Worker…`);
  };

  const onBatch = () => {
    ShellWorkerManager.getInstance().sendBatchToWorker(batchN, () => {
      pushLog(`[callback] batch 完成 n=${batchN}`);
    });
  };

  return (
    <div style={{ padding: 16, fontFamily: 'system-ui', maxWidth: 560 }}>
      <h3 style={{ marginTop: 0 }}>web-worker-shell 演示</h3>
      <p style={{ fontSize: 13, color: '#555' }}>
        Echo：主线程 → Worker → 回包 → <code>subscribe</code> 更新 <code>lastEcho</code>；带 <code>callback</code> 时需在 handler 里回传{' '}
        <code>id</code>。
      </p>

      <div style={{ marginBottom: 12 }}>
        <input
          value={echoText}
          onChange={e => setEchoText(e.target.value)}
          placeholder='输入要 echo 的文本'
          style={{ width: '100%', padding: 8 }}
        />
        <button type='button' onClick={onEcho} style={{ marginTop: 8 }}>
          sendEchoToWorker（含 callback）
        </button>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label>
          batch 循环次数（勿过大以免卡 Worker）
          <input
            type='number'
            value={batchN}
            onChange={e => setBatchN(Number(e.target.value) || 0)}
            style={{ marginLeft: 8, width: 120 }}
          />
        </label>
        <button type='button' onClick={onBatch} style={{ display: 'block', marginTop: 8 }}>
          sendBatchToWorker
        </button>
      </div>

      <div style={{ fontSize: 13 }}>
        <div>
          <strong>Echo 回包（WORKER_EVENT）</strong>：{JSON.stringify(displayEcho ?? null)}
        </div>
        <div style={{ marginTop: 6 }}>
          <strong>Batch 回包</strong>：{JSON.stringify(displayBatch ?? null)}
        </div>
        <div style={{ marginTop: 6, color: '#080' }}>{callbackHint}</div>
      </div>

      <pre
        style={{
          marginTop: 12,
          padding: 8,
          background: '#f4f4f4',
          fontSize: 11,
          overflow: 'auto',
          maxHeight: 200,
        }}>
        {log.join('\n')}
      </pre>
    </div>
  );
}
