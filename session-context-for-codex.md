# Ronnie AI Portfolio — Session Context for Codex

### 项目 1：Bank Operations AI Copilot（主推）

**一句话**: 运营输入 case → RAG 检索 SOP → AI 输出摘要 + 建议 + 风险提示

**业务问题**: 后台运营处理 KYC、资料变更、交易查询、付款异常时需要反复查 SOP、FAQ、历史 case，处理口径不一致。

**MVP 功能**（4 件事，不做更多）:
- F1: Case 输入（文本框，中英混合）
- F2: SOP/Policy 检索（RAG，Top-5 chunks，标注来源）
- F3: AI 生成摘要 + 建议 + 风险提示（结构化 JSON 输出）
- F4: 👍/👎 反馈按钮

**技术栈**: Streamlit + LlamaIndex/LangChain + FAISS/Chroma + OpenAI/Claude API + Python + Pandas

**简历 bullet**:
> Designed a GenAI-powered back-office operations copilot to support SOP search, case summarization, next-best-action recommendation, and compliance checklist generation; defined PRD, user journey, UAT scenarios, risk controls, and productivity KPI framework covering AHT reduction, automation rate, escalation rate, and manual review rate.

**5 天 Sprint 计划**:
- Day 1: 准备 SOP + case 样本
- Day 2: 搭建 RAG pipeline（切分 → embedding → FAISS 索引）
- Day 3: LLM prompt + 结构化 JSON 输出
- Day 4: UI 打磨 + 异常处理 + 降级逻辑
- Day 5: 端到端测试 + 录 demo 视频

---

## 四、PRD 核心内容（Bank Ops AI Copilot）

> 完整 PRD HTML 源文件: `ronnie-ai-portfolio/prd-bank-ops-copilot.html`

### 第一性原理推导
银行运营本质 = 信息检索 + 规则匹配 + 决策输出。运营 80% 时间花在找 SOP、对口径、写摘要。AI 能直接加速这一步——其余审批、操作、系统录入依赖现有流程，MVP 不碰。

### MVP 范围
- ✅ 做：Case 输入 → RAG 检索 → 摘要+建议+风险 → 反馈按钮
- ❌ 不做：自动审批、接核心系统、multi-agent、dashboard、训练模型

### 用户场景（2 个）
- 场景 A：运营收到投诉「账户被冻结但没收到通知」→ Copilot 返回冻结流程 SOP + 建议查通知记录 + 风险提示: 超24h未通知属 SLA breach
- 场景 B：KYC 地址证明 4 个月前的水电账单 → 返回有效期规则(3个月) + 建议退回 + 风险: 过期文件属 high-risk

### 交互流程
用户打开页面 → 输入 case → 点击分析(3-8秒) → 查看四个模块输出(Summary/SOP/Action/Risk) → 👍/👎

### Prompt 设计（结构化 JSON 输出）
```
你是银行后台运营助手。根据提供的 SOP 文档内容，分析以下 case。
输出格式（严格 JSON）：
{
  "summary": "1-3 句话概括 case",
  "sop_references": [{"source": "文档名", "page": "页码", "excerpt": "原文引用"}],
  "next_actions": ["建议 1", "建议 2", "建议 3"],
  "risk_flags": ["风险 1 (HIGH/MEDIUM/LOW)", "风险 2"]
}
规则：
- 只基于提供的 SOP 内容回答，不要编造
- 没有相关 SOP → next_actions 写 "建议人工处理"，risk_flags 写 "无匹配 SOP"
- 风险提示必须标注严重程度
```

### 技术栈选型
| 层 | 选型 | 原因 |
|---|---|---|
| UI | React + Shadcn | 主流前端技术栈 |
| Service | Koa.js | 轻便的Nodejs服务端 |
| 文档处理 | LlamaIndex + FAISS | 内置 PDF 解析+chunking+indexing |
| Embedding | OpenAI text-embedding-3-small | $0.02/1M tokens，中文好 |
| LLM | deepseek-v4-pro | 快、便宜、结构化输出稳 |
| 存储 | 本地文件系统 | MVP 不需要数据库 |

### 成功标准
- 输入 case 后 8 秒内返回结果
- SOP 引用准确率 ≥ 70%（人工评估 20 条 case）
- 输出格式 100% 符合 JSON schema
- 无 SOP 匹配时正确降级
- 超时 15 秒提示重试

### 2 分钟 Demo 剧本
1. 场景 1（账户冻结投诉）：粘贴投诉 → 指 SOP §3.2 → 建议查通知/审批链路 → 风险 SLA breach HIGH
2. 场景 2（地址证明过期）：输入 KYC case → 返回 3 个月有效期规则 → 建议退回 → 风险 expired doc HIGH
3. 口播：「这个 MVP 只做了一件事：帮运营从翻 PDF 变成 AI 给答案。5 天搭完。如果做 production，会补权限、审计、A/B 测试。」

---

## 五、SOP 文档结构（11 页 PDF）

> 文件: `sop-docs/bank-ops-sop-v1.pdf`  
> 生成脚本: `sop-docs/generate_sop.py`

### 章节概览

