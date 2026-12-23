# dsh-hello-plugin

DeepSeek Harness（dsh）示例插件，演示 **Host + Client 双半架构**：

- **Host 半（`index.js`）**：在 Node 侧注册模型可调用的 `hello_greet` 工具，演示依赖注入、工具注册与可逆清理。
- **Client 半（`client.js`）**：在左侧栏加一个「灵感实验室」面板，内置一个「灵感扭蛋机」——每扭一次随机吐出一条 dsh 插件玩法，并可一键复制成可直接发给 Agent 的 prompt。

纯 JavaScript 编写，**无需编译、零外部依赖**。因此从 GitHub 安装时不需要 `prepare` 脚本，也不会触发 pnpm ≥ 10 的 `allowBuilds` 构建授权。

## 目录结构

```
dsh-hello-plugin/
├── package.json       # 声明 dsh.bundle.patch 与 dsh.client，以及 exports["./client"]
├── cordis.patch.yml   # bundle 的配置层：插入本插件条目
├── index.js           # Host 半：导出 name / inject / apply
├── client.js          # Client 半：__ModuleLoader__.load 注册侧栏入口与主面板
└── README.md
```

## 规范对应

| 规范 | 本插件的实现 |
| --- | --- |
| 插件形态 | 函数形态：`export const name` + `export const inject` + `export function apply(ctx)` |
| 必需依赖 | Host 半 `inject = ['tools']`；Client 半 `inject = ['slots']` |
| 工具定义 | `ctx.tools.register({ name, description, parameters, output: { schema, render }, execute })` |
| 侧栏槽位 | `ctx.slots.inject('sidebar.panellist', ...)` 注册图标入口；`ctx.slots.inject('main', ...)` 用同一个 id 注册主面板 |
| 自动清理 | `ctx` 注册的工具与 slot 在卸载时自动撤销；手动资源用 `ctx.effect(() => cleanup)` 回收 |
| 可重复执行 | `apply` 内无一次性全局副作用，兼容 HMR 与依赖消失后的重载 |
| 参数校验 | `execute` 边界校验 `name`，模型输出按不可信输入处理 |

## 仓库地址

https://github.com/zhouyulong2287/dsh-hello-plugin

本地目录已关联 `origin`，后续改动直接 `git add . && git commit && git push` 即可。仓库已添加 `dsh-plugin` topic，便于被社区索引发现。

## 在 DeepSeek Harness 桌面端通过 GitHub 地址导入

1. 打开桌面端 **配置 → 插件**（或插件页的「+ 添加插件」）。
2. 在插件包名 / spec 输入框中填：

   ```
   github:zhouyulong2287/dsh-hello-plugin
   ```

   想锁定版本避免上游后续推送影响，可指定 commit：

   ```
   github:zhouyulong2287/dsh-hello-plugin#<commit-sha>
   ```

3. 点击**安装**，按提示**重启 Harness**（首次挂载需要重启让 profile 重新组装配置层与 client 图）。
4. 确认活动 profile 中已出现该 bundle：

   ```sh
   dsh --profile desktop --dump-config
   ```

   输出里应能看到 `# == dsh-hello-plugin` 层与 `name: dsh-hello-plugin` 行。

> 如果以后把插件改成 TypeScript、引入了 `build`/`prepare` 脚本，git 安装拉的是源码、不会自动构建，那时才需要在 profile 的 `pnpm-workspace.yaml` 中加 `allowBuilds: dsh-hello-plugin: true`。当前版本不需要这一步。

## 验收

- 启动日志出现 `[hello-plugin] plugin loaded!`。
- 左侧栏出现「灵感实验室」入口（若被收起，可在侧栏「更多」菜单里找到并固定）；点开后是「灵感扭蛋机」，扭一颗会吐出插件玩法，并可复制成 prompt。
- 在会话中输入：`Use the hello_greet tool to greet Ada.`，模型应调用 `hello_greet` 并收到 `Hello, Ada, i love you!`。
- 在插件面板禁用或卸载后，侧栏入口与工具一并消失。

## 改成自己的插件时

1. 改 `package.json` 的 `name`（保持与 `cordis.patch.yml` 中 `insert[].name`、`client.js` 中 `window.__ModuleLoader__.load({ id })` 三者一致）。
2. `cordis.patch.yml` 的 `id` 在全配置树中必须唯一，避免与官方行撞名；`client.js` 的侧栏 `id` 与 `main` 的 `key` 必须一致。
3. 侧栏入口的 `label` 可用字符串或 locale-aware 函数；`dsh.client.inject` 需列出所依赖的 slot 定义方（本例是 `@deepseek-ai/dsh-client-ui-sidebar` 与 `@deepseek-ai/dsh-client-ui-layout`）。
4. 需要用户配置时，导出 `Config` 类型 + 同名 Schemastery `Schema.object({...})`，可调参数别硬编码。
5. 需要对外提供服务时改用类形态：继承 `Service`、`super(ctx, 'serviceName')`、`static inject`，并补声明合并类型。
