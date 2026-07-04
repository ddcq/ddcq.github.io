'use client'
import Section from '../components/Section'

export default function Footer() {
  return (
    <Section asFooter id="contact" label="CONTACT" title="Restons en contact">
      <div className="flex flex-wrap justify-center gap-16">
        <div className="text-center">
          <h6 className="text-body-sm font-semibold text-text/80 mb-4">Me Contacter</h6>
          <a className="ds-link" href="mailto:contact.ddcq@erine.email">
            Par email
          </a>
        </div>
        <div className="text-center">
          <h6 className="text-body-sm font-semibold text-text/80 mb-4">Around the Web</h6>
          <div className="flex flex-col gap-2">
            <a className="ds-link" href="http://ca.linkedin.com/in/denis-declercq-bb6b298">
              LinkedIn
            </a>
            <a className="ds-link" href="http://www.viadeo.com/p/0021epf6mkaedrhk">
              Viadeo
            </a>
          </div>
        </div>
      </div>
    </Section>
  )
}
