import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: 'ROLF OTP — Fast & Secure Global Activation',
  description: 'Premium OTP service with instant activation and bank-level security. 50+ countries, instant delivery.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/logo.png', sizes: '32x32', type: 'image/png' },
      { url: '/logo.png', sizes: '64x64', type: 'image/png' },
      { url: '/logo.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: { url: '/logo.png', sizes: '180x180', type: 'image/png' },
    shortcut: '/logo.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  /* Allow user scaling for accessibility, but set max to 3 to prevent accidental zoom */
  maximumScale: 3,
  userScalable: true,
  /* cover = content extends into safe areas (notch/home indicator) */
  viewportFit: 'cover',
  themeColor: '#0a0a0f',
  /* Ensure browser chrome resize (keyboard) doesn't affect layout */
  interactiveWidget: 'resizes-content',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
