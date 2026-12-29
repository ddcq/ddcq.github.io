import { Sigil } from './icons'

export default function BootCurtain({ out }: { out: boolean }) {
  return (
    <div className={`boot${out ? ' boot--out' : ''}`} data-boot aria-hidden="true">
      <div className="boot-inner">
        <Sigil className="boot-sigil" />
        <p className="boot-word">Signal</p>
        <p className="boot-sub">Initialisation du voyage · Denis Declercq</p>
        <div className="boot-bar" />
      </div>
    </div>
  )
}
