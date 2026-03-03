'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft, MessageCircle, Send, Clock, Shield, Zap } from 'lucide-react'

const TELEGRAM_URL = 'https://t.me/ROLF_OTP_ADMIN'

export default function SupportPage() {
  const router = useRouter()
  return (
    <div className="min-h-dvh bg-background flex flex-col font-sans">
      {/* Subtle dot grid background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, oklch(0.55 0 0 / 0.18) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">

          {/* Back link */}
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-10 tap-target -ml-1"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {/* Card */}
          <div
            className="rounded-3xl border overflow-hidden"
            style={{
              borderColor: 'oklch(0.72 0.17 158 / 0.22)',
              background: 'linear-gradient(160deg, oklch(0.135 0.008 240) 0%, oklch(0.115 0.006 240) 100%)',
            }}
          >
            {/* Top accent line */}
            <div
              className="h-[2px]"
              style={{
                background: 'linear-gradient(to right, oklch(0.72 0.17 158), oklch(0.68 0.16 192), oklch(0.65 0.18 248))',
              }}
            />

            <div className="p-8 sm:p-10 flex flex-col items-center text-center">
              {/* Icon */}
              <div
                className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.72 0.17 158 / 0.15) 0%, oklch(0.65 0.18 248 / 0.10) 100%)',
                  border: '1px solid oklch(0.72 0.17 158 / 0.30)',
                  boxShadow: '0 0 40px oklch(0.72 0.17 158 / 0.12)',
                }}
              >
                <MessageCircle className="h-9 w-9 text-primary" />
              </div>

              {/* Heading */}
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4"
                style={{
                  background: 'oklch(0.72 0.17 158 / 0.10)',
                  border: '1px solid oklch(0.72 0.17 158 / 0.25)',
                  color: 'oklch(0.76 0.17 158)',
                }}
              >
                <Zap className="h-2.5 w-2.5" />
                24/7 Support
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold mb-3 text-balance">
                We are here to help
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed mb-8 max-w-sm text-balance">
                Contact our administrator directly on Telegram. We respond fast — usually within minutes, any time of day or night.
              </p>

              {/* Telegram CTA */}
              <a
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-3 h-14 rounded-2xl text-primary-foreground font-bold text-base transition-all duration-200 active:scale-[0.98] tap-target-lg"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 50%, oklch(0.65 0.18 248) 100%)',
                  boxShadow: '0 0 28px oklch(0.72 0.17 158 / 0.35), 0 4px 16px oklch(0 0 0 / 0.25)',
                }}
              >
                <Send className="h-5 w-5" />
                Open Telegram
              </a>

              {/* Divider */}
              <div className="w-full h-px bg-border/40 my-8" />

              {/* Feature pills */}
              <div className="flex flex-wrap gap-3 justify-center">
                {[
                  { icon: Clock,   label: 'Avg. response &lt; 5 min' },
                  { icon: Shield,  label: 'Private & secure' },
                  { icon: Zap,     label: 'Available 24/7' },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-muted-foreground"
                    style={{ border: '1px solid oklch(0.22 0.007 240 / 0.70)' }}
                  >
                    <Icon className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                    <span dangerouslySetInnerHTML={{ __html: label }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Subtle note */}
          <p className="text-center text-xs text-muted-foreground/50 mt-6">
            You will be redirected to Telegram to start a chat.
          </p>
        </div>
      </main>
    </div>
  )
}