| 章节 | 内容 | 监管参考 |
|---|---|---|
| §1 投诉处理 | L1-L4 分类、7 步受理流程、升级触发 | HKMA IC-4 (2023) |
| §2 KYC/CDD | 五类客户 CDD 要求、文件核验清单、红旗信号 | MAS Notice 626 (2024) |
| §3 账户冻结/解冻 | 六种触发原因、通知规则、解冻五步流程 | HKMA 账户管控通告 (2026.5) |
| §4 支付异常 | 八类 PE 编码(PE-01~PE-08)、六步调查流程、六种错误码诊断 | Code of Banking Practice §5 |
| §5 交易监控/AML | 七类警报、五步审核流程、STR 决策矩阵 | MAS 626 §6 + HKMA AML §7 |
| §6 客户资料更新 | 六类变更的验证/审批要求、地址核验规则、不动户重启 | Code of Banking Practice §4 |
| §7 FAQ | 15 个真实运营高频问答 | 综合 |
| §8 通用标准 | SLA 汇总、双人管控、数据隐私保留 | 综合 |

### 关键 SOP 细节（供 RAG 检索参考）

**SLA 时间线**:
- Level 1 (Service): 1 biz day 响应, 5 biz days 解决
- Level 2 (Transaction): 4 biz hours 响应, 3 biz days 解决
- Level 3 (Compliance): 2 biz hours 响应, 7 biz days 解决
- Level 4 (Urgent): 1 biz hour 响应, 24 hours 解决

**KYC 文件有效期**: 地址证明 ≤ 3 个月，身份证明在有效期内，公司证书 ≤ 6 个月

**账户冻结通知规则**: KYC/不动户冻结需提前 30 天通知+2 次提醒；STR 相关冻结严禁通知(tipping-off)；欺诈冻结需 2 小时内尝试电话+24 小时内书面通知

**支付异常编码**:
- PE-01: 余额不足 | PE-02: 账户受限 | PE-03: 超限额
- PE-04: 受益人不匹配 | PE-05: 制裁命中 | PE-06: 系统超时
- PE-07: 重复交易 | PE-08: 币种/金额错误

---

## 六、测试 Case 总览（20 条）

> 文件: `sop-docs/test-cases.json`

### 分布
| 类别 | 数量 | Case ID |
|---|---|---|
| 投诉处理 | 5 | CASE-001(L2交易), CASE-002(L4紧急), CASE-010(L3合规), CASE-015(L1服务), CASE-020(多问题复合) |
| KYC/CDD | 4 | CASE-003(地址过期), CASE-004(PEP配偶), CASE-007(姓名不一致), CASE-013(复杂UBO壳结构) |
| 支付异常 | 4 | CASE-005(制裁命中), CASE-008(重复扣款), CASE-012(受益人不匹配), CASE-017(系统超时) |
| AML 警报 | 3 | CASE-009(拆分交易), CASE-014(快进快出), CASE-019(高风险辖区) |
| 账户操作 | 3 | CASE-006(STR冻结), CASE-011(不动户重启), CASE-016(解冻) |
| 客户资料 | 1 | CASE-018(婚后改名) |

### Case 数据结构
每条 case 包含:
```json
{
  "id": "CASE-XXX",
  "category": "投诉 — Level 2 Transaction",
  "description": "具体场景描述...",
  "expected_sop_section": "Section X.X — ...",
  "expected_actions": ["建议1", "建议2"],
  "risk_flags": ["风险描述 (严重等级)"]
}
```

---

## 七、项目文件清单

```
ronnie-ai-portfolio/
├── ronnie-ai-projects.html          # 简历项目附页（横版→竖版 A4）
├── ronnie-ai-projects-v4.pdf        # 最终竖版 A4 PDF（4 页）
├── prd-bank-ops-copilot.html        # PRD 完整版 HTML（4 页 A4 竖版）
├── prd-bank-ops-copilot.pdf         # PRD PDF
├── session-context-for-codex.md     # 本文件
└── sop-docs/
    ├── generate_sop.py              # SOP PDF 生成脚本
    ├── bank-ops-sop-v1.pdf          # 模拟银行运营 SOP（11 页）
    └── test-cases.json              # 20 条测试 case
```

---

## 八、给 Codex 的下一步任务指引

如果你要在另一台设备上继续做 coding，以下是可以直接开始的任务（按优先级）：

### Task 1: 搭建 RAG Pipeline（最高优先）
- 输入: `sop-docs/bank-ops-sop-v1.pdf`
- 使用 LlamaIndex 或 LangChain 解析 PDF、切分 chunks(512 tokens, overlap 64)
- 用 OpenAI text-embedding-3-small 向量化
- 存入 FAISS 本地索引
- 验证: 用 `test-cases.json` 中的 case description 做检索，检查 Top-5 chunks 是否命中 `expected_sop_section`

### Task 2: LLM Prompt 调试
- 用 PRD 中的 Prompt 模板
- 给 Claude/GPT 发送: system prompt + retrieved SOP chunks + case description
- 验证输出是否符合 JSON schema
- 用 20 条 test case 测试，人工评估 SOP 引用准确率

### Task 3: Streamlit UI
- 左边: 文本框输入 case
- 右边: 四个模块显示(Summary / SOP References / Next Actions / Risk Flags)
- 反馈按钮 👍/👎
- 加载状态: "正在检索 SOP..." → "正在生成摘要..."
- 超时 15 秒提示重试
- 无匹配降级提示

### Task 4: KPI 追踪（可选快速加）
- AHT 计时（从点击分析到结果显示）
- 简单的 case 计数器
- 后续可扩展到 automation rate / manual review rate

### 重要提醒
- 所有 SOP 文档和 case 都是模拟的，不要冒充真实银行数据
- 面试时说成 "independent prototype / portfolio project"
- MVP 不要加功能：不接数据库、不做多轮对话、不做自动审批
