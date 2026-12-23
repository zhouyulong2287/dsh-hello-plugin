# dsh-hello-plugin

DeepSeek Harness（dsh）示例插件：注册一个模型可调用的 `hello_greet` 工具，演示 Cordis 插件的**依赖注入、工具注册与可逆清理**。

纯 ESM JavaScript 编写，**无需编译、零运行时依赖**。因此从 GitHub 安装时不需要 `prepare` 脚本，也不会触发 pnpm ≥ 10 的 `allowBuilds` 构建授权。

## 目录结构

```
dsh-hello-plugin/
├── package.json       # 声明 dsh.bundle.patch，告诉 dsh 这个包贡献哪一层配置
├── cordis.patch.yml   # bundle 的配置层：插入本插件条目
├── index.js           # 插件入口：导出 name / inject / apply
└── README.md
```

## 规范对应

| 规范 | 本插件的实现 |
| --- | --- |
| 插件形态 | 函数形态：`export const name` + `export const inject` + `export function apply(ctx)` |
| 必需依赖 | `inject = ['tools']`，等待工具注册表就绪后激活 |
| 工具定义 | `ctx.tools.register({ name, description, parameters, output: { schema, render }, execute })` |
| 自动清理 | `ctx` 注册的工具卸载时自动撤销；手动资源用 `ctx.effect(() => cleanup)` 回收 |
| 可重复执行 | `apply` 内无一次性全局副作用，兼容 HMR 与依赖消失后的重载 |
| 参数校验 | `execute` 边界校验 `name`，模型输出按不可信输入处理 |

## 上传到 GitHub

在 `/Users/kyrieylzhou/project/dsh-hello-plugin` 目录执行（把 `<your-github-name>` 换成你的 GitHub 用户名）：

```sh
git init
git add .
git commit -m "feat: initial dsh hello plugin"
git branch -M main
git remote add origin https://github.com/<your-github-name>/dsh-hello-plugin.git
git push -u origin main
```

在 GitHub 仓库页面 **About → Topics** 加上 `dsh-plugin`，便于被社区索引发现。

## 在 DeepSeek Harness 桌面端通过 GitHub 地址导入

1. 打开桌面端 **配置 → 插件**（或插件页的「+ 添加插件」）。
2. 在插件包名 / spec 输入框中填：

   ```
   github:<your-github-name>/dsh-hello-plugin
   ```

   想锁定版本避免上游后续推送影响，可指定 commit：

   ```
   github:<your-github-name>/dsh-hello-plugin#<commit-sha>
   ```

3. 点击**安装**，按提示**重启 Harness**（首次挂载需要重启让 profile 重新组装配置层）。
4. 确认活动 profile 中已出现该 bundle：

   ```sh
   dsh --profile desktop --dump-config
   ```

   输出里应能看到 `# == dsh-hello-plugin` 层与 `name: dsh-hello-plugin` 行。

> 如果以后把插件改成 TypeScript、引入了 `build`/`prepare` 脚本，git 安装拉的是源码、不会自动构建，那时才需要在 profile 的 `pnpm-workspace.yaml` 中加 `allowBuilds: dsh-hello-plugin: true`。当前版本不需要这一步。

## 验收

- 启动日志出现 `[hello-plugin] plugin loaded!`。
- 在会话中输入：`Use the hello_greet tool to greet Ada.`，模型应调用 `hello_greet` 并收到 `Hello, Ada!`。
- 在插件面板禁用或卸载后，工具从目录消失；若开启了 HMR，卸载日志出现 `[hello-plugin] plugin disposed!`。

## 改成自己的插件时

1. 改 `package.json` 的 `name`（保持与 `cordis.patch.yml` 中 `insert[].name` 一致）。
2. `cordis.patch.yml` 的 `id` 在全配置树中必须唯一，避免与官方行撞名。
3. 需要用户配置时，导出 `Config` 类型 + 同名 Schemastery `Schema.object({...})`，可调参数别硬编码。
4. 需要对外提供服务时改用类形态：继承 `Service`、`super(ctx, 'serviceName')`、`static inject`，并补声明合并类型。
