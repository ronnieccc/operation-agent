import { useEffect, useMemo, useState } from 'react'

const SAMPLES = [
  {
    label: '账户冻结投诉',
    tone: 'purple',
    text: '客户来电投诉账户突然被冻结，无法完成转账。客户表示从未收到任何通知，要求立即解冻。账户已冻结超过 24 小时，请协助判断处理流程和风险。',
  },
  {
    label: 'KYC 地址证明',
    tone: 'blue',
    text: '客户提交了一张四个月前出具的水电账单作为地址证明。请确认该文件是否仍然有效，以及运营人员下一步应该如何处理。',
  },
]

function Icon({ name, size = 18 }) {
  const paths = {
    sparkle: <><path d="M12 3l1.35 3.65L17 8l-3.65 1.35L12 13l-1.35-3.65L7 8l3.65-1.35L12 3Z"/><path d="M5 13l.8 2.2L8 16l-2.2.8L5 19l-.8-2.2L2 16l2.2-.8L5 13Z"/></>,
    shield: <path d="M12 3 5 6v5c0 4.7 2.9 7.7 7 10 4.1-2.3 7-5.3 7-10V6l-7-3Z"/>,
    file: <><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v5h5M10 13h5M10 17h5"/></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    copy: <><rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z"/></>,
    target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M15 9l5-5"/></>,
    alert: <><path d="M10.3 4.5 2.7 18a2 2 0 0 0 1.8 3h15a2 2 0 0 0 1.8-3L13.7 4.5a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></>,
    thumbsUp: <><path d="M7 10v10H3V10zM7 18l3 2h6.5a2 2 0 0 0 2-1.6l1.2-6A2 2 0 0 0 17.8 10H14l.7-3.2A2.3 2.3 0 0 0 12.5 4L7 10Z"/></>,
    thumbsDown: <><path d="M7 14V4H3v10zM7 6l3-2h6.5a2 2 0 0 1 2 1.6l1.2 6a2 2 0 0 1-1.9 2.4H14l.7 3.2a2.3 2.3 0 0 1-2.2 2.8L7 14Z"/></>,
    refresh: <><path d="M20 7v5h-5"/><path d="M19 12a7 7 0 1 0-2 5"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Header() {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark"><Icon name="sparkle" size={20} /></div>
        <div>
          <div className="brand-name">OpsPilot <span>AI</span></div>
          <div className="brand-sub">Bank Operations Copilot</div>
        </div>
      </div>
      <div className="header-actions">
        <div className="demo-pill"><span className="pulse-dot" /> Demo environment</div>
        <div className="avatar">RW</div>
      </div>
    </header>
  )
}

function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-orbit">
        <span className="orbit-dot one" />
        <span className="orbit-dot two" />
        <div className="empty-icon"><Icon name="sparkle" size={27} /></div>
      </div>
      <h2>Ready when you are</h2>
      <p>输入 case 后，AI 将检索 SOP 并生成<br />结构化处理建议与风险提示。</p>
      <div className="capabilities">
        <span><Icon name="book" size={15} /> SOP-grounded</span>
        <span><Icon name="shield" size={15} /> Risk-aware</span>
        <span><Icon name="clock" size={15} /> Under 8 sec</span>
      </div>
    </div>
  )
}

function LoadingState({ phase }) {
  return (
    <div className="loading-state">
      <div className="loader-wrap"><Icon name="sparkle" size={26} /></div>
      <h2>{phase}</h2>
      <p>正在将 case 与模拟知识库中的 SOP 条目进行匹配</p>
      <div className="loading-steps">
        <span className="done"><Icon name="check" size={14} /> 解析 case</span>
        <span className={phase.includes('生成') ? 'done' : 'active'}><span className="mini-spin" /> 检索 SOP</span>
        <span className={phase.includes('生成') ? 'active' : ''}><span className="step-dot" /> 生成建议</span>
      </div>
    </div>
  )
}

function SectionHeading({ icon, title, meta }) {
  return (
    <div className="section-heading">
      <span className="section-icon"><Icon name={icon} size={17} /></span>
      <h3>{title}</h3>
      {meta && <span className="section-meta">{meta}</span>}
    </div>
  )
}

