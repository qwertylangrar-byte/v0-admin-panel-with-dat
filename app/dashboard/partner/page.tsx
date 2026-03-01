'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { refreshSession, logoutUser, type AuthUser } from '@/lib/auth-store'
import { SidebarLayout } from '@/components/app-sidebar'
import {
  UserCircle,
  CreditCard,
  ArrowRight,
  ShieldCheck,
  Clock,
  Zap,
  Lock,
  Code2,
  Copy,
  Check,
  Globe,
  Activity,
  BarChart3,
  Terminal,
  Key,
  FileCode,
  Webhook,
  PhoneCall,
  MessageSquare,
  Server,
  Database,
  DollarSign,
  Eye,
  EyeOff,
  Sparkles,
  ChevronRight,
  Layers,
  BookOpen,
  RefreshCw,
  TrendingUp,
  Settings,
  AlertCircle,
  CheckCircle2,
  Info,
  ExternalLink,
  Hash,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

/* ─── Data ─── */
const API_ENDPOINTS = [
  {
    method: 'POST', path: '/api/v1/call/initiate',
    description: 'Initiate a voice call with CallerID spoofing',
    params: ['to', 'from', 'script_id', 'language'],
    body: `{\n  "to": "+1234567890",\n  "from": "+1987654321",\n  "script_id": "welcome_script",\n  "language": "en-US"\n}`,
    response: `{\n  "id": "call_abc123",\n  "status": "queued",\n  "estimated_wait": "2s"\n}`,
    category: 'Calls',
  },
  {
    method: 'POST', path: '/api/v1/sms/send',
    description: 'Send an SMS message with custom sender name',
    params: ['to', 'sender', 'message', 'unicode'],
    body: `{\n  "to": "+1234567890",\n  "sender": "ROLFBOT",\n  "message": "Your OTP is 123456",\n  "unicode": false\n}`,
    response: `{\n  "id": "sms_xyz789",\n  "status": "sent",\n  "segments": 1\n}`,
    category: 'SMS',
  },
  {
    method: 'GET', path: '/api/v1/call/status/{id}',
    description: 'Get real-time status and duration of a call',
    params: ['call_id'],
    body: null,
    response: `{\n  "id": "call_abc123",\n  "status": "completed",\n  "duration": 45,\n  "recording_url": "https://..."\n}`,
    category: 'Calls',
  },
  {
    method: 'GET', path: '/api/v1/sms/status/{id}',
    description: 'Check delivery status of an SMS message',
    params: ['message_id'],
    body: null,
    response: `{\n  "id": "sms_xyz789",\n  "status": "delivered",\n  "delivered_at": "2026-01-01T12:00:00Z"\n}`,
    category: 'SMS',
  },
  {
    method: 'GET', path: '/api/v1/account/balance',
    description: 'Retrieve current account balance and usage stats',
    params: [],
    body: null,
    response: `{\n  "balance": 487.50,\n  "currency": "USD",\n  "calls_today": 12,\n  "sms_today": 34\n}`,
    category: 'Account',
  },
  {
    method: 'POST', path: '/api/v1/scripts/create',
    description: 'Create a custom TTS voice script for calls',
    params: ['name', 'text', 'voice', 'language'],
    body: `{\n  "name": "bank_alert",\n  "text": "Your account requires verification.",\n  "voice": "alloy",\n  "language": "en-US"\n}`,
    response: `{\n  "id": "scr_001",\n  "name": "bank_alert",\n  "created_at": "2026-01-01T12:00:00Z"\n}`,
    category: 'Scripts',
  },
  {
    method: 'GET', path: '/api/v1/scripts/list',
    description: 'List all saved voice scripts in your account',
    params: [],
    body: null,
    response: `{\n  "scripts": [\n    {"id": "scr_001", "name": "bank_alert"},\n    {"id": "scr_002", "name": "welcome"}\n  ]\n}`,
    category: 'Scripts',
  },
  {
    method: 'POST', path: '/api/v1/webhooks/configure',
    description: 'Set up webhook endpoints for real-time events',
    params: ['url', 'events', 'secret'],
    body: `{\n  "url": "https://yourapp.com/webhook",\n  "events": ["call.completed", "sms.delivered"],\n  "secret": "whsec_..."\n}`,
    response: `{\n  "id": "wh_001",\n  "url": "https://yourapp.com/webhook",\n  "status": "active"\n}`,
    category: 'Webhooks',
  },
]

const API_SERVICES = [
  { icon: PhoneCall, name: 'Voice Calls', desc: 'Outbound calls with TTS and CallerID spoofing', status: 'operational', price: '$0.18/min' },
  { icon: MessageSquare, name: 'SMS Gateway', desc: 'SMS delivery with custom sender names worldwide', status: 'operational', price: '$0.10/msg' },
  { icon: FileCode, name: 'Script Engine', desc: 'Custom TTS scripts in 40+ languages', status: 'operational', price: 'Included' },
  { icon: Webhook, name: 'Webhooks', desc: 'Real-time delivery and status event callbacks', status: 'operational', price: 'Included' },
  { icon: Globe, name: 'Number Lookup', desc: 'HLR and carrier lookup for any phone number', status: 'operational', price: '$0.005/req' },
  { icon: Database, name: 'Call Recording', desc: 'Record and store call audio with encryption', status: 'operational', price: '$0.05/min' },
  { icon: Server, name: 'Batch Operations', desc: 'Bulk call and SMS campaigns via CSV upload', status: 'beta', price: 'Volume discount' },
  { icon: Terminal, name: 'CLI Tool', desc: 'Command-line interface for quick API testing', status: 'operational', price: 'Free' },
]

const QUICK_START_PYTHON = `import requests

API_KEY = "YOUR_API_KEY"
BASE_URL = "https://api.rolfotp.com/v1"

headers = {"Authorization": f"Bearer {API_KEY}"}

# Initiate a spoofed call
response = requests.post(
    f"{BASE_URL}/call/initiate",
    headers=headers,
    json={
        "to": "+1234567890",
        "from": "+1987654321",
        "script_id": "bank_alert",
        "language": "en-US"
    }
)
call = response.json()
print(f"Call ID: {call['id']}, Status: {call['status']}")`

const QUICK_START_NODE = `const fetch = require('node-fetch');

const API_KEY = 'YOUR_API_KEY';
const BASE_URL = 'https://api.rolfotp.com/v1';

const headers = {
  'Authorization': \`Bearer \${API_KEY}\`,
  'Content-Type': 'application/json',
};

// Initiate a spoofed call
const response = await fetch(\`\${BASE_URL}/call/initiate\`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    to: '+1234567890',
    from: '+1987654321',
    script_id: 'bank_alert',
    language: 'en-US',
  }),
});

const call = await response.json();
console.log('Call ID:', call.id, '| Status:', call.status);`

const QUICK_START_CURL = `# Set your API key
export API_KEY="YOUR_API_KEY"

# Initiate a spoofed call
curl -X POST https://api.rolfotp.com/v1/call/initiate \\
  -H "Authorization: Bearer $API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "to": "+1234567890",
    "from": "+1987654321",
    "script_id": "bank_alert",
    "language": "en-US"
  }'`

const WEBHOOK_EVENTS = [
  { event: 'call.initiated', desc: 'Fired when a call is queued and accepted by carrier', payload: '{ "id", "to", "from", "status": "queued" }' },
  { event: 'call.ringing', desc: 'Fired when the remote party\'s phone starts ringing', payload: '{ "id", "duration": 0, "status": "ringing" }' },
  { event: 'call.completed', desc: 'Fired when the call ends normally', payload: '{ "id", "duration", "status": "completed" }' },
  { event: 'call.failed', desc: 'Fired when the call could not be connected', payload: '{ "id", "reason", "status": "failed" }' },
  { event: 'sms.sent', desc: 'Fired immediately when SMS is dispatched to carrier', payload: '{ "id", "to", "sender", "status": "sent" }' },
  { event: 'sms.delivered', desc: 'Fired when carrier confirms delivery receipt', payload: '{ "id", "delivered_at", "status": "delivered" }' },
  { event: 'sms.failed', desc: 'Fired when delivery permanently fails', payload: '{ "id", "reason", "status": "failed" }' },
]

const ERROR_CODES = [
  { code: '400', name: 'Bad Request', desc: 'Missing or invalid request parameters' },
  { code: '401', name: 'Unauthorized', desc: 'Invalid or expired API key' },
  { code: '402', name: 'Payment Required', desc: 'Insufficient balance to complete request' },
  { code: '403', name: 'Forbidden', desc: 'Action not permitted for your account tier' },
  { code: '404', name: 'Not Found', desc: 'Resource with given ID does not exist' },
  { code: '429', name: 'Rate Limited', desc: 'Too many requests — slow down (1000/min default)' },
  { code: '500', name: 'Server Error', desc: 'Internal error — contact support with request ID' },
]

/* ─── Animated Particle Background ─── */
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight }
    resize()
    window.addEventListener('resize', resize)
    const particles: { x: number; y: number; vx: number; vy: number; size: number; alpha: number; pulse: number }[] = []
    for (let i = 0; i < 40; i++) {
      particles.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.2, size: Math.random() * 1.4 + 0.4, alpha: Math.random() * 0.3 + 0.08, pulse: Math.random() * Math.PI * 2 })
    }
    let raf: number
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.pulse += 0.01; p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0
        const a = p.alpha * (0.7 + 0.3 * Math.sin(p.pulse))
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `oklch(0.72 0.17 158 / ${a})`; ctx.fill()
      })
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 90) { ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y); ctx.lineTo(particles[j].x, particles[j].y); ctx.strokeStyle = `oklch(0.72 0.17 158 / ${0.06 * (1 - dist / 90)})`; ctx.lineWidth = 0.5; ctx.stroke() }
        }
      }
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
}

