'use client'

import CaseStudyLayout from '@/components/CaseStudyLayout'
import { caseStudies } from '@/data/case-studies'

export default function NCR() {
  return <CaseStudyLayout study={caseStudies.ncr} />
}
