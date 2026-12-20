# DSH 账户余额徽章 · Live account balance badge for DeepSeek Harness

余额、余额减少、高峰/低谷时段。

在 DeepSeek Harness 的输入框下方实时显示账户余额，点开可看余额减少与当前计费时段，免去每次进「设置 → 账户」查看。

A DeepSeek Harness Web plugin that shows the signed-in account balance under the
composer and, on click, a small panel with today's balance decrease and the
current peak / off-peak window.

---

## 演示

![余额徽章与点击面板](https://raw.githubusercontent.com/xiaoyangz233/dsh-account-balance-badge/main/docs/demo.png)

---

## 功能

- **跟随界面语言**：支持中文、English、日本語、Español、Français、Deutsch、Русский、Português，切换语言即时刷新；非中文界面会给时间标注 `UTC+8`，避免时区误解。
- **常驻余额**：输入框下方一行 `余额 ¥xx.xx · 低谷`（或 `· 高峰`），和轮次、token 统计并排。
- **悬停提示**：显示 `余额减少（自 HH:MM 起）` 的金额；有赠送额度时一并列出，读取失败会标注「可能不是最新」。
- **点击面板**：仿上下文用量面板的样式，包含
  - `余额减少（自 HH:MM 起）`
  - `当前余额`
  - `赠送额度`（大于 0 才显示）
  - `当前时段`：高峰 / 低谷
  - 高峰、低谷时段的划分说明
- **自动刷新**：页面可见时约每 5 秒读取一次，窗口重新获得焦点、标签页切回、登录/退出、充值返回时立即刷新。
- **未登录自动隐藏**：登录状态通过账户接口判断，不额外猜测。

## 安装

### 方式一：从本地目录安装（推荐）

1. 下载本仓库（`git clone` 或下载 ZIP 解压）。
2. 打开 DeepSeek Harness → **设置 → 插件 → 添加插件**。
3. 选择包含 `package.json` 的目录（即本仓库根目录）。
4. 刷新页面（Ctrl+R），输入框下方应出现余额徽章。

### 方式二：让 Agent 安装

把仓库目录交给 Harness 的 Agent，使用 `plugin_manager` 的 `install_bundle`
指向该绝对路径即可。

安装后配置写入 profile，重启应用仍然生效。

## 使用说明

| 操作 | 结果 |
|---|---|
| 鼠标悬停徽章 | 显示完整读数（含赠送额度、数据是否可能过期） |
| 点击徽章 | 打开/关闭明细面板 |
| 点击空白处 / Esc | 关闭面板 |

### 面板各字段

- **余额减少（自 HH:MM 起）**：当天从第一次读到余额开始，所有「余额下降」的累计。
  它是按余额变化推算的观测值，**不是官方账单数字**，与「设置 → 账户 → 查询用量」
  不一致是正常的（采样间隔、跨零点、到账延迟都会造成差异）。
- **当前余额**：充值钱包余额，与徽章数字完全一致。
- **赠送额度**：赠送钱包余额，为 0 时不显示。
- **当前时段**：按北京时间判断的官方高峰/低谷时段。

## 高峰与低谷时段

按 DeepSeek 官方价目表（北京时间）：

- **高峰时段**：周一至周五 09:00–12:00、14:00–18:00
- **低谷时段**：其余时间，含周末与节假日全天

插件只显示当前处于哪个时段，不显示折扣或倍数；具体价格以
[官方价目表](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) 为准。
法定节假日日历未内置，工作日遇节假日会按高峰显示。

## 数据与隐私

- 余额、赠送额度来自 Host 的账户接口（与设置页相同），凭据不经过前端。
- 「余额减少」记录保存在浏览器 `localStorage`（键 `dsh.balance-badge.daily`），
  按北京时间自然日切换，不上传任何服务器。
- 不产生模型请求。

## 兼容性

本插件按 DeepSeek Harness 的公开插件机制编写，开发与验证时使用的版本是
**DSH 0.2.2-rc.5**（Desktop 与 Web 同一套客户端）。

### 依赖的公开接口

| 用途 | 依赖 |
|---|---|
| 渲染位置 | 客户端插槽 `conversation.composer.dock`（list，session 作用域） |
| 余额读取 | `ctx.remote.account.getBalance(clientMetadata)` |
| 立即刷新 | 客户端事件 `account-ui/refresh`（**可选**，缺失时仍有 5 秒轮询） |
| 应用配置 | `dsh.bundle.patch`、`dsh.client`、`window.__ModuleLoader__` |
| 外观 | 主题 token `--dsw-alias-*`、`--dsw-specific-menu`、`--dsw-elevation-prominent` |

### 版本策略

`package.json` **没有声明** `engines.dsh` 版本范围，因此官方升级不会阻止本插件
加载：能用的继续用，接口变化时可能表现为**静默失效**（徽章不出现、显示 `--`
或样式走样），而不是明确的“不兼容”提示。

### 升级 DSH 后的自检

1. 输入框下方是否还有余额徽章；
2. 点击徽章，面板里的余额与时段是否正常；
3. 浏览器控制台（F12）有无 `slot entry crashed`、`balance.badge` 相关报错；
4. **设置 → 插件** 中本插件是否仍为启用状态。

### 失效时的排查顺序

1. 插槽 `conversation.composer.dock` 是否改名或移除；
2. `account/getBalance` 是否改名、参数或返回结构是否变化；
3. `account-ui/refresh` 事件是否保留（只影响即时刷新）；
4. 客户端依赖包 `@deepseek-ai/dsh-client-ui-conversation` 是否改名；
5. 主题 token 是否改名（只影响外观）。

### 反馈

升级后失效的话，欢迎提 Issue，附上 DSH 版本、控制台报错和插件列表里的状态，
我会按上面的排查顺序定位。

## 已知限制

- 需要已登录 DeepSeek 账户；未登录时徽章不显示。
- 余额每 5 秒采样一次：一次「先消费后充值」落在同一窗口内会净额成一个方向。
- 半夜关闭应用时，当天起点是首次读数的时间，之前的消费不计入「余额减少」。
- 更换端口、清除站点数据会让当天记录重置。
- 账户余额为多币种时，徽章优先显示 CNY 钱包。

## 卸载

**设置 → 插件** 中禁用或移除本插件，刷新页面即可。

## 版本历史

| 版本 | 日期 | 主要变更 |
|---|---|---|
| 1.1.3 | 2026-12-20 | 新增 `screenshots.json`，在市场详情页展示演示图 |
| 1.1.2 | 2026-12-08 | 演示图与图标改为 PNG（市场只认位图），README 图片改用绝对地址 |
| 1.1.1 | 2026-12-08 | 徽章余额旁显示高峰/低谷；悬停内容改为余额减少 |
| 1.1.0 | 2026-12-07 | 补齐 DSH 全部 8 种界面语言（含插件管理器标题/简介）；非中文界面标注 UTC+8；文档补演示图 |
| 1.0.1 | 2026-12-06 | 余额刷新间隔 15 秒 → 5 秒；文档示例金额改为占位符 |
| 1.0.0 | 2026-12-06 | 首个公开版本：余额徽章、悬停提示、点击面板（余额减少 / 当前余额 / 赠送额度 / 当前时段） |

完整记录见 [CHANGELOG.md](CHANGELOG.md)。

## 目录结构

```
.
├── package.json          # 插件清单（dsh.bundle / dsh.client）
├── cordis.patch.yml      # 向 profile 插入插件行
├── index.js              # Host 半（空实现）
├── client.js             # Web 客户端：徽章、提示、面板
├── locale/en.json        # 插件管理器展示用元数据
├── locale/zh.json
├── icon.svg              # 插件图标
├── CHANGELOG.md          # 版本历史
├── screenshots.json      # 市场详情页截图声明
└── README.md
```

## License

MIT，见 [LICENSE](LICENSE)。