function GlowOrb({ className }: { className?: string }) {
  return <div className={cn('absolute rounded-full pointer-events-none', className)} />
}

function useReveal(delay = 0) {
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setTimeout(() => setVisible(true), delay); obs.disconnect() }
    }, { threshold: 0.05 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [delay])
  return { ref, visible }
}

function FeatureCard({ icon: Icon, title, desc, delay }: { icon: React.ElementType; title: string; desc: string; delay: number }) {
  const { ref, visible } = useReveal(delay)
  return (
    <div ref={ref} className={cn('group relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-5 overflow-hidden transition-all duration-500 hover:border-primary/40 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10', visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8')} style={{ transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms, border-color 0.3s, box-shadow 0.3s` }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4 group-hover:bg-primary/20 group-hover:border-primary/40 transition-all duration-300">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <h3 className="text-sm font-bold text-foreground mb-1.5 group-hover:text-primary transition-colors duration-300">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  )
}

function EndpointRow({ method, path, delay }: { method: string; path: string; delay: number }) {
  const { ref, visible } = useReveal(delay)
  return (
    <div ref={ref} className={cn('flex items-center gap-4 px-5 py-3.5 border-t border-border/30 first:border-t-0 transition-all duration-500', visible ? 'opacity-50 translate-x-0' : 'opacity-0 translate-x-4')}>
      <Badge className={cn('text-[10px] font-black uppercase tracking-wider w-14 justify-center flex-shrink-0 rounded-md', method === 'GET' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' : 'bg-blue-500/15 text-blue-400 border border-blue-500/25')}>{method}</Badge>
      <code className="text-xs font-mono text-foreground/60 flex-1 truncate">{path}</code>
      <Lock className="h-3 w-3 text-muted-foreground/40 flex-shrink-0" />
    </div>
  )
}

function PricePill({ amount, unit, label, delay }: { amount: string; unit: string; label: string; delay: number }) {
  const { ref, visible } = useReveal(delay)
  return (
    <div ref={ref} className={cn('relative rounded-2xl border border-border/50 bg-background/40 p-5 text-center overflow-hidden transition-all duration-500 hover:border-primary/40 hover:bg-primary/5 group', visible ? 'opacity-100 scale-100' : 'opacity-0 scale-90')}>
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <p className="text-3xl font-black text-primary mb-0.5 tabular-nums">{amount}</p>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1.5">{unit}</p>
      <p className="text-xs font-bold text-foreground">{label}</p>
    </div>
  )
}

/* ─── Tab types ─── */
type Tab = 'overview' | 'apikeys' | 'endpoints' | 'docs' | 'services'

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'overview',   label: 'Overview',     icon: BarChart3   },
  { id: 'apikeys',    label: 'API Keys',     icon: Key         },
  { id: 'endpoints',  label: 'Endpoints',    icon: Terminal    },
  { id: 'docs',       label: 'Docs',         icon: BookOpen    },
  { id: 'services',   label: 'Services',     icon: Layers      },
]

/* ─── Overview Tab ─── */
function OverviewTab({ user, balance, apiKey, heroVisible }: { user: AuthUser | null; balance: number; apiKey: string; heroVisible: boolean }) {
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : 'N/A'
  const expiresAt = user?.subscriptionExpiresAt
    ? new Date(user.subscriptionExpiresAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : 'N/A'
  const daysLeft = user?.subscriptionExpiresAt
    ? Math.max(0, Math.ceil((new Date(user.subscriptionExpiresAt).getTime() - Date.now()) / 86400000))
    : 0

  const stats = [
    { label: 'Balance', value: `$${balance.toFixed(2)}`, sub: 'Available credit', icon: DollarSign, accent: true },
    { label: 'API Calls Today', value: '0', sub: 'Resets at midnight UTC', icon: Activity, accent: false },
    { label: 'Calls Made', value: '0', sub: 'Total voice calls', icon: PhoneCall, accent: false },
    { label: 'SMS Sent', value: '0', sub: 'Total messages', icon: MessageSquare, accent: false },
    { label: 'Uptime', value: '99.9%', sub: 'Last 30 days', icon: Server, accent: false },
    { label: 'Subscription', value: `${daysLeft}d left`, sub: `Expires ${expiresAt}`, icon: Clock, accent: false },
  ]

  return (
    <div className="space-y-4">
      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {stats.map((s, i) => (
          <div key={s.label} className={cn(
            'group relative rounded-2xl border bg-card/60 backdrop-blur-sm p-5 overflow-hidden transition-all duration-500 hover:border-primary/40 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/10',
            s.accent ? 'border-primary/30 bg-primary/5' : 'border-border/50',
            heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          )} style={{ transitionDelay: `${i * 60}ms` }}>
            {s.accent && <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">Live</span>
            </div>
            <p className={cn('text-2xl font-black tabular-nums leading-none', s.accent ? 'text-primary' : '')} style={s.accent ? {} : { background: 'linear-gradient(135deg, oklch(0.95 0.005 240) 60%, oklch(0.72 0.17 158) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {s.value}
            </p>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">{s.label}</p>
            <p className="text-[11px] text-muted-foreground/70 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Account info + Quick start side by side */}
      <div className="grid lg:grid-cols-2 gap-3">
        {/* Account overview */}
        <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-6 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.72 0.17 158 / 0.6), transparent)' }} />
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
            <UserCircle className="h-3 w-3 text-primary" />Account Details
          </p>
          <div className="space-y-3">
            {[
              { label: 'Username', value: user?.username || 'N/A' },
              { label: 'Partner ID', value: user?.id ? `P-${String(user.id).padStart(8, '0')}` : 'N/A' },
              { label: 'Member Since', value: memberSince },
              { label: 'Plan', value: user?.subscriptionPlan || 'Partnership' },
              { label: 'Expires', value: expiresAt },
            ].map(row => (
              <div key={row.label} className="flex items-center justify-between py-2.5 border-b border-border/30 last:border-b-0">
                <span className="text-xs text-muted-foreground">{row.label}</span>
                <span className="text-xs font-bold text-foreground font-mono">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Service status */}
        <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-6 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.65 0.18 248 / 0.6), transparent)' }} />
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
            <Activity className="h-3 w-3 text-primary" />Service Status
          </p>
          <div className="space-y-2">
            {API_SERVICES.slice(0, 6).map(svc => (
              <div key={svc.name} className="flex items-center justify-between py-2 border-b border-border/30 last:border-b-0">
                <div className="flex items-center gap-2.5">
                  <svc.icon className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-semibold text-foreground">{svc.name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={cn('w-1.5 h-1.5 rounded-full', svc.status === 'operational' ? 'bg-green-400' : 'bg-amber-400')} />
                  <span className={cn('text-[10px] font-bold uppercase tracking-wider', svc.status === 'operational' ? 'text-green-400' : 'text-amber-400')}>
                    {svc.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-border/30 flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-green-400" />
            <span className="text-xs text-muted-foreground">All systems operational</span>
            <span className="ml-auto text-[10px] text-muted-foreground/60">Updated just now</span>
          </div>
        </div>
      </div>

      {/* Pricing overview */}
      <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-6 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.78 0.18 78 / 0.5), oklch(0.72 0.17 158 / 0.4), transparent)' }} />
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-5 flex items-center gap-2">
          <DollarSign className="h-3 w-3 text-primary" />API Pricing
        </p>
        <div className="grid sm:grid-cols-4 gap-3">
          <PricePill amount="$0.18" unit="per minute" label="Voice Call" delay={100} />
          <PricePill amount="$0.30" unit="per minute" label="Spoofed Call" delay={180} />
          <PricePill amount="$0.10" unit="per message" label="SMS" delay={260} />
          <PricePill amount="$0.005" unit="per lookup" label="HLR Lookup" delay={340} />
        </div>
      </div>

      {/* API config */}
      <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-6 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.72 0.17 158 / 0.4), oklch(0.65 0.18 248 / 0.4), oklch(0.78 0.18 78 / 0.4), transparent)' }} />
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
          <Settings className="h-3 w-3 text-primary" />API Configuration
        </p>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: 'Base URL', value: 'https://api.rolfotp.com/v1', mono: true },
            { label: 'Rate Limit', value: '1,000 requests / minute', mono: false },
            { label: 'Protocol', value: 'HTTPS only (TLS 1.3)', mono: false },
            { label: 'Auth Method', value: 'Bearer Token', mono: false },
            { label: 'Response Format', value: 'JSON', mono: false },
            { label: 'Timeout', value: '30 seconds', mono: false },
          ].map(item => (
            <div key={item.label} className="p-4 rounded-xl bg-background/40 border border-border/40">
              <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold mb-2">{item.label}</p>
              {item.mono
                ? <code className="text-xs font-mono text-primary break-all">{item.value}</code>
                : <p className="text-sm font-bold text-foreground">{item.value}</p>
              }
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── API Keys Tab ─── */
function ApiKeysTab({ user }: { user: AuthUser | null }) {
  const [showKey, setShowKey] = useState(false)
  const [copied, setCopied] = useState(false)
  const apiKey = user?.partnerApiKey || 'rolf_pk_live_a7f3c9e1b2d4f6g8h0j1k3l5'

  function copy() {
    navigator.clipboard.writeText(apiKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-4">
      {/* Main API key card */}
      <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-6 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.72 0.17 158 / 0.8), oklch(0.65 0.18 248 / 0.5), transparent)' }} />
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2 mb-1">
              <Key className="h-4 w-4 text-primary" />Live API Key
            </h2>
            <p className="text-xs text-muted-foreground">Use this key in all API requests via the Authorization header.</p>
          </div>
          <span className="flex-shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">Active</span>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 flex items-center gap-2 px-4 py-3 rounded-xl bg-background/60 border border-border/60 font-mono text-sm">
            <code className="flex-1 truncate text-muted-foreground text-xs sm:text-sm">
              {showKey ? apiKey : 'rolf_pk_live_' + '•'.repeat(20)}
            </code>
            <button onClick={() => setShowKey(!showKey)} className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0" aria-label={showKey ? 'Hide API key' : 'Show API key'}>
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <Button variant="outline" size="sm" onClick={copy} className={cn('gap-1.5 flex-shrink-0 border-primary/30 hover:border-primary/60 hover:bg-primary/8 transition-all duration-300', copied && 'border-green-500/40 text-green-400')}>
            {copied ? <><Check className="h-3.5 w-3.5" />Copied</> : <><Copy className="h-3.5 w-3.5" />Copy</>}
          </Button>
        </div>

        {/* How to use */}
        <div className="rounded-xl bg-background/40 border border-border/40 p-4">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Usage in request headers</p>
          <pre className="text-xs font-mono text-muted-foreground overflow-x-auto leading-relaxed" style={{ background: 'oklch(0.08 0.004 240 / 0.5)', padding: '12px', borderRadius: '8px' }}>
{`Authorization: Bearer ${showKey ? apiKey : 'YOUR_API_KEY'}

# Example with curl
curl -H "Authorization: Bearer ${showKey ? apiKey : 'YOUR_API_KEY'}" \\
     https://api.rolfotp.com/v1/account/balance`}
          </pre>
        </div>
      </div>

      {/* Security guidelines */}
      <div className="relative rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.78 0.18 78 / 0.7), transparent)' }} />
        <div className="flex items-start gap-3 mb-4">
          <AlertCircle className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-foreground mb-0.5">Security Guidelines</h3>
            <p className="text-xs text-muted-foreground">Follow these best practices to keep your API key secure.</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { title: 'Never expose in client-side code', desc: 'Keep your API key server-side only. Never embed in frontend JavaScript or mobile apps.' },
            { title: 'Use environment variables', desc: 'Store the key in env vars like API_KEY=... and read it at runtime, never hardcode.' },
            { title: 'Rotate if compromised', desc: 'Contact support immediately if you suspect your key was exposed. We can issue a new one.' },
            { title: 'Monitor usage closely', desc: 'Review your usage stats regularly. Unusual spikes may indicate unauthorized use.' },
          ].map(tip => (
            <div key={tip.title} className="flex items-start gap-2.5 p-3 rounded-xl bg-background/30 border border-border/30">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-foreground mb-0.5">{tip.title}</p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{tip.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Key info table */}
      <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-6 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.65 0.18 248 / 0.6), transparent)' }} />
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
          <Info className="h-3 w-3 text-primary" />Key Details
        </p>
        <div className="space-y-0">
          {[
            { field: 'Type', value: 'Live / Production' },
            { field: 'Prefix', value: 'rolf_pk_live_' },
            { field: 'Permissions', value: 'Full access (calls, sms, scripts, webhooks)' },
            { field: 'Rate Limit', value: '1,000 requests / minute' },
            { field: 'Created', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-GB') : 'N/A' },
            { field: 'Expires', value: 'Never (tied to active partnership)' },
          ].map(row => (
            <div key={row.field} className="flex items-center justify-between py-3 border-b border-border/30 last:border-b-0">
              <span className="text-xs text-muted-foreground">{row.field}</span>
              <span className="text-xs font-mono font-bold text-foreground">{row.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── Endpoints Tab ─── */
function EndpointsTab() {
  const [expanded, setExpanded] = useState<number | null>(null)
  const [filter, setFilter] = useState<string>('All')
  const categories = ['All', 'Calls', 'SMS', 'Scripts', 'Webhooks', 'Account']

  const filtered = filter === 'All' ? API_ENDPOINTS : API_ENDPOINTS.filter(e => e.category === filter)

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200',
              filter === cat
                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                : 'bg-card/60 border border-border/50 text-muted-foreground hover:border-primary/40 hover:text-foreground'
            )}
          >
            {cat}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted-foreground self-center">{filtered.length} endpoint{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Endpoints list */}
      <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.65 0.18 248 / 0.6), oklch(0.72 0.17 158 / 0.4), transparent)' }} />

        {filtered.map((ep, i) => (
          <div key={i} className={cn('border-b border-border/30 last:border-b-0 transition-colors duration-200', expanded === i ? 'bg-primary/5' : 'hover:bg-muted/30')}>
            {/* Endpoint header row */}
            <button className="w-full flex items-center gap-4 px-6 py-4 text-left" onClick={() => setExpanded(expanded === i ? null : i)}>
              <span className={cn('text-[10px] font-black uppercase tracking-wider w-14 text-center flex-shrink-0 py-1 rounded-md border', ep.method === 'GET' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' : 'bg-blue-500/15 text-blue-400 border-blue-500/25')}>
                {ep.method}
              </span>
              <div className="flex-1 min-w-0 text-left">
                <code className="text-sm font-mono text-foreground block truncate">{ep.path}</code>
                <p className="text-xs text-muted-foreground mt-0.5">{ep.description}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="hidden sm:inline text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted/60 text-muted-foreground border border-border/40">{ep.category}</span>
                {expanded === i ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
              </div>
            </button>

            {/* Expanded detail */}
            {expanded === i && (
              <div className="px-6 pb-5 space-y-3 border-t border-border/30">
                {/* Params */}
                {ep.params.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2 mt-3">Parameters</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ep.params.map(p => (
                        <span key={p} className="px-2.5 py-1 rounded-lg bg-muted/60 text-xs font-mono text-muted-foreground border border-border/40">{p}</span>
                      ))}
                    </div>
                  </div>
                )}
                {/* Body */}
                {ep.body && (
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Request Body</p>
                    <pre className="text-xs font-mono text-muted-foreground overflow-x-auto p-3 rounded-xl border border-border/40" style={{ background: 'oklch(0.08 0.004 240 / 0.6)' }}>
                      <code>{ep.body}</code>
                    </pre>
                  </div>
                )}
                {/* Response */}
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Response</p>
                  <pre className="text-xs font-mono text-green-400/80 overflow-x-auto p-3 rounded-xl border border-green-500/20" style={{ background: 'oklch(0.08 0.004 240 / 0.6)' }}>
                    <code>{ep.response}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Base URL reminder */}
      <div className="rounded-2xl border border-border/50 bg-card/40 p-4 flex items-center gap-3">
        <Hash className="h-4 w-4 text-primary flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground">Base URL</p>
          <code className="text-sm font-mono font-bold text-primary">https://api.rolfotp.com/v1</code>
        </div>
        <button onClick={() => navigator.clipboard.writeText('https://api.rolfotp.com/v1')} className="flex-shrink-0 p-2 rounded-lg hover:bg-primary/10 transition-colors">
          <Copy className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </div>
    </div>
  )
}

/* ─── Documentation Tab ─── */
function DocsTab({ apiKey }: { apiKey: string }) {
  const [lang, setLang] = useState<'python' | 'node' | 'curl'>('python')
  const [expandedWebhook, setExpandedWebhook] = useState<number | null>(null)

  const codeMap = { python: QUICK_START_PYTHON, node: QUICK_START_NODE, curl: QUICK_START_CURL }
  const [copied, setCopied] = useState(false)
  function copyCode() {
    navigator.clipboard.writeText(codeMap[lang].replace('YOUR_API_KEY', apiKey))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-4">
      {/* Quick Start */}
      <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.68 0.16 192 / 0.7), oklch(0.72 0.17 158 / 0.4), transparent)' }} />
        <div className="px-6 py-4 border-b border-border/40 flex items-center justify-between gap-4">
          <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />Quick Start
          </h2>
          <div className="flex items-center gap-1">
            {(['python', 'node', 'curl'] as const).map(l => (
              <button key={l} onClick={() => setLang(l)} className={cn('px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200', lang === l ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
                {l === 'node' ? 'Node.js' : l.charAt(0).toUpperCase() + l.slice(1)}
              </button>
            ))}
            <button onClick={copyCode} className={cn('ml-2 flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all duration-200', copied ? 'border-green-500/40 text-green-400 bg-green-500/10' : 'border-border/50 text-muted-foreground hover:border-primary/40 hover:text-foreground')}>
              {copied ? <><Check className="h-3 w-3" />Copied</> : <><Copy className="h-3 w-3" />Copy</>}
            </button>
          </div>
        </div>
        <pre className="p-6 overflow-x-auto text-xs leading-relaxed font-mono text-muted-foreground" style={{ background: 'oklch(0.08 0.004 240 / 0.5)' }}>
          <code>{codeMap[lang]}</code>
        </pre>
      </div>

      {/* Authentication section */}
      <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-6 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.72 0.17 158 / 0.5), transparent)' }} />
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-4">
          <ShieldCheck className="h-4 w-4 text-primary" />Authentication
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          All API requests must be authenticated using your API key as a Bearer token in the HTTP <code className="text-primary font-mono text-xs px-1 py-0.5 rounded bg-primary/10">Authorization</code> header.
        </p>
        <div className="rounded-xl border border-border/40 overflow-hidden">
          <div className="px-4 py-2 border-b border-border/40 bg-muted/30">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Request Header</p>
          </div>
          <pre className="p-4 text-xs font-mono text-muted-foreground" style={{ background: 'oklch(0.08 0.004 240 / 0.5)' }}>
{`Authorization: Bearer rolf_pk_live_YOUR_KEY_HERE`}
          </pre>
        </div>
        <div className="mt-4 p-3 rounded-xl bg-blue-500/8 border border-blue-500/20 flex items-start gap-2.5">
          <Info className="h-3.5 w-3.5 text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">API keys are environment-specific. Use your live key <code className="font-mono text-primary text-[11px]">rolf_pk_live_...</code> for production only.</p>
        </div>
      </div>

      {/* Webhooks section */}
      <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.78 0.18 78 / 0.5), oklch(0.72 0.17 158 / 0.4), transparent)' }} />
        <div className="px-6 py-4 border-b border-border/40">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Webhook className="h-4 w-4 text-primary" />Webhook Events
          </h3>
          <p className="text-xs text-muted-foreground mt-1">Subscribe to real-time delivery events via POST callbacks to your endpoint.</p>
        </div>
        <div>
          {WEBHOOK_EVENTS.map((ev, i) => (
            <div key={i} className={cn('border-b border-border/30 last:border-b-0 transition-colors duration-200', expandedWebhook === i ? 'bg-primary/5' : 'hover:bg-muted/20')}>
              <button className="w-full flex items-center justify-between gap-4 px-6 py-3.5 text-left" onClick={() => setExpandedWebhook(expandedWebhook === i ? null : i)}>
                <div className="flex items-center gap-3 min-w-0">
                  <code className="text-xs font-mono font-bold text-primary flex-shrink-0">{ev.event}</code>
                  <span className="text-xs text-muted-foreground truncate">{ev.desc}</span>
                </div>
                {expandedWebhook === i ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />}
              </button>
              {expandedWebhook === i && (
                <div className="px-6 pb-4 border-t border-border/30">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2 mt-3">Payload</p>
                  <pre className="text-xs font-mono text-muted-foreground p-3 rounded-xl border border-border/40" style={{ background: 'oklch(0.08 0.004 240 / 0.6)' }}>
                    <code>{ev.payload}</code>
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Error codes */}
      <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.65 0.18 248 / 0.6), transparent)' }} />
        <div className="px-6 py-4 border-b border-border/40">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-primary" />Error Codes
          </h3>
        </div>
        {ERROR_CODES.map((err, i) => (
          <div key={i} className="flex items-center gap-4 px-6 py-3.5 border-b border-border/30 last:border-b-0 hover:bg-muted/20 transition-colors duration-150">
            <span className={cn('text-xs font-black w-12 flex-shrink-0 text-center py-1 rounded-lg border font-mono',
              err.code.startsWith('4') ? 'bg-amber-500/10 text-amber-400 border-amber-500/25' : 'bg-red-500/10 text-red-400 border-red-500/25'
            )}>{err.code}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-foreground">{err.name}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{err.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Rate limits */}
      <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-6 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.72 0.17 158 / 0.5), transparent)' }} />
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-primary" />Rate Limits
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { label: 'Default Rate Limit', value: '1,000 req/min', desc: 'Applies to all endpoints unless otherwise specified' },
            { label: 'Burst Allowance', value: '50 req/sec', desc: 'Short bursts above the per-minute rate are tolerated' },
            { label: 'Headers Returned', value: 'X-RateLimit-*', desc: 'Check X-RateLimit-Remaining in every response' },
            { label: 'Retry After', value: '429 + Retry-After', desc: 'On rate limit, wait the specified number of seconds' },
          ].map(r => (
            <div key={r.label} className="p-4 rounded-xl bg-background/40 border border-border/40">
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{r.label}</p>
              <p className="text-sm font-bold text-primary font-mono mb-1">{r.value}</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── Services Tab ─── */
function ServicesTab() {
  return (
    <div className="space-y-4">
      {/* Services grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-3">
        {API_SERVICES.map((svc, i) => (
          <div key={svc.name} className="group relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-5 overflow-hidden transition-all duration-300 hover:border-primary/40 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/10">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 group-hover:border-primary/40 transition-all duration-300">
                  <svc.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors duration-300">{svc.name}</h3>
                  <span className={cn('text-[9px] font-bold uppercase tracking-wider', svc.status === 'operational' ? 'text-green-400' : 'text-amber-400')}>
                    {svc.status}
                  </span>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-[9px] text-muted-foreground uppercase tracking-wider">Pricing</p>
                <p className="text-xs font-bold text-primary font-mono">{svc.price}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{svc.desc}</p>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className={cn('w-1.5 h-1.5 rounded-full', svc.status === 'operational' ? 'bg-green-400' : 'bg-amber-400')} />
                <span className="text-[10px] text-muted-foreground capitalize">{svc.status === 'operational' ? 'Fully operational' : 'In beta'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Coverage + limits */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-6 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.72 0.17 158 / 0.5), transparent)' }} />
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
            <Globe className="h-3 w-3 text-primary" />Global Coverage
          </p>
          <div className="space-y-3">
            {[
              { label: 'Countries covered', value: '190+' },
              { label: 'Voice networks', value: '600+ carriers' },
              { label: 'Languages (TTS)', value: '40+' },
              { label: 'Currency support', value: 'USD only' },
            ].map(row => (
              <div key={row.label} className="flex items-center justify-between py-2 border-b border-border/30 last:border-b-0">
                <span className="text-xs text-muted-foreground">{row.label}</span>
                <span className="text-sm font-black text-primary">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-6 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.65 0.18 248 / 0.5), transparent)' }} />
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
            <Zap className="h-3 w-3 text-primary" />Performance SLA
          </p>
          <div className="space-y-3">
            {[
              { label: 'API uptime', value: '99.9%' },
              { label: 'Call setup time', value: '<5 seconds' },
              { label: 'SMS delivery', value: '<30 seconds' },
              { label: 'Webhook latency', value: '<2 seconds' },
            ].map(row => (
              <div key={row.label} className="flex items-center justify-between py-2 border-b border-border/30 last:border-b-0">
                <span className="text-xs text-muted-foreground">{row.label}</span>
                <span className="text-sm font-black text-primary">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════ */
export default function PartnerDashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [hasPartnership, setHasPartnership] = useState(false)
  const [heroVisible, setHeroVisible] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('overview')

  useEffect(() => {
    refreshSession().then(session => {
      if (!session) { router.push('/'); return }
      setUser(session)
      setHasPartnership(session.hasPartnership ?? false)
    })
    const t = setTimeout(() => setHeroVisible(true), 80)
    return () => clearTimeout(t)
  }, [router])

  function handlePartnershipPayment() { router.push('/checkout/partnership') }

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : 'N/A'

  /* ═══ NO PARTNERSHIP — locked view (unchanged) ═══ */
  if (!hasPartnership) {
    const features = [
      { icon: Code2, title: 'REST API', desc: 'Full REST API with SDKs in Python, Node.js, PHP, and Go' },
      { icon: Globe, title: 'Global Coverage', desc: 'Voice and SMS delivery to 190+ countries instantly' },
      { icon: Zap, title: '99.9% Uptime', desc: 'Enterprise-grade infrastructure with sub-5s delivery' },
      { icon: ShieldCheck, title: 'TLS 1.3', desc: 'All traffic encrypted — minimal logs, full privacy' },
    ]

    return (
      <div className="min-h-screen bg-background font-sans">
        <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:48px_48px]" />
        <GlowOrb className="fixed top-[-200px] right-[-100px] w-[600px] h-[600px] bg-primary/5 blur-[120px]" />
        <GlowOrb className="fixed bottom-[-200px] left-[-100px] w-[500px] h-[500px] bg-primary/4 blur-[100px]" />

        <SidebarLayout user={user}>
          <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 pt-20 lg:pt-12 space-y-5">
            {/* Hero */}
            <div className={cn('relative rounded-2xl border border-border/60 bg-card/40 backdrop-blur-md overflow-hidden transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6')}>
              <div className="absolute inset-0 opacity-60"><ParticleField /></div>
              <div className="absolute top-0 left-0 right-0 h-px"><div className="h-full bg-gradient-to-r from-transparent via-primary/60 to-transparent" /></div>
              <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 60% 70% at 75% 30%, oklch(0.68 0.07 152 / 0.07) 0%, transparent 60%)' }} />

              <div className="relative p-7 sm:p-10">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
                  <div className="flex-1 max-w-xl">
                    <div className={cn('inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/8 mb-5 transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')} style={{ transitionDelay: '150ms' }}>
                      <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" /><span className="relative inline-flex rounded-full h-2 w-2 bg-primary" /></span>
                      <span className="text-[11px] font-bold text-primary uppercase tracking-widest">Partnership API</span>
                    </div>
                    <h1 className={cn('text-3xl sm:text-5xl font-extrabold tracking-tight mb-4 text-balance transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6')} style={{ transitionDelay: '220ms' }}>
                      Build with{' '}
                      <span className="relative inline-block text-primary">ROLF OTP<span className="absolute -bottom-1 left-0 right-0 h-px bg-gradient-to-r from-primary/80 to-transparent" /></span>
                      {' '}API
                    </h1>
                    <p className={cn('text-sm sm:text-base text-muted-foreground leading-relaxed mb-7 text-pretty max-w-md transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6')} style={{ transitionDelay: '300ms' }}>
                      Unlock full REST API access to voice calls, SMS, CallerID spoofing, webhooks, and more. The <strong className="text-foreground">$210 balance</strong> is credited to your account in full.
                    </p>
                    <div className={cn('flex flex-wrap items-center gap-3 transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6')} style={{ transitionDelay: '380ms' }}>
                      <Button size="lg" onClick={handlePartnershipPayment} className="relative overflow-hidden bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm px-8 h-12 gap-2.5 shadow-xl shadow-primary/25 group">
                        <span className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12" />
                        <CreditCard className="h-4 w-4 relative" />
                        <span className="relative">Pay & Get Access</span>
                        <ArrowRight className="h-4 w-4 relative group-hover:translate-x-0.5 transition-transform" />
                      </Button>
                      <Link href="/partnership">
                        <Button size="lg" variant="outline" className="font-bold text-sm px-6 h-12 gap-2 border-border/60 hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-all duration-300">
                          Learn More<ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>

                  <div className={cn('lg:w-72 rounded-xl border border-border/60 bg-background/50 backdrop-blur-sm p-5 flex-shrink-0 transition-all duration-700', heroVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8')} style={{ transitionDelay: '400ms' }}>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2"><UserCircle className="h-3 w-3" />Your Account</p>
                    <div className="flex flex-col gap-3.5">
                      {[
                        { icon: UserCircle, label: 'Username', value: user?.username || 'N/A', valueClass: '' },
                        { icon: Key, label: 'API Access', value: 'Not activated', valueClass: 'text-primary' },
                        { icon: Clock, label: 'Member Since', value: memberSince, valueClass: '' },
                      ].map((row, i) => (
                        <div key={row.label} className={cn('flex items-center gap-3 transition-all duration-500', heroVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4')} style={{ transitionDelay: `${480 + i * 80}ms` }}>
                          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                            <row.icon className="h-4 w-4 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] text-muted-foreground leading-none mb-0.5">{row.label}</p>
                            <p className={cn('text-sm font-bold truncate', row.valueClass || 'text-foreground')}>{row.value}</p>
                          </div>
                        </div>
                      ))}
                      <div className="h-px bg-border/40 my-1" />
                      <div className={cn('flex items-center justify-between transition-all duration-500', heroVisible ? 'opacity-100' : 'opacity-0')} style={{ transitionDelay: '730ms' }}>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Partnership</span>
                        <Badge className="text-[10px] font-bold bg-red-500/12 text-red-400 border border-red-500/30 hover:bg-red-500/20">Inactive</Badge>
                      </div>
                      <button onClick={handlePartnershipPayment} className={cn('mt-1 w-full py-2.5 rounded-lg bg-primary/10 border border-primary/25 text-primary text-xs font-bold hover:bg-primary/20 hover:border-primary/50 transition-all duration-300 flex items-center justify-center gap-2 group', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')} style={{ transitionDelay: '780ms' }}>
                        <Sparkles className="h-3 w-3" />Activate Partnership<ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature cards */}
            <div>
              <div className={cn('flex items-center gap-2 mb-4 transition-all duration-600', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')} style={{ transitionDelay: '500ms' }}>
                <Layers className="h-3.5 w-3.5 text-primary" />
                <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">API Capabilities</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {features.map((f, i) => (<FeatureCard key={f.title} {...f} delay={600 + i * 80} />))}
              </div>
            </div>

            {/* Locked endpoints */}
            <div className={cn('transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6')} style={{ transitionDelay: '700ms' }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2"><Terminal className="h-3.5 w-3.5 text-primary" /><h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">API Endpoints</h2></div>
                <span className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border/50 bg-card/40"><Lock className="h-2.5 w-2.5" />Partnership required</span>
              </div>
              <div className="relative rounded-2xl border border-border/50 bg-card/40 backdrop-blur-sm overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.65 0.18 248 / 0.6), oklch(0.72 0.17 158 / 0.4), transparent)' }} />
                <div className="absolute inset-0 pointer-events-none z-10"><div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background/95 via-background/60 to-transparent" /></div>
                {API_ENDPOINTS.slice(0, 6).map((ep, i) => (<EndpointRow key={i} method={ep.method} path={ep.path} delay={750 + i * 60} />))}
                <div className="relative z-20 border-t border-border/30 px-5 py-4 flex items-center justify-between bg-card/60 backdrop-blur-sm">
                  <p className="text-xs text-muted-foreground"><span className="font-semibold text-foreground">{API_ENDPOINTS.length - 6}</span> more endpoints locked</p>
                  <button onClick={handlePartnershipPayment} className="text-xs font-bold text-primary hover:underline flex items-center gap-1 group">Unlock all<ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" /></button>
                </div>
              </div>
            </div>

            {/* Pricing + CTA */}
            <div className={cn('grid lg:grid-cols-3 gap-3 transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6')} style={{ transitionDelay: '950ms' }}>
              <div className="lg:col-span-2 rounded-2xl border border-border/50 bg-card/40 backdrop-blur-sm p-6 overflow-hidden relative">
                <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.72 0.17 158 / 0.6), oklch(0.65 0.18 248 / 0.4), transparent)' }} />
                <div className="flex items-center gap-2 mb-5"><DollarSign className="h-3.5 w-3.5 text-primary" /><h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">API Pricing</h2></div>
                <div className="grid sm:grid-cols-3 gap-3">
                  <PricePill amount="$0.18" unit="per minute" label="Voice Call" delay={1000} />
                  <PricePill amount="$0.30" unit="per minute" label="Spoofed Call" delay={1080} />
                  <PricePill amount="$0.10" unit="per message" label="SMS" delay={1160} />
                </div>
              </div>
              <div className="relative rounded-2xl border border-primary/30 bg-primary/5 backdrop-blur-sm p-6 flex flex-col items-center justify-center text-center overflow-hidden">
                <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.68 0.07 152 / 0.12) 0%, transparent 70%)' }} />
                <div className="relative w-12 h-12 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center mb-4">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <h3 className="relative text-lg font-extrabold text-foreground mb-1">$210 Balance</h3>
                <p className="relative text-xs text-muted-foreground leading-relaxed mb-5 text-pretty">Credited to your API account on activation</p>
                <Button onClick={handlePartnershipPayment} className="relative w-full overflow-hidden bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm h-11 gap-2 shadow-lg shadow-primary/30 group">
                  <span className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12" />
                  <CreditCard className="h-4 w-4 relative" /><span className="relative">Get Access</span><ArrowRight className="h-4 w-4 relative group-hover:translate-x-0.5 transition-transform" />
                </Button>
                <p className="relative text-[10px] text-muted-foreground mt-3">Instant activation after payment</p>
              </div>
            </div>
          </main>
        </SidebarLayout>
      </div>
    )
  }

  /* ═══ ACTIVE PARTNERSHIP — tabbed dashboard ═══ */
  const apiKey = user?.partnerApiKey || 'rolf_pk_live_a7f3c9e1b2d4f6g8h0j1k3l5'
  const balance = user?.partnershipBalance ?? 210

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Grid background */}
      <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:48px_48px]" />
      <GlowOrb className="fixed top-[-150px] right-[-80px] w-[550px] h-[550px] bg-primary/6 blur-[130px]" />
      <GlowOrb className="fixed bottom-[-180px] left-[-60px] w-[480px] h-[480px] bg-primary/4 blur-[110px]" />

      <SidebarLayout user={user}>
        <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 pt-20 lg:pt-10 pb-32 lg:pb-16 space-y-4">

          {/* ── HEADER CARD ── */}
          <div className={cn(
            'relative rounded-2xl border border-border/60 bg-card/40 backdrop-blur-md overflow-hidden transition-all duration-700',
            heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          )}>
            <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.72 0.17 158 / 0.8), oklch(0.65 0.18 248 / 0.5), transparent)' }} />
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 55% 80% at 80% 40%, oklch(0.68 0.07 152 / 0.06) 0%, transparent 60%)' }} />
            <div className="absolute inset-0 opacity-30 pointer-events-none"><ParticleField /></div>

            <div className="relative p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/8 mb-3">
                  <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" /><span className="relative inline-flex rounded-full h-2 w-2 bg-primary" /></span>
                  <span className="text-[11px] font-bold text-primary uppercase tracking-widest">Partnership Active</span>
                </div>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1 font-semibold">Partner Dashboard</p>
                <h1 className="text-2xl sm:text-3xl font-extrabold" style={{ background: 'linear-gradient(135deg, oklch(0.95 0.005 240) 0%, oklch(0.72 0.17 158) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  API Control Panel
                </h1>
                <p className="text-sm text-muted-foreground mt-1">Welcome back, <span className="text-foreground font-semibold">{user?.username}</span>. Your partnership is active.</p>
              </div>

              {/* Balance + status pill */}
              <div className="flex-shrink-0 flex items-center gap-4 px-5 py-4 rounded-2xl border border-primary/25 bg-primary/5 backdrop-blur-sm" style={{ boxShadow: '0 0 30px oklch(0.72 0.17 158 / 0.10)' }}>
                <div className="text-center">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">Balance</p>
                  <p className="text-2xl font-black tabular-nums" style={{ background: 'linear-gradient(135deg, oklch(0.76 0.19 158), oklch(0.68 0.16 192))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>${balance.toFixed(2)}</p>
                </div>
                <div className="w-px h-10 bg-border/40" />
                <div className="text-center">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">Status</p>
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" /><span className="relative inline-flex rounded-full h-2 w-2 bg-primary" /></span>
                    <span className="text-sm font-bold text-primary">Active</span>
                  </div>
                </div>
                <div className="w-px h-10 bg-border/40" />
                <div className="text-center">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">Uptime</p>
                  <p className="text-sm font-bold text-foreground">99.9%</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── TAB BAR ── */}
          <div className={cn(
            'relative flex items-center gap-1 p-1 rounded-2xl border border-border/50 bg-card/40 backdrop-blur-sm overflow-x-auto transition-all duration-700',
            heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )} style={{ transitionDelay: '120ms' }}>
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-250 flex-shrink-0',
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                )}
              >
                <tab.icon className="h-3.5 w-3.5 flex-shrink-0" />
                <span>{tab.label}</span>
                {activeTab === tab.id && (
                  <span className="absolute inset-0 rounded-xl ring-2 ring-primary/30 pointer-events-none" />
                )}
              </button>
            ))}
          </div>

          {/* ── TAB CONTENT ── */}
          <div className={cn('transition-all duration-500', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')} style={{ transitionDelay: '180ms' }}>
            {activeTab === 'overview'   && <OverviewTab user={user} balance={balance} apiKey={apiKey} heroVisible={heroVisible} />}
            {activeTab === 'apikeys'    && <ApiKeysTab user={user} />}
            {activeTab === 'endpoints'  && <EndpointsTab />}
            {activeTab === 'docs'       && <DocsTab apiKey={apiKey} />}
            {activeTab === 'services'   && <ServicesTab />}
          </div>

        </main>
      </SidebarLayout>
    </div>
  )
}
