/**
 * Account balance badge: one composer-dock reading of the signed-in account's
 * recharge wallet, re-read from the account Remote while the page is visible.
 * The badge hides itself while signed out, and shows a muted placeholder when a
 * first read fails instead of pretending the account has no balance.
 */
window.__ModuleLoader__.load({
  id: '@local/account-balance-badge',
  factory(require) {
    const React = require('react')
    // The baseline module table ships react-dom; a host without it still renders
    // the reading, with the tooltip anchored inside the badge instead of portaled.
    let ReactDOM = null
    try { ReactDOM = require('react-dom') } catch (_error) { ReactDOM = null }
    const h = React.createElement

    /** Locale namespace owned by this plugin. */
    const NS = 'balance.badge'
    /** Normal cadence for one account read; focus and account refreshes read sooner. */
    const REFRESH_MS = 5000
    /** Host release shown as the client version; the account Remote requires one. */
    const VERSION = (globalThis.__DSH_BOOT__ && globalThis.__DSH_BOOT__.release
      && globalThis.__DSH_BOOT__.release.version) || '0.0.0'

    const en = {
      label: 'Balance',
      bonus: 'Bonus credit',
      failed: 'Balance unavailable',
      stale: 'may be out of date',
      currentBalance: 'Current balance',
      decrease: 'Balance decrease',
      decreaseSince: 'Balance decrease (since {time}, UTC+8)',
      peakHours: 'Peak hours',
      offPeakHours: 'Off-peak hours',
      currentPeriod: 'Current rate',
      peakRule: 'Workdays 09:00–12:00, 14:00–18:00 (UTC+8)',
      offPeakRule: 'All other times, weekends and holidays included (UTC+8)',
      peakNow: 'Peak',
      offPeakNow: 'Off-peak',
    }
    const zh = {
      label: '余额',
      bonus: '赠送额度',
      failed: '余额读取失败',
      stale: '可能不是最新',
      currentBalance: '当前余额',
      decrease: '余额减少',
      decreaseSince: '余额减少（自 {time} 起）',
      peakHours: '高峰时段',
      offPeakHours: '低谷时段',
      currentPeriod: '当前时段',
      peakRule: '工作日 09:00–12:00、14:00–18:00',
      offPeakRule: '其余时间，含周末与节假日',
      peakNow: '高峰',
      offPeakNow: '低谷',
    }
    const ja = {
      label: '残高',
      bonus: 'ボーナス残高',
      failed: '残高を取得できません',
      stale: '最新でない可能性があります',
      currentBalance: '現在の残高',
      decrease: '残高の減少',
      decreaseSince: '残高の減少（{time} 以降、UTC+8）',
      peakHours: 'ピーク時間帯',
      offPeakHours: 'オフピーク時間帯',
      currentPeriod: '現在の料金区分',
      peakRule: '平日 09:00–12:00、14:00–18:00（UTC+8）',
      offPeakRule: 'それ以外の時間（週末・祝日を含む、UTC+8）',
      peakNow: 'ピーク',
      offPeakNow: 'オフピーク',
    }
    const es = {
      label: 'Saldo',
      bonus: 'Crédito de bonificación',
      failed: 'Saldo no disponible',
      stale: 'puede estar desactualizado',
      currentBalance: 'Saldo actual',
      decrease: 'Reducción del saldo',
      decreaseSince: 'Reducción del saldo (desde {time}, UTC+8)',
      peakHours: 'Horas punta',
      offPeakHours: 'Horas valle',
      currentPeriod: 'Tarifa actual',
      peakRule: 'Días laborables 09:00–12:00, 14:00–18:00 (UTC+8)',
      offPeakRule: 'Todas las demás horas, fines de semana y festivos incluidos (UTC+8)',
      peakNow: 'Punta',
      offPeakNow: 'Valle',
    }
    const fr = {
      label: 'Solde',
      bonus: 'Crédit bonus',
      failed: 'Solde indisponible',
      stale: 'peut être obsolète',
      currentBalance: 'Solde actuel',
      decrease: 'Baisse du solde',
      decreaseSince: 'Baisse du solde (depuis {time}, UTC+8)',
      peakHours: 'Heures pleines',
      offPeakHours: 'Heures creuses',
      currentPeriod: 'Tarif actuel',
      peakRule: 'Jours ouvrés 09:00–12:00, 14:00–18:00 (UTC+8)',
      offPeakRule: 'Toutes les autres heures, week-ends et jours fériés inclus (UTC+8)',
      peakNow: 'Plein',
      offPeakNow: 'Creux',
    }
    const de = {
      label: 'Guthaben',
      bonus: 'Bonusguthaben',
      failed: 'Guthaben nicht verfügbar',
      stale: 'möglicherweise veraltet',
      currentBalance: 'Aktuelles Guthaben',
      decrease: 'Guthabenrückgang',
      decreaseSince: 'Guthabenrückgang (seit {time}, UTC+8)',
      peakHours: 'Hauptzeiten',
      offPeakHours: 'Nebenzeiten',
      currentPeriod: 'Aktueller Tarif',
      peakRule: 'Werktage 09:00–12:00, 14:00–18:00 (UTC+8)',
      offPeakRule: 'Alle anderen Zeiten, Wochenenden und Feiertage eingeschlossen (UTC+8)',
      peakNow: 'Hauptzeit',
      offPeakNow: 'Nebenzeit',
    }
    const ru = {
      label: 'Баланс',
      bonus: 'Бонусный баланс',
      failed: 'Баланс недоступен',
      stale: 'возможно, устарело',
      currentBalance: 'Текущий баланс',
      decrease: 'Уменьшение баланса',
      decreaseSince: 'Уменьшение баланса (с {time}, UTC+8)',
      peakHours: 'Пиковые часы',
      offPeakHours: 'Непиковые часы',
      currentPeriod: 'Текущий тариф',
      peakRule: 'Рабочие дни 09:00–12:00, 14:00–18:00 (UTC+8)',
      offPeakRule: 'Всё остальное время, включая выходные и праздники (UTC+8)',
      peakNow: 'Пик',
      offPeakNow: 'Непик',
    }
    const pt = {
      label: 'Saldo',
      bonus: 'Crédito de bônus',
      failed: 'Saldo indisponível',
      stale: 'pode estar desatualizado',
      currentBalance: 'Saldo atual',
      decrease: 'Redução do saldo',
      decreaseSince: 'Redução do saldo (desde {time}, UTC+8)',
      peakHours: 'Horários de pico',
      offPeakHours: 'Horários fora de pico',
      currentPeriod: 'Tarifa atual',
      peakRule: 'Dias úteis 09:00–12:00, 14:00–18:00 (UTC+8)',
      offPeakRule: 'Todos os outros horários, fins de semana e feriados incluídos (UTC+8)',
      peakNow: 'Pico',
      offPeakNow: 'Fora de pico',
    }

    /** Currency symbol; an unknown currency falls back to its code beside the amount. */
    const SYMBOLS = { CNY: '¥', USD: '$' }

    /** Peak hours follow Beijing time: workdays 09:00–12:00 and 14:00–18:00. */
    function isPeakTime(date) {
      // Shift to Beijing (UTC+8) and read the UTC fields, so the answer does not
      // depend on the machine's local time zone.
      const beijing = new Date(date.getTime() + 8 * 3600 * 1000)
      const day = beijing.getUTCDay()
      if (day === 0 || day === 6) return false
      const minutes = beijing.getUTCHours() * 60 + beijing.getUTCMinutes()
      return (minutes >= 540 && minutes < 720) || (minutes >= 840 && minutes < 1080)
    }

    /** Local storage record of one Beijing day's spend accumulator. */
    const DAILY_KEY = 'dsh.balance-badge.daily'

    /** Beijing calendar day key, e.g. 2026-12-06. */
    function dayKey(date) {
      const beijing = new Date(date.getTime() + 8 * 3600 * 1000)
      const month = String(beijing.getUTCMonth() + 1).padStart(2, '0')
      const day = String(beijing.getUTCDate()).padStart(2, '0')
      return `${beijing.getUTCFullYear()}-${month}-${day}`
    }

    /** Beijing clock text (HH:MM) for one timestamp. */
    function clockText(timestamp) {
      const beijing = new Date(timestamp + 8 * 3600 * 1000)
      return String(beijing.getUTCHours()).padStart(2, '0') + ':'
        + String(beijing.getUTCMinutes()).padStart(2, '0')
    }

    /** @returns {object | null} the stored day record, or null when absent/unusable. */
    function loadDaily() {
      try {
        const raw = window.localStorage.getItem(DAILY_KEY)
        if (raw === null) return null
        const parsed = JSON.parse(raw)
        if (parsed && typeof parsed.date === 'string' && typeof parsed.currency === 'string'
          && typeof parsed.lastCents === 'number' && typeof parsed.spentCents === 'number') return parsed
      } catch (_error) {
        // Storage can be unavailable in a restricted page; the panel then starts fresh.
      }
      return null
    }

    /** @param {object} value - record to persist. */
    function saveDaily(value) {
      try { window.localStorage.setItem(DAILY_KEY, JSON.stringify(value)) } catch (_error) {
        // Ignore a full or disabled store; the in-memory record still drives the panel.
      }
    }

    /**
     * Exact integer cents for one wallet balance string, truncating beyond the cent
     * the same way the visible amount does.
     * @param {string} amount - decimal balance string.
     * @returns {number | null} signed cents.
     */
    function toCents(amount) {
      const parts = splitAmount(amount)
      if (parts === null) return null
      const cents = Number(parts.integer) * 100 + Number((parts.fraction + '00').slice(0, 2))
      if (!Number.isFinite(cents)) return null
      return parts.negative ? -cents : cents
    }

    /** Format integer cents with the wallet's currency symbol. @param {number} cents - amount. */
    function centsLabel(cents, currency) {
      const symbol = SYMBOLS[currency]
      const sign = cents < 0 ? '-' : ''
      return sign + (symbol === undefined ? currency + ' ' : symbol) + centsText(Math.abs(cents))
    }

    /** Sum one currency's wallets as integer cents. */
    function walletCents(wallets, currency) {
      if (!Array.isArray(wallets)) return 0
      return wallets.reduce((total, wallet) => {
        if (!wallet || wallet.currency !== currency) return total
        const cents = toCents(wallet.balance)
        return cents === null ? total : total + cents
      }, 0)
    }

    const CSS = `
      .abb-anchor {
        display: inline-flex;
        min-width: 0;
        /* The context meter's trigger size, not the 1px-smaller stats pills. */
        font-size: var(--dsh-content-font-size-secondary, 13px);
        line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));
      }
      .abb-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        box-sizing: border-box;
        max-width: 100%;
        padding: 1px 8px;
        border: none;
        border-radius: var(--dsw-radius-sm);
        background: transparent;
        color: var(--dsw-alias-label-tertiary);
        font: inherit;
        font-variant-numeric: tabular-nums;
        line-height: inherit;
        white-space: nowrap;
        cursor: pointer;
      }
      .abb-pill svg {
        width: 14px;
        height: 14px;
        flex: none;
      }
      .abb-label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .abb-pill[data-abb-state='failed'] .abb-label {
        color: var(--dsw-alias-label-quaternary, var(--dsw-alias-label-tertiary));
      }
      @media (hover: hover) {
        .abb-pill:hover {
          background: var(--dsw-alias-interactive-bg-hover);
          color: var(--dsw-alias-label-secondary);
        }
      }
      .abb-pill[data-abb-open='true'] {
        background: var(--dsw-alias-interactive-bg-hover);
        color: var(--dsw-alias-label-secondary);
      }
      .abb-pill:focus-visible {
        outline-style: solid;
        outline-offset: 2px;
      }
      /* Host tooltip surface: same bubble geometry and type as the shipped pills. */
      .abb-tip {
        display: inline-flex;
        align-items: safe center;
        gap: 8px;
        position: fixed;
        z-index: 1100;
        width: max-content;
        box-sizing: border-box;
        max-width: min(50vw, calc(100vw - 24px));
        max-height: calc(100vh - 24px);
        overflow: auto;
        padding: 3px 7px;
        border-radius: var(--dsw-radius-sm);
        background: var(--dsw-alias-tooltip-bg);
        color: var(--dsw-alias-tooltip-label);
        font-size: 13px;
        line-height: 20px;
        white-space: pre-line;
        overflow-wrap: break-word;
        pointer-events: none;
        animation: abb-tip-in .15s var(--ds-ease-in-out);
      }
      @keyframes abb-tip-in {
        0% { opacity: 0 }
      }
      @media (prefers-reduced-motion: reduce) {
        .abb-tip { animation: none }
      }
      /* Click-open panel: the Token 用量 dialog's surface, heading rule, and padding. */
      .abb-panel {
        position: fixed;
        z-index: 1100;
        box-sizing: border-box;
        width: max-content;
        min-width: min(300px, calc(100vw - 24px));
        max-width: min(400px, calc(100vw - 24px));
        padding: 16px;
        border: 0;
        border-radius: var(--dsw-radius-lg);
        background: var(--dsw-specific-menu);
        backdrop-filter: var(--dsw-menu-backdrop-filter);
        --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
        box-shadow: var(--dsw-elevation-prominent);
        font-size: 12px;
        line-height: 18px;
        color: var(--dsw-alias-label-secondary);
        cursor: default;
        max-height: calc(100dvh - 24px);
        overflow-x: hidden;
        overflow-y: auto;
        --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
        --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
      }
      .abb-panel-title {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 8px;
        color: var(--dsw-alias-label-primary);
        font-weight: 500;
      }
      .abb-panel-title-label {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .abb-panel-title-label svg {
        width: 14px;
        height: 14px;
        flex: none;
      }
      .abb-panel-title-value {
        font-variant-numeric: tabular-nums;
      }
      .abb-panel-title-rule {
        margin-bottom: 10px;
        border-top: 0.5px solid var(--dsw-alias-border-l2);
      }
      .abb-panel-details {
        display: grid;
        grid-template-columns: minmax(76px, auto) minmax(0, 1fr);
        gap: 6px 16px;
        margin: 0;
        color: var(--dsw-alias-label-tertiary);
      }
      .abb-panel-details dt,
      .abb-panel-details dd {
        min-width: 0;
        margin: 0;
      }
      .abb-panel-details dd {
        color: var(--dsw-alias-label-secondary);
        font-variant-numeric: tabular-nums;
        text-align: right;
      }
    `

    /** Wallet glyph; artwork stays neutral so it inherits the host theme. */
    function WalletIcon() {
      return h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', {
          d: 'M2 4.6C2 3.72 2.72 3 3.6 3h8.8c.88 0 1.6.72 1.6 1.6v.65H3.6',
          fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round',
        }),
        h('rect', {
          x: 2, y: 5.25, width: 12, height: 7.9, rx: 1.9,
          fill: 'none', stroke: 'currentColor', strokeWidth: 1.3,
        }),
        h('circle', { cx: 10.9, cy: 9.2, r: 1.15, fill: 'currentColor' }))
    }

    /**
     * Expand one decimal string (optionally with an exponent) into sign,
     * integer digits, and fraction digits; the Host accepts Platform amounts
     * such as `0E-16` and keeps trailing zeroes.
     * @param {string} amount - decimal balance string.
     * @returns {{ negative: boolean, integer: string, fraction: string } | null}
     */
    function splitAmount(amount) {
      const match = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(String(amount).trim())
      if (match === null) return null
      const negative = match[1] === '-'
      const digits = match[2] + (match[3] || '')
      const point = match[2].length + Number(match[4] || 0)
      let integer
      let fraction
      if (point <= 0) {
        integer = '0'
        fraction = '0'.repeat(-point) + digits
      } else if (point >= digits.length) {
        integer = digits + '0'.repeat(point - digits.length)
        fraction = ''
      } else {
        integer = digits.slice(0, point)
        fraction = digits.slice(point)
      }
      return { negative, integer: integer.replace(/^0+(?=\d)/, ''), fraction }
    }

    /**
     * Mirror Platform Web currency formatting with decimal-string precision:
     * two decimals, positive amounts truncated to cents, positive sub-cent
     * amounts as <0.01, negative amounts rounded with a 0.01 minimum magnitude.
     * @param {string} amount - validated decimal balance string.
     * @param {string} currency - wallet currency code.
     * @returns {string | null} signed currency text, or null for an unusable amount.
     */
    function formatAmount(amount, currency) {
      const parts = splitAmount(amount)
      if (parts === null) return null
      const symbol = SYMBOLS[currency]
      const unsigned = symbol === undefined ? currency + ' ' : symbol
      // Platform writes the sign before the symbol: "-¥0.01", never "¥-0.01".
      const prefix = (parts.negative ? '-' : '') + unsigned
      const fraction = parts.fraction + '000'
      const cents = Number(parts.integer) * 100 + Number(fraction.slice(0, 2))
      if (!Number.isFinite(cents)) return null
      // An exact zero never carries a sign, even for a "-0.000" wire value.
      if (cents === 0 && /^0*$/.test(fraction)) return unsigned + '0.00'
      const subCent = Number(parts.integer) === 0 && fraction.slice(0, 2) === '00'
      // Negative amounts round half up on the third decimal and show a 0.01 floor.
      if (parts.negative) {
        if (subCent) return prefix + '0.01'
        return prefix + centsText(fraction.charAt(2) >= '5' ? cents + 1 : cents)
      }
      if (subCent) return '<' + unsigned + '0.01'
      return prefix + centsText(cents)
    }

    /**
     * Render integer cents as a grouped two-decimal string.
     * @param {number} cents - non-negative cent count.
     * @returns {string} display amount without the currency prefix.
     */
    function centsText(cents) {
      const whole = Math.floor(cents / 100)
      const fraction = String(cents % 100).padStart(2, '0')
      return whole.toLocaleString('en-US') + '.' + fraction
    }

    /**
     * Pick the wallet to read at a glance: the recharge wallet whose currency
     * matches the first entry, preferring CNY when both exist.
     * @param {ReadonlyArray<{ currency: string, balance: string }>} wallets - recharge wallets.
     * @returns {string | null} formatted primary amount.
     */
    function primaryAmount(wallets) {
      if (!Array.isArray(wallets) || wallets.length === 0) return null
      const wallet = wallets.find(entry => entry && entry.currency === 'CNY') || wallets[0]
      return wallet ? formatAmount(wallet.balance, wallet.currency) : null
    }

    /**
     * Positive bonus wallets as display text, skipping zero balances.
     * @param {ReadonlyArray<{ currency: string, balance: string }>} wallets - bonus wallets.
     * @returns {string[]} formatted amounts.
     */
    function bonusTexts(wallets) {
      if (!Array.isArray(wallets)) return []
      return wallets
        .filter(wallet => wallet && Number(wallet.balance) > 0)
        .map(wallet => formatAmount(wallet.balance, wallet.currency))
        .filter(entry => entry !== null && entry !== undefined)
    }

    /** One badge reading in the composer dock; hides itself without a stored account. */
    function BalanceBadge(props) {
      const { api, t } = props
      const [state, setState] = React.useState({ kind: 'loading' })
      const [tip, setTip] = React.useState(null)
      const [panel, setPanel] = React.useState(null)
      const sequence = React.useRef(0)
      const anchor = React.useRef(null)
      const tipRef = React.useRef(null)
      const panelRef = React.useRef(null)
      const pinned = React.useRef(false)
      const showTimer = React.useRef(null)
      const tipId = React.useId()
      const [daily, setDaily] = React.useState(loadDaily)

      React.useEffect(() => {
        let alive = true
        let timer = null
        const apply = next => {
          if (!alive) return
          setState(previous => {
            // A failed refresh keeps the last known reading and marks it stale.
            if (next.kind === 'failed') {
              return previous.kind === 'ready' ? { ...previous, stale: true } : next
            }
            return next
          })
        }
        const load = () => {
          // Only the newest read may publish: focus, visibility, the timer, and
          // account refreshes can overlap after a top-up.
          const id = sequence.current + 1
          sequence.current = id
          const settle = next => { if (id === sequence.current) apply(next) }
          void api.read().then(settle, () => settle({ kind: 'failed' }))
        }
        const start = () => {
          if (timer !== null) return
          timer = setInterval(() => { if (!document.hidden) load() }, REFRESH_MS)
        }
        const stop = () => {
          if (timer === null) return
          clearInterval(timer)
          timer = null
        }
        const onVisibility = () => {
          if (document.hidden) {
            stop()
          } else {
            load()
            start()
          }
        }
        load()
        start()
        window.addEventListener('focus', load)
        document.addEventListener('visibilitychange', onVisibility)
        const unsubscribe = api.subscribe(load)
        return () => {
          alive = false
          stop()
          window.removeEventListener('focus', load)
          document.removeEventListener('visibilitychange', onVisibility)
          unsubscribe()
        }
      }, [])

      // Fold every balance change into the day's accumulator: a decrease is spend,
      // an increase is a top-up or grant, so a recharge never erases earlier spend.
      React.useEffect(() => {
        if (state.kind !== 'ready') return
        const wallets = Array.isArray(state.wallets) ? state.wallets : []
        const primary = wallets.find(wallet => wallet && wallet.currency === 'CNY') || wallets[0]
        const currency = primary && primary.currency ? primary.currency : 'CNY'
        const total = walletCents(wallets, currency) + walletCents(state.bonusWallets, currency)
        const today = dayKey(new Date())
        setDaily(previous => {
          if (previous === null || previous.date !== today || previous.currency !== currency) {
            const record = {
              date: today, currency, startCents: total, spentCents: 0, rechargedCents: 0,
              lastCents: total, at: Date.now(),
            }
            saveDaily(record)
            return record
          }
          if (previous.lastCents === total) return previous
          const delta = total - previous.lastCents
          const record = {
            ...previous,
            lastCents: total,
            spentCents: previous.spentCents + (delta < 0 ? -delta : 0),
            rechargedCents: previous.rechargedCents + (delta > 0 ? delta : 0),
          }
          saveDaily(record)
          return record
        })
      }, [state])

      const place = () => {
        if (anchor.current === null) return
        setTip(current => (current === null ? { left: 0, top: 0, placed: false } : { ...current, placed: false }))
      }

      const cancelPending = () => {
        if (showTimer.current === null) return
        clearTimeout(showTimer.current)
        showTimer.current = null
      }

      /** Open the reading after a beat on hover, or at once for keyboard focus. */
      const openTip = delay => {
        if (panel !== null) return
        if (showTimer.current !== null) return
        showTimer.current = setTimeout(() => {
          showTimer.current = null
          place()
        }, delay)
      }

      /** Keyboard focus opens immediately, canceling a pending hover delay. */
      const focusTip = () => {
        if (panel !== null) return
        cancelPending()
        place()
      }

      const closeTip = force => {
        cancelPending()
        if (force || !pinned.current) {
          pinned.current = false
          setTip(null)
        }
      }

      // A click opens the detail panel; a second click closes it.
      const togglePanel = () => {
        cancelPending()
        pinned.current = false
        setTip(null)
        setPanel(current => (current === null ? { left: 0, top: 0, placed: false } : null))
      }

      React.useEffect(() => () => cancelPending(), [])

      /** Re-measure the panel after a resize. */
      const unplacePanel = () => {
        setPanel(current => (current === null ? current : { ...current, placed: false }))
      }

      // Escape closes the hover reading and the panel.
      React.useEffect(() => {
        const onKeyDown = event => {
          if (event.key !== 'Escape') return
          cancelPending()
          pinned.current = false
          setTip(null)
          setPanel(null)
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
      }, [])

      React.useEffect(() => {
        if (tip === null && panel === null) return undefined
        const dismiss = event => {
          const anchorElement = anchor.current
          const panelElement = panelRef.current
          if (event.target instanceof Node) {
            if (anchorElement !== null && anchorElement.contains(event.target)) return
            if (panelElement !== null && panelElement.contains(event.target)) return
          }
          pinned.current = false
          setTip(null)
          setPanel(null)
        }
        document.addEventListener('pointerdown', dismiss)
        window.addEventListener('resize', place)
        window.addEventListener('resize', unplacePanel)
        return () => {
          document.removeEventListener('pointerdown', dismiss)
          window.removeEventListener('resize', place)
          window.removeEventListener('resize', unplacePanel)
        }
      }, [tip === null, panel === null])

      // Measure the bubble, then place it on whole pixels above the badge. Whole-pixel
      // left/top (instead of a percentage transform) keep the 13 px text crisp.
      React.useLayoutEffect(() => {
        if (ReactDOM === null || tip === null || tip.placed) return
        const element = tipRef.current
        const anchorElement = anchor.current
        if (element === null || anchorElement === null) return
        const anchorRect = anchorElement.getBoundingClientRect()
        const width = element.offsetWidth
        const height = element.offsetHeight
        const margin = 12
        const left = Math.round(Math.min(
          Math.max(anchorRect.left + anchorRect.width / 2 - width / 2, margin),
          window.innerWidth - margin - width,
        ))
        const top = Math.round(Math.max(anchorRect.top - 8 - height, margin))
        setTip({ left, top, placed: true })
      }, [tip])

      // Same measured placement for the click-open panel, above the badge when it fits.
      React.useLayoutEffect(() => {
        if (ReactDOM === null || panel === null || panel.placed) return
        const element = panelRef.current
        const anchorElement = anchor.current
        if (element === null || anchorElement === null) return
        const anchorRect = anchorElement.getBoundingClientRect()
        const width = element.offsetWidth
        const height = element.offsetHeight
        const margin = 12
        const left = Math.round(Math.min(Math.max(anchorRect.left, margin), window.innerWidth - margin - width))
        const above = anchorRect.top - 8 - height
        const top = Math.round(above >= margin ? above : Math.min(anchorRect.bottom + 8, window.innerHeight - margin - height))
        setPanel({ left, top, placed: true })
      }, [panel])

      // A hidden badge must not resurrect a tooltip or panel when the account returns.
      const hidden = state.kind === 'loading' || state.kind === 'signed-out'
      React.useEffect(() => {
        if (!hidden) return
        pinned.current = false
        setTip(null)
        setPanel(null)
      }, [hidden])

      if (hidden) return null

      // Shared day figures for the badge tooltip and the panel.
      const peak = isPeakTime(new Date())
      const today = dayKey(new Date())
      const current = daily !== null && daily.date === today ? daily : null
      const spentCents = current === null ? 0 : current.spentCents
      const spentText = centsLabel(spentCents, current === null ? 'CNY' : current.currency)
      const decreaseLabel = current !== null && typeof current.at === 'number'
        ? t('decreaseSince', { time: clockText(current.at) })
        : t('decrease')

      let text = '--'
      let detail = t('failed')
      let failed = true
      let amount = null
      let bonus = []
      if (state.kind === 'ready') {
        amount = primaryAmount(state.wallets)
        if (amount === null) return null
        failed = false
        // The badge carries the balance plus the price window at a glance.
        text = t('label') + ' ' + amount + ' · ' + (peak ? t('peakNow') : t('offPeakNow'))
        // Bonus credit is noise at zero; the account endpoint returns the wallet anyway.
        bonus = bonusTexts(state.bonusWallets)
        detail = [
          decreaseLabel + ': ' + spentText,
          ...(bonus.length > 0 ? [t('bonus') + ': ' + bonus.join(' / ')] : []),
        ].join('\n')
        if (state.stale) detail += '\n' + t('stale')
      }

      const tipNode = tip === null || ReactDOM === null ? null : h('div', {
        ref: tipRef,
        id: tipId,
        className: 'abb-tip',
        role: 'tooltip',
        'data-side': 'top',
        style: { left: tip.left, top: tip.top, visibility: tip.placed ? 'visible' : 'hidden' },
      }, detail)

      const rows = [
        [decreaseLabel, spentText],
        ...(bonus.length > 0 ? [[t('bonus'), bonus.join(' / ')]] : []),
        [t('currentPeriod'), peak ? t('peakNow') : t('offPeakNow')],
        [t('peakHours'), t('peakRule')],
        [t('offPeakHours'), t('offPeakRule')],
      ]

      const panelNode = panel === null || ReactDOM === null ? null : h('div', {
        ref: panelRef,
        className: 'abb-panel',
        role: 'dialog',
        'aria-label': t('currentBalance'),
        style: { left: panel.left, top: panel.top, visibility: panel.placed ? 'visible' : 'hidden' },
      },
        h('div', { className: 'abb-panel-title' },
          h('span', { className: 'abb-panel-title-label' }, h(WalletIcon), t('currentBalance')),
          h('span', { className: 'abb-panel-title-value' }, amount === null ? '--' : amount)),
        h('div', { className: 'abb-panel-title-rule' }),
        h('dl', { className: 'abb-panel-details' },
          rows.flatMap(([label, value], index) => [
            h('dt', { key: 'dt' + index }, label),
            h('dd', { key: 'dd' + index }, value),
          ])))

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('span', { className: 'abb-anchor', 'data-composer-stat': 'balance' },
          h('button', {
            ref: anchor,
            type: 'button',
            className: 'abb-pill',
            'data-abb-state': failed ? 'failed' : 'ready',
            'data-abb-open': tip !== null || panel !== null ? 'true' : undefined,
            'aria-haspopup': 'dialog',
            'aria-expanded': panel !== null,
            'aria-label': failed ? t('failed') : text,
            'aria-describedby': tip === null ? undefined : tipId,
            onMouseEnter: () => openTip(200),
            onMouseLeave: () => closeTip(false),
            onFocus: focusTip,
            onBlur: () => closeTip(false),
            onClick: togglePanel,
          },
            h(WalletIcon),
            h('span', { className: 'abb-label' }, text)),
          tipNode === null ? null : ReactDOM.createPortal(tipNode, document.body),
          panelNode === null ? null : ReactDOM.createPortal(panelNode, document.body)))
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.account'],
      apply(ctx) {
        let listeners = new Set()
        ctx.effect(() => () => { listeners = new Set() }, 'balance: refresh listeners')
        ctx.effect(() => ctx.locale.register(NS, { en, zh, ja, es, fr, de, ru, pt }), 'balance: dictionaries')
        // Settings and a returned top-up page publish an explicit refresh.
        ctx.effect(() => ctx.on('account-ui/refresh', () => {
          for (const listener of listeners) listener()
        }), 'balance: account refresh')

        /**
         * Read the current balance through the account Remote.
         * @returns {Promise<object>} ready wallets, signed-out, or failed.
         */
        const read = async () => {
          const client = {
            version: VERSION,
            locale: ctx.locale.getSnapshot().active,
            timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
          }
          const result = await ctx.remote.account.getBalance(client)
          if (!result.ok) return { kind: 'failed' }
          if (result.value === null) return { kind: 'signed-out' }
          if (result.value.status !== 'ready') return { kind: 'failed' }
          return {
            kind: 'ready',
            wallets: result.value.value,
            bonusWallets: result.value.bonusWallets,
          }
        }

        const api = {
          read,
          subscribe(listener) {
            listeners.add(listener)
            return () => { listeners.delete(listener) }
          },
        }

        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock', id: 'balance', order: 2, locale: NS, inject: () => ({ api }),
        }, BalanceBadge))
      },
    }
  },
})
