'use client'
import Section from '../components/Section'

export default function Footer() {
  return (
    <Section asFooter id="contact" label="CONTACT" title="Restons en contact">
      <div className="flex flex-wrap justify-center gap-12 sm:gap-16 lg:gap-24">
        <div className="text-center">
          <h6 className="ds-label mb-4">Me Contacter</h6>
          <a className="ds-link text-body-sm" href="mailto:contact.ddcq@erine.email">
            Par email
          </a>
        </div>
        <div className="text-center">
          <h6 className="ds-label mb-4">Around the Web</h6>
          <div className="flex flex-col gap-3">
            <a className="ds-link text-body-sm" href="http://ca.linkedin.com/in/denis-declercq-bb6b298">
              LinkedIn
            </a>
            <a className="ds-link text-body-sm" href="http://www.viadeo.com/p/0021epf6mkaedrhk">
              Viadeo
            </a>
          </div>
        </div>
      </div>
      <div className="text-center mt-16">
        <p className="text-caption text-base-content/30">&copy; {new Date().getFullYear()} Denis Declercq</p>
      </div>
    </Section>
  )
}