function Results({ result, feedback, setFeedback }) {
  const [copied, setCopied] = useState(false)

  const copyResult = async () => {
    await navigator.clipboard?.writeText(JSON.stringify(result, null, 2))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  return (
    <div className="results">
      <div className="result-topline">
        <div>
          <span className="case-id">{result.case_id}</span>
          <span className="category">{result.category}</span>
        </div>
        <button className="icon-button" onClick={copyResult} title="复制 JSON"><Icon name={copied ? 'check' : 'copy'} size={17} /></button>
      </div>

      <section className="result-section summary-section">
        <SectionHeading icon="sparkle" title="Case Summary" />
        <p>{result.summary}</p>
      </section>

      <section className="result-section">
        <SectionHeading icon="book" title="SOP References" meta={`${result.sop_references.length} sources`} />
        {result.sop_references.length ? (
          <div className="reference-list">
            {result.sop_references.map((reference, index) => (
              <article className="reference-card" key={`${reference.section}-${index}`}>
                <div className="reference-line">
                  <span className="reference-number">0{index + 1}</span>
                  <div className="reference-title">
                    <strong>{reference.section}</strong>
                    <span>{reference.source} · Page {reference.page}</span>
                  </div>
                  <span className="match-score">{Math.round(reference.score * 100)}% match</span>
                </div>
                <blockquote>“{reference.excerpt}”</blockquote>
              </article>
            ))}
          </div>
        ) : <div className="no-reference">未检索到足够相关的 SOP 来源</div>}
      </section>

      <section className="result-section">
        <SectionHeading icon="target" title="Next Best Actions" />
        <ol className="action-list">
          {result.next_actions.map((action, index) => (
            <li key={action}><span>{index + 1}</span><p>{action}</p></li>
          ))}
        </ol>
      </section>

      <section className="result-section risk-section">
        <SectionHeading icon="alert" title="Risk Flags" />
        <div className="risk-list">
          {result.risk_flags.map((risk) => (
            <div className={`risk-item ${risk.level.toLowerCase()}`} key={risk.text}>
              <span className="risk-level">{risk.level}</span>
              <p>{risk.text}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="result-footer">
        <div className="retrieval-info"><span className="ok-dot" /> {result.retrieval.chunks} chunks retrieved · {(result.retrieval.latency_ms / 1000).toFixed(1)}s</div>
        <div className="feedback-block">
          <span>Was this helpful?</span>
          <button className={feedback === 'up' ? 'selected' : ''} onClick={() => setFeedback('up')}><Icon name="thumbsUp" size={16} /></button>
          <button className={feedback === 'down' ? 'selected down' : ''} onClick={() => setFeedback('down')}><Icon name="thumbsDown" size={16} /></button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [caseText, setCaseText] = useState('')
  const [status, setStatus] = useState('idle')
  const [phase, setPhase] = useState('正在检索 SOP...')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState(null)

  const charCount = useMemo(() => caseText.length, [caseText])

  useEffect(() => {
    if (status !== 'loading') return undefined
    const timer = window.setTimeout(() => setPhase('正在生成摘要与建议...'), 700)
    return () => window.clearTimeout(timer)
  }, [status])

  const analyze = async () => {
    if (!caseText.trim()) {
      setError('请先输入 case 描述，或选择一个示例场景。')
      return
    }
    setError('')
    setFeedback(null)
    setPhase('正在检索 SOP...')
    setStatus('loading')
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 15000)
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ case_text: caseText }),
        signal: controller.signal,
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || '分析失败，请稍后重试。')
      setResult(data)
      setStatus('success')
    } catch (requestError) {
      setError(requestError.name === 'AbortError' ? '分析超过 15 秒，请重试。' : requestError.message)
      setStatus('idle')
    } finally {
      window.clearTimeout(timeout)
    }
  }

  const selectSample = (sample) => {
    setCaseText(sample.text)
    setResult(null)
    setStatus('idle')
    setError('')
    setFeedback(null)
  }

  const reset = () => {
    setCaseText('')
    setResult(null)
    setStatus('idle')
    setError('')
    setFeedback(null)
  }

  return (
    <div className="app-shell">
      <Header />
      <main>
        <div className="page-intro">
          <div>
            <div className="eyebrow"><span /> INDEPENDENT PORTFOLIO PROTOTYPE</div>
            <h1>Resolve operations cases<br /><em>with clarity.</em></h1>
          </div>
          <p>Search SOPs, summarize complex cases and surface the<br className="desktop-only" /> next best action — grounded in policy, not guesswork.</p>
        </div>

        <div className="workspace">
          <section className="input-panel">
            <div className="panel-label"><span>01</span><div><strong>Describe the case</strong><small>中英文均可</small></div></div>
            <div className={`textarea-wrap ${error ? 'has-error' : ''}`}>
              <textarea
                value={caseText}
                onChange={(event) => { setCaseText(event.target.value); setError('') }}
                maxLength={2000}
                placeholder={'粘贴或输入运营 case...\n\n例如：客户投诉账户被冻结，但没有收到通知。账户已冻结超过 24 小时，客户要求立即解冻。'}
                disabled={status === 'loading'}
              />
              <div className="textarea-footer">
                <span>{charCount.toLocaleString()} / 2,000</span>
                {caseText && <button onClick={() => setCaseText('')} title="清空"><Icon name="close" size={15} /></button>}
              </div>
            </div>
            {error && <div className="error-message"><Icon name="alert" size={15} /> {error}</div>}

            <button className="analyze-button" onClick={analyze} disabled={status === 'loading'}>
              {status === 'loading' ? <><span className="button-spinner" /> Analyzing case</> : <><Icon name="sparkle" size={18} /> Analyze case <Icon name="arrow" size={18} /></>}
            </button>
            <div className="privacy-note"><Icon name="shield" size={14} /> Demo only · Do not enter real customer data</div>

            <div className="sample-area">
              <div className="sample-heading"><span>TRY A SAMPLE CASE</span><span className="line" /></div>
              <div className="sample-list">
                {SAMPLES.map((sample) => (
                  <button key={sample.label} className="sample-card" onClick={() => selectSample(sample)} disabled={status === 'loading'}>
                    <span className={`sample-icon ${sample.tone}`}><Icon name={sample.tone === 'purple' ? 'shield' : 'file'} size={17} /></span>
                    <span><strong>{sample.label}</strong><small>{sample.text.slice(0, 27)}...</small></span>
                    <Icon name="arrow" size={16} />
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="output-panel">
            <div className="output-header">
              <div className="panel-label"><span>02</span><div><strong>AI analysis</strong><small>SOP-grounded output</small></div></div>
              {result && <button className="reset-button" onClick={reset}><Icon name="refresh" size={14} /> New case</button>}
            </div>
            <div className="output-content">
              {status === 'idle' && <EmptyState />}
              {status === 'loading' && <LoadingState phase={phase} />}
              {status === 'success' && result && <Results result={result} feedback={feedback} setFeedback={setFeedback} />}
            </div>
          </section>
        </div>
      </main>
      <footer><span>OpsPilot AI · v0.1 prototype</span><span>Simulated SOP data · Not for production use</span></footer>
    </div>
  )
}
