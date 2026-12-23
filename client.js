/**
 * dsh-hello-plugin 浏览器半（Client）：在左侧栏注册「灵感实验室」面板。
 *
 * 遵循 dsh Client Module 协议：纯 JS、无构建步骤，通过
 * window.__ModuleLoader__.load({ id, factory(require) }) 注册，
 * 导出标准 Cordis 插件形态 { name, inject, apply }。
 *
 * 只依赖 baseline 的 react，通过 ctx.slots 挂载：
 * - sidebar.panellist（list）：侧栏入口图标，id 与 main 面板一致
 * - main（keyed）：选中该入口后显示的主面板内容
 */
window.__ModuleLoader__.load({
  id: 'dsh-hello-plugin',
  factory: function (require) {
    var React = require('react')
    var h = React.createElement
    var useState = React.useState
    var PANEL_ID = 'hello-lab'

    var IDEAS = [
      { tag: '事件面', title: '会话复盘与自我进化', mechanism: '监听会话结束事件，统计工具失败率与耗时，把改进建议写回技能文件' },
      { tag: '事件面', title: '上下文账本', mechanism: '统计每次请求的 token、缓存命中率与首 token 延迟，超阈值时亮提醒' },
      { tag: '服务面', title: '双模型擂台', mechanism: '注入 ctx.llm，把同一 prompt 分发给两个提供方并排渲染对比卡片' },
      { tag: '服务面', title: '成本感知路由', mechanism: '实现自定义 LLM adapter，按输入长度和任务类型自动切模型' },
      { tag: '工具面', title: '决策日志', mechanism: '注册 save_note 工具，把会话结论连同上下文落盘为可检索的 Markdown' },
      { tag: '工具面', title: 'git diff 挑刺官', mechanism: '读取当前工作区 diff，按你自己的 review checklist 输出结构化意见' },
      { tag: '界面面', title: '评测样本侧栏', mechanism: '侧栏直连评测/样本管理系统，选中 badcase 一键交给 Agent 分析' },
      { tag: '界面面', title: '饭搭子控制台', mechanism: '把企业微信饭搭子 bot 的投票与建群能力接进侧栏' },
      { tag: '组合玩法', title: '插件自举', mechanism: '让 Agent 在会话里生成新插件目录并借 HMR 热挂载，全程不重启' },
      { tag: '组合玩法', title: '会话时间机器', mechanism: '基于 append-only 事件流的 fork/replay，并排对比同一会话的多个分支' }
    ]

    var C = {
      card: 'var(--dsw-alias-background-secondary, rgba(127,127,127,0.10))',
      border: 'var(--dsw-alias-border, rgba(127,127,127,0.25))',
      accent: 'var(--dsw-alias-interactive-bg-hover, rgba(105,177,255,0.18))',
      muted: 'var(--dsw-alias-label-secondary, #888)'
    }

    function LabIcon() {
      return h('svg', {
        width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true'
      }, h('path', {
        d: 'M8 1.5l1.65 4.35L14 7.5l-4.35 1.65L8 13.5 6.35 9.15 2 7.5l4.35-1.65L8 1.5z',
        stroke: 'currentColor', 'stroke-width': 1.25, 'stroke-linejoin': 'round'
      }))
    }

    function LabPanel() {
      var pick = useState(-1)
      var index = pick[0]
      var setIndex = pick[1]
      var times = useState(0)
      var count = times[0]
      var setCount = times[1]
      var copied = useState(false)
      var isCopied = copied[0]
      var setCopied = copied[1]

      var idea = index >= 0 ? IDEAS[index] : null

      function draw() {
        setIndex(function (prev) {
          var next = Math.floor(Math.random() * IDEAS.length)
          return next === prev ? (next + 1) % IDEAS.length : next
        })
        setCount(function (n) { return n + 1 })
        setCopied(false)
      }

      function copyPrompt() {
        if (!idea) return
        var text = '我想做一个 DeepSeek Harness 插件：' + idea.title + '。' + idea.mechanism
          + '。请基于 dsh-hello-plugin 的骨架实现，并给出 cordis.patch.yml。'
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            setCopied(true)
            setTimeout(function () { setCopied(false) }, 1800)
          }).catch(function () { setCopied(false) })
        }
      }

      var btnStyle = {
        padding: '8px 16px', borderRadius: 8, cursor: 'pointer',
        border: '1px solid ' + C.border, background: C.accent,
        color: 'inherit', fontSize: 13, fontFamily: 'inherit'
      }
      var ghostStyle = {
        padding: '8px 14px', borderRadius: 8, cursor: 'pointer',
        border: '1px solid ' + C.border, background: 'transparent',
        color: 'inherit', fontSize: 13, fontFamily: 'inherit'
      }

      return h('div', { style: { padding: '24px 28px', maxWidth: 720, fontFamily: 'inherit' } },
        h('div', { style: { fontSize: 20, fontWeight: 500, marginBottom: 6 } }, '灵感扭蛋机'),
        h('div', { style: { fontSize: 13, color: C.muted, marginBottom: 20 } },
          '扭一颗，看看你的 dsh 插件还能玩出什么花样。已扭 ' + count + ' 次。'),
        h('div', { style: { display: 'flex', gap: 10, marginBottom: 20 } },
          h('button', { type: 'button', style: btnStyle, onClick: draw }, '扭一颗'),
          idea ? h('button', { type: 'button', style: ghostStyle, onClick: copyPrompt },
            isCopied ? '已复制 prompt' : '复制成 prompt') : null
        ),
        idea ? h('div', {
          style: {
            border: '1px solid ' + C.border, borderRadius: 12,
            background: C.card, padding: '20px 22px', marginBottom: 20
          }
        },
          h('div', { style: { fontSize: 12, color: C.muted, marginBottom: 8 } },
            idea.tag + ' · #' + (index + 1)),
          h('div', { style: { fontSize: 17, fontWeight: 500, marginBottom: 10 } }, idea.title),
          h('div', { style: { fontSize: 13, lineHeight: 1.7 } }, idea.mechanism)
        ) : h('div', {
          style: {
            border: '1px dashed ' + C.border, borderRadius: 12,
            padding: '32px 22px', textAlign: 'center', color: C.muted, fontSize: 13
          }
        }, '点上面的按钮，扭出第一个点子'),
        h('div', {
          style: {
            borderTop: '1px solid ' + C.border, paddingTop: 14,
            fontSize: 12, color: C.muted, lineHeight: 1.7
          }
        }, '本面板由 dsh-hello-plugin 的浏览器半提供；同一个插件的 Host 半还注册了 hello_greet 工具。')
      )
    }

    return {
      name: 'hello-client',
      inject: ['slots'],
      apply: function (ctx) {
        ctx.slots.inject('sidebar.panellist', function () {
          return ctx.slots.register({
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: 100,
            label: '灵感实验室'
          }, LabIcon)
        })
        ctx.slots.inject('main', function () {
          return ctx.slots.register({
            name: 'main',
            key: PANEL_ID
          }, LabPanel)
        })
      }
    }
  }
})
