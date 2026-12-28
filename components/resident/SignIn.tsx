'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { useResident } from './ResidentContext'

function splitFlat(flat: string) {
  const m = flat.match(/^([A-Za-z]+)\s*-?\s*(\d+)$/)
  return m ? { block: m[1].toUpperCase(), num: m[2] } : null
}

export default function SignIn() {
  const { signIn } = useResident()
  const [flats, setFlats] = useState<string[] | null>(null)
  const [block, setBlock] = useState('')
  const [flat, setFlat] = useState('')
  const [typed, setTyped] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetch('/api/resident/flats').then(r => r.json()).then(j => setFlats(j.flats || [])).catch(() => setFlats([]))
  }, [])

  const blocks = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const f of flats || []) {
      const p = splitFlat(f)
      if (!p) continue
      if (!map.has(p.block)) map.set(p.block, [])
      map.get(p.block)!.push(f)
    }
    return map
  }, [flats])

  const usePicker = blocks.size > 0
  const chosen = usePicker ? flat : typed.trim().toUpperCase()

  async function go(e: React.FormEvent) {
    e.preventDefault()
    if (!chosen) return
    setBusy(true); setError('')
    const err = await signIn(chosen)
    if (err) setError(err)
    setBusy(false)
  }

  return (
    <main className="entry">
      <div className="glow-a" aria-hidden="true" />
      <div className="glow-b" aria-hidden="true" />
      <form className="entry-inner" onSubmit={go}>
        <div className="brandmark">
          <span className="mark" style={{ width: 42, height: 42, fontSize: 21 }}>S</span>
          <span><b>Sampada Residency</b><small>Bengaluru{flats && flats.length ? ` · ${flats.length} homes` : ''}</small></span>
        </div>

        <h1 className="rise">Every rupee,<br /><em>out in the open.</em></h1>
        <p className="lede rise d1">Pick your flat to see collections, spending and dues for our society.</p>

        {usePicker ? (
          <div className="picker rise d2">
            <div className="eyebrow" id="block-label">1 · Your block</div>
            <div className="block-grid" role="group" aria-labelledby="block-label">
              {Array.from(blocks.keys()).map(b => (
                <button key={b} type="button" className="pick" aria-pressed={block === b}
                  onClick={() => { setBlock(b); setFlat(''); setError('') }}>{b}</button>
              ))}
            </div>
            <div className="eyebrow" id="flat-label" style={{ marginTop: 18 }}>2 · Your flat</div>
            <div className="flat-grid" role="group" aria-labelledby="flat-label">
              {(blocks.get(block) || []).map(f => (
                <button key={f} type="button" className="pick" aria-pressed={flat === f} onClick={() => { setFlat(f); setError('') }}>{f}</button>
              ))}
              {!block && <p className="muted" style={{ gridColumn: '1 / -1', fontSize: 13, padding: '12px 0' }}>Choose a block first.</p>}
            </div>
          </div>
        ) : (
          <div className="picker rise d2">
            <label htmlFor="flat-no" className="eyebrow">Your flat number</label>
            <input id="flat-no" value={typed} onChange={e => setTyped(e.target.value)} autoCapitalize="characters" autoComplete="off"
              placeholder={flats === null ? 'Loading flats…' : 'e.g. A1'} style={{ height: 58, fontSize: 18, fontWeight: 700, fontFamily: 'var(--mono)' }} />
          </div>
        )}

        <button className="btn lg block rise d3" style={{ marginTop: 18 }} disabled={!chosen || busy}>
          {busy ? 'Opening…' : chosen ? <>View statement for {chosen} <ArrowRight size={18} aria-hidden="true" /></> : 'Select your flat'}
        </button>
        {error && <p className="entry-error" role="alert">{error}</p>}

        <div className="entry-foot"><LockKeyhole size={14} aria-hidden="true" /> Read-only · nothing can be changed here</div>
        <div style={{ flex: 1 }} />
        <Link href="/admin" className="link-btn" style={{ alignSelf: 'center', color: 'var(--muted)', marginTop: 28 }}>Treasurer sign-in</Link>
      </form>
    </main>
  )
}
