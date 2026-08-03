import { useState, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/Button'
import { Dices } from 'lucide-react'
import type { FoodOption } from '@/types'

interface FoodSpinWheelProps {
  options: FoodOption[]
  onSelect: (option: FoodOption) => void
}

const SEGMENT_COLORS = [
  '#C9A876', '#8BAABF', '#B19CD9', '#7FB069', '#F0B67F', '#D49B9B',
  '#A8D8EA', '#C5E8B7', '#E8B86D', '#D4C5B0', '#B0C4DE', '#FFD699',
]

export function FoodSpinWheel({ options, onSelect }: FoodSpinWheelProps) {
  const [rotation, setRotation] = useState(0)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [isSpinning, setIsSpinning] = useState(false)

  const segmentAngle = useMemo(
    () => (options.length > 0 ? 360 / options.length : 0),
    [options.length],
  )

  const handleSpin = useCallback(() => {
    if (isSpinning || options.length < 2) return

    setIsSpinning(true)
    setSelectedIndex(null)

    const extraSpins = 5 + Math.floor(Math.random() * 5)
    const randomAngle = Math.random() * 360
    const totalRotation = rotation + extraSpins * 360 + randomAngle

    setRotation(totalRotation)

    setTimeout(() => {
      const normalizedAngle = totalRotation % 360
      const index = Math.floor(
        ((360 - normalizedAngle + segmentAngle / 2) % 360) / segmentAngle
      ) % options.length
      setSelectedIndex(index)
      setIsSpinning(false)

      if (options[index]) {
        onSelect(options[index])
      }
    }, 3500)
  }, [isSpinning, options, rotation, segmentAngle, onSelect])

  if (options.length < 2) {
    return (
      <div className="text-center py-8">
        <p className="text-body-sm text-ink-400 mb-3">
          {options.length === 0
            ? '还没有添加美食选项，先去「美食收藏」添加一些吧'
            : '至少需要2个美食选项才能开始转盘，再去添加一个吧'}
        </p>
      </div>
    )
  }

  const selectedOption = selectedIndex != null ? options[selectedIndex] : null

  return (
    <div className="flex flex-col items-center">
      {/* Wheel container */}
      <div className="relative w-56 h-56 mb-6">
        {/* Pointer */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-3 z-10">
          <div
            className="w-0 h-0"
            style={{
              borderLeft: '10px solid transparent',
              borderRight: '10px solid transparent',
              borderTop: '16px solid #C9A876',
            }}
          />
        </div>

        {/* Wheel */}
        <div
          className="w-full h-full rounded-full border-4 border-champagne-100 overflow-hidden transition-transform duration-[3500ms] ease-out"
          style={{
            transform: `rotate(${rotation}deg)`,
            transitionTimingFunction: 'cubic-bezier(0.17, 0.67, 0.12, 0.99)',
          }}
        >
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {options.map((opt, i) => {
              const startAngle = i * segmentAngle
              const endAngle = (i + 1) * segmentAngle
              const startRad = ((startAngle - 90) * Math.PI) / 180
              const endRad = ((endAngle - 90) * Math.PI) / 180

              const cx = 100
              const cy = 100
              const r = 98

              const x1 = cx + r * Math.cos(startRad)
              const y1 = cy + r * Math.sin(startRad)
              const x2 = cx + r * Math.cos(endRad)
              const y2 = cy + r * Math.sin(endRad)

              const largeArc = segmentAngle > 180 ? 1 : 0

              const pathData = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`

              const midAngle = ((startAngle + segmentAngle / 2 - 90) * Math.PI) / 180
              const textR = r * 0.6
              const tx = cx + textR * Math.cos(midAngle)
              const ty = cy + textR * Math.sin(midAngle)

              const isSelected = selectedIndex === i
              const color = SEGMENT_COLORS[i % SEGMENT_COLORS.length]

              return (
                <g key={opt.id}>
                  <path
                    d={pathData}
                    fill={isSelected ? `${color}` : `${color}D0`}
                    stroke="#fff"
                    strokeWidth={1}
                    opacity={selectedIndex != null && !isSelected ? 0.5 : 1}
                    className="transition-opacity duration-500"
                  />
                  <text
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#fff"
                    fontSize={9}
                    fontWeight={600}
                    transform={`rotate(${startAngle + segmentAngle / 2}, ${tx}, ${ty})`}
                  >
                    {opt.name.length > 4 ? opt.name.slice(0, 4) + '...' : opt.name}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>

      {/* Result */}
      {selectedOption && !isSpinning && (
        <div className="text-center mb-4 animate-fade-in">
          <p className="text-body-sm text-ink-400 mb-1">今天吃</p>
          <p className="text-h2 font-bold text-ink-900">{selectedOption.name}</p>
          <p className="text-caption text-ink-300 mt-0.5">
            {selectedOption.type === 'restaurant' ? '餐厅' : '菜品'}
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col items-center gap-2">
        <Button
          variant="primary"
          size="lg"
          onClick={handleSpin}
          disabled={isSpinning}
          className="min-w-[140px]"
        >
          <Dices size={18} className="mr-2" />
          {isSpinning ? '转盘中...' : '转一转'}
        </Button>
      </div>
    </div>
  )
}
