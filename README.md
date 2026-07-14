# OpsPilot AI — Bank Operations Copilot

一个用于作品集演示的银行运营 AI Copilot 原型。当前版本已实现可交互 UI 和 Koa mock API；真实 PDF RAG pipeline 将在补齐 SOP 文件后接入。

## 本地运行

```bash
npm install
npm run dev
```

- Web: http://localhost:5173
- API health: http://localhost:8787/api/health

## 当前范围

- Case 中英文输入
- 模拟 SOP Top references
- 结构化 Summary / Actions / Risk Flags
- 无匹配 SOP 安全降级
- 15 秒超时提示
- 👍 / 👎 反馈交互

> 所有 SOP 与 case 均为模拟数据。本项目是 independent portfolio prototype，不得用于真实银行运营决策。
