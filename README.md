# dsh-ui-scale（界面字号增强）

作者：4T影音工作室

DeepSeek Harness 的界面字号增强插件：放大会话内容与侧栏文字，突破内置 22px 上限，且不重缩放布局（无留白/溢出风险）。

- 设置「通用」分区新增两行：**会话字号**（10–32px，覆写 `--dsh-content-font-size`）、**侧栏字号**（10–24px，直接对侧栏 DOM 节点按系数回写字号，不依赖样式表注入方式）。
- 数值存于浏览器 localStorage（桌面版与 Web 版各自保存），重启后保持。

## 安装

插件管理器支持本地路径、npm 规格与 Git 规格。把本目录发布到 GitHub 后，其他用户可直接：

```
plugin_manager install_bundle target=github:<你的用户名>/dsh-ui-scale
```

或在 Web 界面「插件」页手动安装同一规格；本地开发则用目录路径安装。

## 开源说明

- 许可证：MIT（见 `LICENSE`）。
- 当前包名 `@local/ui-scale` 为本地作用域；若发布到 npm 供他人按名称安装，请改为你可用的作用域名（npm 个人发布要求 scoped 名称）。
- 如需进入 DSH 实验性插件市场（Discover 页），需另行托管一个索引 JSON 并在 profile 启用 `@deepseek-ai/dsh-experimental-plugin-market-bundle` 配置 `indexes`。

## 限制

- 侧栏个别行高固定的控件在极大字号下可能略有裁切。
- 桌面版没有整页缩放；本插件只改文字大小，不改布局盒子。