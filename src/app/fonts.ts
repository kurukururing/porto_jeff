import { Inter, Instrument_Serif, JetBrains_Mono } from 'next/font/google'

const inter = Inter({ variable: '--font-inter', subsets: ['latin'], weight: ['400', '500', '600'] })
const instrument = Instrument_Serif({ variable: '--font-instrument', subsets: ['latin'], weight: '400', style: 'italic' })
const jetbrains = JetBrains_Mono({ variable: '--font-jetbrains', subsets: ['latin'], weight: '400' })

export const fontVars = `${inter.variable} ${instrument.variable} ${jetbrains.variable}`
