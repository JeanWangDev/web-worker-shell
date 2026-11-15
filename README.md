# web-worker-shell

与 `src/utils/web-worker` **同一套完整链路**的可拷贝模板。

---

## 都有用吗？拷贝时哪些要整夹带走？

| 文件 / 目录 | 是否必需 | 说明 |
|-------------|----------|------|
| `env.ts` | **是** | `isClient`，仅浏览器创建 Worker |
| `text-binary-converter.ts` | **是** | 主线程与 Worker 编解码一致 |
| `message-payload.ts` | **是** | 消息类型 |
| `worker-event.ts` | **是** | `WORKER_EVENT` 常量 |
| `worker-message-channel.ts` | **是** | channel 与 handlers 文件名对齐 |
| `base-worker.ts` | **是** | Worker 封装 + EventEmitter |
| `worker-script.ts` | **是** | Worker 入口 + `require.context` |
| `post-message-to-main.ts` | **是** | Worker 回主线程 |
| `logger.ts` | **是**（默认可留） | worker-script 未命中 channel 时告警；可改成 `console` 后删除 |
| `handlers/*.ts` | **至少保留一个** | 与枚举对应；示例可删，但要有你自己的 handler |
| `shell-worker-manager.ts` | **建议** | 单例 + `send` / `subscribe` 模板，可改名替换为你的 Manager |
| `index.ts` | **建议** | 聚合导出 |
| `shell-demo.tsx` | **否** | 仅 React 演示页；不用 UI 可不拷 |
| `README.md` | **否** | 说明文档 |

**结论**：拷贝到别的项目时，把 **`web-worker-shell` 整个目录**拷过去最省事；若不要演示 UI，**不拷 `shell-demo.tsx` 即可**，其余 Worker 链路文件建议全保留。

---

## 到其他项目「能直接用吗」？

可以，只要满足：

1. 安装依赖：`eventemitter3`；开发依赖：`@types/webpack-env`。
2. 构建支持：`new Worker(new URL('./worker-script.ts', import.meta.url), { type: 'module' })`（Next / Webpack 5 通常即可）。
3. 路径：把本目录放到例如 `src/lib/web-worker-shell`，按你项目的 alias 或相对路径 `import`。

**Vite** 无 `require.context` 时，按下方「构建说明」改 `worker-script.ts`。

---

## 依赖

```bash
npm i eventemitter3
npm i -D @types/webpack-env
```

---

## 端到端链路（对应每个文件干什么）

1. 页面/逻辑调用 `ShellWorkerManager.getInstance().sendEchoToWorker(...)` → **`shell-worker-manager.ts`**
2. `BaseWorker.postMessage`：encode、`worker.postMessage`、登记 callback → **`base-worker.ts`** + **`text-binary-converter.ts`**
3. Worker 线程 **`worker-script.ts`**：`require.context` 加载 **`handlers/*.ts`**，按 **`worker-message-channel.ts`** 的枚举当 key 调用 default 函数
4. Handler 内 **`post-message-to-main.ts`** 回主线程，**必须带回 `id`**
5. **`base-worker.ts`** `onmessage`：decode、执行 callback、`emit(WORKER_EVENT, data)`；事件名在 **`worker-event.ts`**
6. 主线程 **`ShellWorkerManager.subscribe()`**（或 `on(WORKER_EVENT)`）里 `switch (channel)` 写 store

更细的「每一步谁调谁」写在各 **`.ts` 文件顶部注释**里。

---

## 功能怎么用（接自己的业务）

1. 在 **`worker-message-channel.ts`** 增加一项：`VALUE = 'my-feature-handler'`（字符串 = 文件名）。
2. 新建 **`handlers/my-feature-handler.ts`**，`export default function (message: IMessagePayload<...>) { ... postMessageToMain({ channel, id, payload }) }`。
3. 在 **`shell-worker-manager.ts`**（或你的 Manager）里增加 `sendMyFeature(...)` 和 `subscribe` 里的 `case`。
4. 一般**不用改** `worker-script.ts`（自动扫 handlers）。

---

## React 演示（可选）

在任意 **客户端组件** 中：

```tsx
import { ShellDemo } from '@/path/to/web-worker-shell/shell-demo';

export default function Page() {
  return <ShellDemo />;
}
```

`shell-demo.tsx` 文件**顶部有大段注释**，写清链路；组件内演示 `sendEchoToWorker` / `on(WORKER_EVENT)` / callback。

---

## 构建说明

- **Webpack / Next.js**：与本仓库一致即可。
- **Vite**：将 `worker-script.ts` 中的 `require.context` 改为 `import.meta.glob('./handlers/*.ts', { eager: true })` 等，自行拼 `fnMap`（键仍为 channel 字符串）。
