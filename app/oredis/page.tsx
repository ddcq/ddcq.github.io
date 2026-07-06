'use client'

import CaseStudyLayout from '@/components/CaseStudyLayout'
import { caseStudies } from '@/data/case-studies'

export default function Oredis() {
  return <CaseStudyLayout study={caseStudies.oredis} />
}
