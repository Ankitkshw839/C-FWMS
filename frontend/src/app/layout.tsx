import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'C-FWMS - Canteen Food Waste Management System',
  description: 'Reduce food waste through intelligent tracking and analytics',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
