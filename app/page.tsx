'use client'
import dynamic from 'next/dynamic'
import Header from '../src/sections/Header'
import Presentation from '../src/sections/Presentation'
// Lazy load sections below the fold
const Philosophy = dynamic(() => import('../src/sections/Philosophy'))
const Skills = dynamic(() => import('../src/sections/Skills'))
const Lab = dynamic(() => import('../src/sections/Lab'))
const Society = dynamic(() => import('../src/sections/Society'))
const Education = dynamic(() => import('../src/sections/Education'))
const Portfolio = dynamic(() => import('../src/sections/Portfolio'))
const About = dynamic(() => import('../src/sections/About'))
const Footer = dynamic(() => import('../src/sections/Footer'))

export default function Home() {
  return (
    <>
      <Header />
      <Presentation />
      <Philosophy />
      <Skills />
      <Society />
      <Education />
      <Portfolio />
      <Lab />
      <About />
      <Footer />
    </>
  )
}
