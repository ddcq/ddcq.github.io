'use client'
export default function Footer() {
  return (
    <footer className="footer p-10 bg-surface text-text/60 border-t border-white/5">
      <nav>
        <h6 className="text-body-sm font-semibold text-text/80 mb-2">Me Contacter</h6>
        <a className="ds-link" href="mailto:contact.ddcq@erine.email">
          Par email
        </a>
      </nav>
      <nav>
        <h6 className="text-body-sm font-semibold text-text/80 mb-2">Around the Web</h6>
        <a className="ds-link" href="http://ca.linkedin.com/in/denis-declercq-bb6b298">
          LinkedIn
        </a>
        <a className="ds-link" href="http://www.viadeo.com/p/0021epf6mkaedrhk">
          Viadeo
        </a>
      </nav>
    </footer>
  )
}
