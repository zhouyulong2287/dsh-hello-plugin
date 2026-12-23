/**
 * dsh-hello-plugin — DeepSeek Harness 示例插件。
 *
 * 纯 ESM、零外部依赖，因此通过 github:owner/repo 安装时无需构建步骤，
 * 也不会触发 pnpm >= 10 对 prepare 脚本的 allowBuilds 拦截。
 */

/** 插件在配置树中的唯一标识（可用且可读，避免 plugin / main 这类通用词） */
export const name = 'hello-plugin'

/** 必需服务依赖：Cordis 等 tools 服务就绪后才执行 apply */
export const inject = ['tools']

export function apply(ctx) {
  console.log('[hello-plugin] plugin loaded!')

  // 通过 ctx 注册的工具会由 Cordis 追踪，插件卸载时自动撤销，无需手写 remove。
  ctx.tools.register({
    name: 'hello_greet',
    description: 'Greet someone by name.',
    // 标准 JSON Schema，等价于官方 defineTool 生成的结果
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'The name to greet' },
      },
      required: ['name'],
      additionalProperties: false,
    },
    output: {
      schema: { type: 'string' },
      // 纯函数投影：把规范值转成模型可见的内容块
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args) {
      // 模型输出视为不可信输入，在边界显式校验
      const target = args?.name
      if (typeof target !== 'string' || !target.trim() || target.length > 100) {
        throw new Error('hello_greet: "name" must be a non-empty string of at most 100 characters')
      }
      return `Hello, ${target}, i love you!`
    },
  })

  // 需要手动释放的资源（定时器 / 连接 / 子进程 / 监听器）交给 ctx.effect，
  // 返回的清理函数会在插件卸载时执行。
  ctx.effect(() => {
    return () => console.log('[hello-plugin] plugin disposed!')
  })
}
