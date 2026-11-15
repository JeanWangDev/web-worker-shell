/**
 * 【链路位置】路由键：枚举值 = handlers 下文件名（无 .ts），worker-script 里 fnMap[channel] 靠它命中。
 * 【是否必拷】是。每加一类业务：加枚举 + 新建 handlers/xxx-handler.ts（文件名与枚举字符串一致）。
 */

export enum WorkerMessageChannelEnum {
  EXAMPLE_ECHO = 'example-echo-handler',
  EXAMPLE_BATCH = 'example-batch-handler',
}
