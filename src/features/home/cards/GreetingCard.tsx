import { useMemo } from 'react'
import { Card } from '@/components/ui/Card'
import { useAppStore } from '@/store/useAppStore'
import { getGreeting, todayStr, formatDateChinese, formatWeekday } from '@/lib/date'
import { ENCOURAGEMENT_QUOTES } from '@/lib/constants'

function getDailySeed(): number {
  const date = todayStr()
  let hash = 0
  for (let i = 0; i < date.length; i++) {
    hash = ((hash << 5) - hash) + date.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

export function GreetingCard() {
  const userName = useAppStore((s) => s.settings.userName || 'CC')
  const greeting = useMemo(() => getGreeting(), [])
  
  const quote = useMemo(() => {
    const seed = getDailySeed()
    return ENCOURAGEMENT_QUOTES[seed % ENCOURAGEMENT_QUOTES.length]
  }, [])

  const dateStr = useMemo(() => {
    const today = todayStr()
    return `${formatDateChinese(today)} ${formatWeekday(today)}`
  }, [])

  return (
    <Card padding="lg" className="relative overflow-hidden">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-champagne-200/40 via-champagne-100/20 to-white pointer-events-none" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-champagne-300/20 to-transparent rounded-bl-full pointer-events-none" />

      <div className="relative z-10">
        {/* Greeting */}
        <h2 className="text-2xl font-bold text-ink-900 mb-1">
          {greeting}，{userName}
        </h2>

        {/* Date */}
        <p className="text-body-sm text-ink-300 mb-4">{dateStr}</p>

        {/* Quote */}
        <div className="relative px-3 py-2">
          <span className="absolute left-0 top-0 text-champagne-300 text-lg leading-none select-none opacity-50">
            &ldquo;
          </span>
          <p className="text-body-sm text-ink-400 italic pl-4 pr-2 leading-relaxed">
            {quote}
          </p>
        </div>
      </div>
    </Card>
  )
}
