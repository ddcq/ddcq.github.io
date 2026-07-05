'use client'
import dynamic from 'next/dynamic'
import Header from '../src/sections/Header'
import Presentation from '../src/sections/Presentation'
// Lazy load sections below the fold
const Portfolio = dynamic(() => import('../src/sections/Portfolio'))
const Lab = dynamic(() => import('../src/sections/Lab'))
const Society = dynamic(() => import('../src/sections/Society'))
const WhyIBuild = dynamic(() => import('../src/sections/WhyIBuild'))
const Footer = dynamic(() => import('../src/sections/Footer'))

export default function Home() {
  return (
    <>
      <Header />
      <Presentation />
      <Portfolio />
      <Lab />
      <Society />
      <WhyIBuild />
      <Footer />
    </>
  )
}
