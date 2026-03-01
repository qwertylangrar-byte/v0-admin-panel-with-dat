'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SidebarLayout } from '@/components/app-sidebar'
import { CallModal } from '@/components/call-modal'
import { PhoneCall, ArrowLeft, User } from 'lucide-react'

const countries = [
  { code: 'us', name: 'United States',  dialCode: '+1' },
  { code: 'ca', name: 'Canada',         dialCode: '+1' },
  { code: 'mx', name: 'Mexico',         dialCode: '+52' },
  { code: 'gb', name: 'United Kingdom', dialCode: '+44' },
  { code: 'de', name: 'Germany',        dialCode: '+49' },
  { code: 'fr', name: 'France',         dialCode: '+33' },
  { code: 'es', name: 'Spain',          dialCode: '+34' },
  { code: 'it', name: 'Italy',          dialCode: '+39' },
  { code: 'nl', name: 'Netherlands',    dialCode: '+31' },
  { code: 'pl', name: 'Poland',         dialCode: '+48' },
  { code: 'br', name: 'Brazil',         dialCode: '+55' },
  { code: 'au', name: 'Australia',      dialCode: '+61' },
  { code: 'jp', name: 'Japan',          dialCode: '+81' },
  { code: 'in', name: 'India',          dialCode: '+91' },
  { code: 'sg', name: 'Singapore',      dialCode: '+65' },
  { code: 'ae', name: 'UAE',            dialCode: '+971' },
  { code: 'za', name: 'South Africa',   dialCode: '+27' },
  { code: 'ng', name: 'Nigeria',        dialCode: '+234' },
]

export default function CallPage() {
  const [selectedCountry, setSelectedCountry] = useState('')
  const [phoneNumber, setPhoneNumber]         = useState('')
  const [victimName, setVictimName]           = useState('')
  const [showModal, setShowModal]             = useState(false)

  const selectedCountryData = countries.find(c => c.code === selectedCountry)
  const fullNumber = selectedCountryData
    ? `${selectedCountryData.dialCode}${phoneNumber.replace(/^\+\d+/, '')}`
    : phoneNumber

  const canCall = selectedCountry && phoneNumber && phoneNumber.length > (selectedCountryData?.dialCode.length ?? 0)

  return (
    <div className="min-h-screen bg-background font-sans">
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, oklch(0.55 0 0 / 0.18) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <SidebarLayout user={null}>
        {/* pb-nav-safe ensures content isn't hidden behind the mobile bottom nav */}
        <main className="relative z-10 mx-auto max-w-lg px-4 py-5 sm:py-8 pt-5 lg:pt-10 pb-nav-safe form-scroll-container">

          <Link href="/dashboard" className="inline-block mb-5">
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground -ml-2 h-9">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>

          {/* Header */}
          <div className="mb-5">
            <div className="flex items-center gap-3 mb-1.5">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                <PhoneCall className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Quick Actions</p>
                <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">Quick Call</h1>
              </div>
            </div>
            <p className="text-sm text-muted-foreground ml-[52px]">Select a country, enter the number and start the call.</p>
          </div>

          {/* Steps card */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="divide-y divide-border">

              {/* Step 1: Country */}
              <div className="px-4 py-4">
                <Label className="text-sm font-semibold flex items-center gap-2 mb-3">
                  <span className="w-5 h-5 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-[10px] font-black text-primary flex-shrink-0">1</span>
                  Country
                </Label>
                <Select value={selectedCountry} onValueChange={val => {
                  setSelectedCountry(val)
                  const c = countries.find(c => c.code === val)
                  if (c) setPhoneNumber(c.dialCode)
                }}>
                  {/* h-14 = 56px, comfortable touch target */}
                  <SelectTrigger className="h-14 bg-input text-base rounded-xl">
                    <SelectValue placeholder="Select a country..." />
                  </SelectTrigger>
                  {/* max-h limited so list doesn't push offscreen when keyboard is open */}
                  <SelectContent className="max-h-56 sm:max-h-72">
                    {countries.map(c => (
                      <SelectItem key={c.code} value={c.code} className="py-3.5 cursor-pointer">
                        <span className="flex items-center gap-3">
                          <img
                            src={`https://flagcdn.com/w40/${c.code}.png`}
                            alt={c.name}
                            className="w-5 h-4 object-cover rounded-sm flex-shrink-0"
                          />
                          <span className="font-medium">{c.name}</span>
                          <span className="text-muted-foreground font-mono text-sm">({c.dialCode})</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Step 2: Phone */}
              <div className="px-4 py-4">
                <Label htmlFor="phone" className="text-sm font-semibold flex items-center gap-2 mb-3">
                  <span className="w-5 h-5 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-[10px] font-black text-primary flex-shrink-0">2</span>
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  placeholder={selectedCountry ? `${selectedCountryData?.dialCode}1234567890` : 'Select a country first'}
                  className="h-14 font-mono text-base rounded-xl"
                  disabled={!selectedCountry}
                  autoComplete="tel"
                  enterKeyHint="next"
                />
              </div>

              {/* Step 3: Name */}
              <div className="px-4 py-4">
                <Label htmlFor="name" className="text-sm font-semibold flex items-center gap-2 mb-3">
                  <span className="w-5 h-5 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-[10px] font-black text-primary flex-shrink-0">3</span>
                  Recipient Name
                  <span className="font-normal text-muted-foreground text-xs">(optional)</span>
                </Label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="name"
                    value={victimName}
                    onChange={e => setVictimName(e.target.value)}
                    placeholder="Enter name or leave blank"
                    className="h-14 pl-10 text-base rounded-xl"
                    enterKeyHint="done"
                  />
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="px-4 pb-4 pt-2">
              <button
                onClick={() => setShowModal(true)}
                disabled={!canCall}
                className="w-full h-14 rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed text-primary-foreground font-bold text-base flex items-center justify-center gap-2.5 transition-all tap-target-lg"
                style={{
                  background: canCall
                    ? 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 50%, oklch(0.65 0.18 248) 100%)'
                    : 'oklch(0.25 0.007 240)',
                  boxShadow: canCall ? '0 4px 24px oklch(0.72 0.17 158 / 0.35)' : 'none',
                }}
              >
                <PhoneCall className="h-5 w-5" />
                Start Call
              </button>
            </div>
          </div>

        </main>
      </SidebarLayout>

      {showModal && (
        <CallModal
          phone={fullNumber}
          victimName={victimName}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}
