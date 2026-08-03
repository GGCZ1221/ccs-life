import { useState, useRef, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { Button } from '@/components/ui/Button'
import { CheckCircle, Star, Heart, BarChart3, Calendar } from 'lucide-react'

const features = [
  {
    icon: Calendar,
    title: '每日计划',
    description: '规划每天的待办事项，把握生活节奏',
    color: '#C9A876',
  },
  {
    icon: CheckCircle,
    title: '习惯打卡',
    description: '记录每日习惯，让坚持变得简单',
    color: '#7FB069',
  },
  {
    icon: Heart,
    title: '心情日记',
    description: '记录每日心情，倾听内心声音',
    color: '#D49B9B',
  },
  {
    icon: BarChart3,
    title: '每周复盘',
    description: '回顾一周成长，发现进步与不足',
    color: '#8BAABF',
  },
]

export function OnboardingPage() {
  const [name, setName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const nameInputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { showToast } = useToast()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    const finalName = name.trim() || 'CC'

    try {
      useAppStore.getState().completeOnboarding(finalName)
      showToast(`欢迎你，${finalName}!`, 'success')
      setTimeout(() => {
        navigate('/', { replace: true })
      }, 400)
    } catch {
      showToast('初始化失败，请重试', 'error')
      setIsSubmitting(false)
    }
  }

  const handleNameChange = (value: string) => {
    if (value.length <= 10) {
      setName(value)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background gradients */}
      <div className="absolute inset-0 bg-gradient-to-b from-champagne-200/30 via-champagne-100 to-champagne-100" />
      <div className="absolute top-0 left-0 right-0 h-[40vh] bg-gradient-to-b from-champagne-300/20 to-transparent" />

      <div className="relative z-10 w-full max-w-md mx-auto px-6 py-12 flex flex-col items-center">
        {/* Animated entrance container */}
        <div className="animate-fade-in-up w-full flex flex-col items-center">
          {/* Logo */}
          <div className="animate-scale-in mb-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-champagne-400 to-champagne-500 flex items-center justify-center shadow-lg">
              <Star size={36} className="text-white" fill="rgba(255,255,255,0.3)" />
            </div>
          </div>

          {/* App name */}
          <h1
            className="text-3xl font-bold text-ink-900 mb-2 animate-fade-in-up tracking-wide"
            style={{ animationDelay: '150ms' }}
          >
            CC's Life
          </h1>

          {/* Subtitle */}
          <p
            className="text-body text-ink-400 mb-10 text-center animate-fade-in-up"
            style={{ animationDelay: '300ms' }}
          >
            个人成长空间，记录每一天的小确幸
          </p>

          {/* Feature highlights */}
          <div
            className="grid grid-cols-2 gap-3 w-full mb-10 animate-fade-in-up"
            style={{ animationDelay: '450ms' }}
          >
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="flex flex-col items-center p-3 rounded-xl bg-white/70 backdrop-blur border border-champagne-200/30"
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center mb-2"
                    style={{ backgroundColor: `${feature.color}18` }}
                  >
                    <Icon size={18} style={{ color: feature.color }} />
                  </div>
                  <span className="text-sm font-medium text-ink-700">{feature.title}</span>
                  <span className="text-xs text-ink-300 mt-0.5 text-center leading-tight">
                    {feature.description}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Name input form */}
          <form
            onSubmit={handleSubmit}
            className="w-full space-y-4 animate-fade-in-up"
            style={{ animationDelay: '600ms' }}
          >
            <div className="relative">
              <input
                ref={nameInputRef}
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="你的名字（默认为 CC）"
                maxLength={10}
                className="w-full h-12 px-4 rounded-full bg-white border border-champagne-300 text-ink-900 placeholder-ink-300 
                           text-body focus:outline-none focus:border-champagne-500 focus:ring-2 focus:ring-champagne-200 
                           transition-all text-center"
              />
              {name.length > 0 && (
                <span className="absolute right-5 top-1/2 -translate-y-1/2 text-xs text-ink-300">
                  {name.length}/10
                </span>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              fullWidth
              disabled={isSubmitting}
            >
              {isSubmitting ? '正在加载...' : '开始我的生活记录'}
            </Button>
          </form>
        </div>
      </div>

      {/* Inline animation styles since Tailwind doesn't have these by default */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fade-in-up {
          opacity: 0;
          animation: fadeInUp 0.6s ease-out forwards;
        }
        .animate-scale-in {
          opacity: 0;
          animation: scaleIn 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
