import Koa from 'koa'
import bodyParser from 'koa-bodyparser'

const app = new Koa()
const port = Number(process.env.PORT || 8787)

app.use(bodyParser())

app.use(async (ctx, next) => {
  ctx.set('Access-Control-Allow-Origin', '*')
  ctx.set('Access-Control-Allow-Headers', 'Content-Type')
  ctx.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  if (ctx.method === 'OPTIONS') {
    ctx.status = 204
    return
  }
  await next()
})

const freezeResult = {
  case_id: 'CASE-002',
  category: 'Account restriction complaint',
  summary:
    '客户反馈账户被冻结且未收到通知，当前无法完成转账。需先确认冻结原因、审批记录及通知渠道，避免在涉及 STR 的情形下发生不当披露。',
  sop_references: [
    {
      source: 'Bank Operations SOP v1',
      section: '§3.2 Account Freeze Notification',
      page: 6,
      excerpt: '欺诈冻结须在 2 小时内尝试电话联系，并在 24 小时内发出书面通知。',
      score: 0.94,
    },
    {
      source: 'Bank Operations SOP v1',
      section: '§3.1 Freeze Trigger Classification',
      page: 5,
      excerpt: '处理人员应先核对冻结原因、发起时间与审批链路，再决定可披露信息。',
      score: 0.89,
    },
  ],
  next_actions: [
    '核对核心记录中的冻结原因、发起时间和双人审批链路',
    '检查电话、短信及书面通知的发送与送达记录',
    '若为欺诈冻结且超过通知时限，升级至 Level 4 Urgent 队列',
  ],
  risk_flags: [
    { level: 'HIGH', text: '可能已超过 24 小时书面通知 SLA' },
    { level: 'HIGH', text: '如涉及 STR，禁止向客户披露调查信息（tipping-off）' },
    { level: 'MEDIUM', text: '冻结原因尚未核实，不应承诺解冻时间' },
  ],
  retrieval: { chunks: 5, latency_ms: 2841, model: 'Demo ruleset · RAG pending' },
}

const kycResult = {
  case_id: 'CASE-003',
  category: 'KYC document verification',
  summary:
    '客户提交了四个月前出具的水电账单作为地址证明，已超过 SOP 规定的三个月有效期，当前材料不可接受。',
  sop_references: [
    {
      source: 'Bank Operations SOP v1',
      section: '§2.3 Document Verification Checklist',
      page: 4,
      excerpt: '个人客户地址证明须为最近 3 个月内出具的银行账单、公用事业账单或政府信函。',
      score: 0.97,
    },
    {
      source: 'Bank Operations SOP v1',
      section: '§6.2 Address Update',
      page: 9,
      excerpt: '地址变更须验证有效地址证明，并记录文件日期、类型及核验结果。',
      score: 0.86,
    },
  ],
  next_actions: [
    '退回当前水电账单并说明文件已超过有效期',
    '请客户补交最近 3 个月内出具的合资格地址证明',
    '在 case 记录中注明文件日期、退回原因与客户通知时间',
  ],
  risk_flags: [
    { level: 'HIGH', text: '使用过期文件完成 KYC 将构成材料核验缺口' },
    { level: 'LOW', text: '补件前不得完成地址验证或关闭 case' },
  ],
  retrieval: { chunks: 5, latency_ms: 2196, model: 'Demo ruleset · RAG pending' },
}

function analyzeCase(text) {
  const normalized = text.toLowerCase()
  if (/地址|水电|账单|address|utility|四个月|4个月/.test(normalized)) {
    return kycResult
  }
  if (/冻结|freeze|frozen|通知|转账/.test(normalized)) {
    return freezeResult
  }
  return {
    case_id: 'UNMATCHED',
    category: 'Manual review required',
    summary: '当前模拟知识库未找到与该 case 足够相关的 SOP 条目，已按安全降级策略转交人工判断。',
    sop_references: [],
    next_actions: ['建议人工处理', '补充 case 的时间、渠道、交易或文件类型等关键事实'],
    risk_flags: [{ level: 'MEDIUM', text: '无匹配 SOP，请勿仅依据 AI 输出作出决定' }],
    retrieval: { chunks: 0, latency_ms: 1204, model: 'Demo ruleset · RAG pending' },
  }
}

app.use(async (ctx) => {
  if (ctx.method === 'GET' && ctx.path === '/api/health') {
    ctx.body = { ok: true, mode: 'demo' }
    return
  }

  if (ctx.method === 'POST' && ctx.path === '/api/analyze') {
    const text = String(ctx.request.body?.case_text || '').trim()
    if (!text) {
      ctx.status = 400
      ctx.body = { error: '请输入 case 描述后再分析。' }
      return
    }

    await new Promise((resolve) => setTimeout(resolve, 1150))
    ctx.body = analyzeCase(text)
    return
  }

  ctx.status = 404
  ctx.body = { error: 'Not found' }
})

app.listen(port, () => {
  console.log(`OpsPilot API listening on http://localhost:${port}`)
})
