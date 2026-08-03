import { useState, useEffect } from 'react'
import { todayStr } from '@/lib/date'

export function useToday() {
  const [today, setToday] = useState(todayStr())

  useEffect(() => {
    const interval = setInterval(() => {
      const newToday = todayStr()
      if (newToday !== today) {
        setToday(newToday)
      }
    }, 60000)
    return () => clearInterval(interval)
  }, [today])

  return today
}
