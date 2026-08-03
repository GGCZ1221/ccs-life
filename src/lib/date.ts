import {
  format,
  parseISO,
  differenceInDays,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  subDays,
  addDays,
  isSameDay,
  startOfMonth,
  endOfMonth,
  getDay,
  isToday,
} from 'date-fns'
import { zhCN } from 'date-fns/locale'

export function todayStr(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function nowISO(): string {
  return new Date().toISOString()
}

export function formatDate(date: string | Date, fmt: string = 'yyyy-MM-dd'): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, fmt)
}

export function formatDateChinese(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'M月d日', { locale: zhCN })
}

export function formatWeekday(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'EEEE', { locale: zhCN })
}

export function formatShortWeekday(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  // date-fns zhCN locale returns '周一', '周二' etc for 'EEEEEE'
  // We want just '一', '二' etc.
  const full = format(d, 'EEEE', { locale: zhCN })
  // full is like '星期一' or '周一'
  return full.replace('星期', '').replace('周', '')
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 11) return '早安'
  if (hour < 14) return '午安'
  if (hour < 18) return '下午好'
  if (hour < 22) return '晚安'
  return '夜深了'
}

export function getWeekRange(date: string | Date): { start: string; end: string } {
  const d = typeof date === 'string' ? parseISO(date) : date
  const start = startOfWeek(d, { weekStartsOn: 1 })
  const end = endOfWeek(d, { weekStartsOn: 1 })
  return {
    start: format(start, 'yyyy-MM-dd'),
    end: format(end, 'yyyy-MM-dd'),
  }
}

export function getWeekDays(date: string | Date): string[] {
  const d = typeof date === 'string' ? parseISO(date) : date
  const { start, end } = getWeekRange(d)
  return eachDayOfInterval({
    start: parseISO(start),
    end: parseISO(end),
  }).map((day) => format(day, 'yyyy-MM-dd'))
}

export function getLast7Days(): string[] {
  const today = new Date()
  return eachDayOfInterval({
    start: subDays(today, 6),
    end: today,
  }).map((d) => format(d, 'yyyy-MM-dd'))
}

export function getLast4Weeks(): string[] {
  const today = new Date()
  const weeks: string[] = []
  for (let i = 3; i >= 0; i--) {
    const weekStart = startOfWeek(subDays(today, i * 7), { weekStartsOn: 1 })
    weeks.push(format(weekStart, 'yyyy-MM-dd'))
  }
  return weeks
}

export function getLast6Months(): string[] {
  const months: string[] = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push(format(d, 'yyyy-MM'))
  }
  return months
}

export function isDateToday(date: string): boolean {
  return isToday(parseISO(date))
}

export function daysBetween(date1: string, date2: string): number {
  return differenceInDays(parseISO(date1), parseISO(date2))
}

export function shiftDate(date: string, days: number): string {
  const d = parseISO(date)
  return format(addDays(d, days), 'yyyy-MM-dd')
}

export function getMonthRange(date: string | Date): { start: string; end: string } {
  const d = typeof date === 'string' ? parseISO(date) : date
  return {
    start: format(startOfMonth(d), 'yyyy-MM-dd'),
    end: format(endOfMonth(d), 'yyyy-MM-dd'),
  }
}

export function getCalendarDays(year: number, month: number): (string | null)[] {
  const firstDay = new Date(year, month, 1)
  const lastDay = endOfMonth(firstDay)
  const startWeekday = getDay(firstDay)
  const mondayOffset = startWeekday === 0 ? 6 : startWeekday - 1

  const days: (string | null)[] = []
  for (let i = 0; i < mondayOffset; i++) {
    days.push(null)
  }
  eachDayOfInterval({ start: firstDay, end: lastDay }).forEach((day) => {
    days.push(format(day, 'yyyy-MM-dd'))
  })
  while (days.length % 7 !== 0) {
    days.push(null)
  }
  return days
}

export function isSameDate(date1: string, date2: string): boolean {
  return isSameDay(parseISO(date1), parseISO(date2))
}

export { format, parseISO }
