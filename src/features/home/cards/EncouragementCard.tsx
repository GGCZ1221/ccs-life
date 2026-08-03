import { useMemo } from 'react'
import { Card } from '@/components/ui/Card'
import { ENCOURAGEMENT_QUOTES } from '@/lib/constants'
import { todayStr } from '@/lib/date'
import { Heart } from 'lucide-react'

function getEncouragementSeed(): number {
  const date = todayStr()
  // Use a different seed offset from GreetingCard's seed to get a different quote
  let hash = 5381
  for (let i = 0; i < date.length; i++) {
    hash = ((hash << 5) + hash) + date.charCodeAt(i) + 42
    hash |= 0
  }
  return Math.abs(hash)
}

export function EncouragementCard() {
  const quote = useMemo(() => {
    const seed = getEncouragementSeed()
    return ENCOURAGEMENT_QUOTES[seed % ENCOURAGEMENT_QUOTES.length]
  }, [])

  return (
    <Card padding="md" className="relative overflow-hidden">
      {/* Decorative gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-rose-50/40 via-champagne-50/30 to-amber-50/20 pointer-events-none" />
      
      {/* Decorative elements */}
      <div className="absolute top-3 right-3 opacity-20">
        <div className="text-5xl text-rose-300 select-none">&ldquo;</div>
      </div>
      <div className="absolute bottom-3 left-3 opacity-20">
        <div className="text-5xl text-rose-300 select-none">&rdquo;</div>
      </div>

      <div className="relative z-10 flex flex-col items-center text-center py-2">
        {/* Heart icon */}
        <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center mb-3">
          <Heart size={18} className="text-rose-400" fill="#F9A8D4" />
        </div>

        {/* Quote text */}
        <p className="text-base text-ink-700 italic leading-relaxed px-4 mb-3">
          {quote}
        </p>

        {/* Decorative line */}
        <div className="w-12 h-px bg-gradient-to-r from-transparent via-rose-200 to-transparent" />
      </div>
    </Card>
  )
}
