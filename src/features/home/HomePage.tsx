import { useState, useCallback, useMemo } from 'react'
import type { HomeCardId, HomeCardOrder } from '@/types'
import { useAppStore } from '@/store/useAppStore'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { useToast } from '@/components/ui/Toast'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Layout, X } from 'lucide-react'
import { cn } from '@/lib/utils'

import { GreetingCard } from '@/features/home/cards/GreetingCard'
import { TodayProgressCard } from '@/features/home/cards/TodayProgressCard'
import { TopThreeCard } from '@/features/home/cards/TopThreeCard'
import { TimelineCard } from '@/features/home/cards/TimelineCard'
import { QuickCheckInCard } from '@/features/home/cards/QuickCheckInCard'
import { WeeklySummaryCard } from '@/features/home/cards/WeeklySummaryCard'
import { EncouragementCard } from '@/features/home/cards/EncouragementCard'

type CardComponent = React.ComponentType<unknown>

const cardComponents: Record<HomeCardId, CardComponent> = {
  greeting: GreetingCard,
  today_progress: TodayProgressCard,
  top_three: TopThreeCard,
  timeline: TimelineCard,
  quick_check_in: QuickCheckInCard,
  weekly_summary: WeeklySummaryCard,
  encouragement: EncouragementCard,
}

interface SortableCardProps {
  id: HomeCardId
  cardOrder: HomeCardOrder
  isEditing: boolean
}

function SortableCard({ id, cardOrder, isEditing }: SortableCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const CardComp = cardComponents[id]
  if (!CardComp) return null

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative group',
        isDragging && 'opacity-50 z-50'
      )}
    >
      {/* Drag handle - only visible in edit mode */}
      {isEditing && (
        <div
          {...attributes}
          {...listeners}
          className="absolute -left-1 top-1/2 -translate-y-1/2 z-10 w-8 h-8 flex items-center justify-center cursor-grab active:cursor-grabbing touch-none"
        >
          <GripVertical size={18} className="text-ink-300 hover:text-ink-500 transition-colors" />
        </div>
      )}

      <div className={cn(isEditing && 'ml-6')}>
        <CardComp />
      </div>
    </div>
  )
}

export function HomePage() {
  const [isEditing, setIsEditing] = useState(false)
  const settings = useAppStore((s) => s.settings)
  const updateHomeCardOrder = useAppStore((s) => s.updateHomeCardOrder)
  const { showToast } = useToast()

  // Sort cards by order, only visible ones
  const visibleCards = useMemo(
    () =>
      [...settings.homeCardOrder]
        .filter((c) => c.visible)
        .sort((a, b) => a.order - b.order),
    [settings.homeCardOrder]
  )

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || active.id === over.id) return

      const oldIndex = visibleCards.findIndex((c) => c.cardId === active.id)
      const newIndex = visibleCards.findIndex((c) => c.cardId === over.id)

      if (oldIndex === -1 || newIndex === -1) return

      const reordered = arrayMove(visibleCards, oldIndex, newIndex)
      const updated: HomeCardOrder[] = settings.homeCardOrder.map((card) => {
        const newPos = reordered.findIndex((c) => c.cardId === card.cardId)
        return {
          ...card,
          order: newPos !== -1 ? newPos : card.order,
        }
      })

      updateHomeCardOrder(updated)
    },
    [visibleCards, settings.homeCardOrder, updateHomeCardOrder]
  )

  const handleToggleEdit = useCallback(() => {
    const newEditState = !isEditing
    setIsEditing(newEditState)
    if (!newEditState) {
      showToast('布局已保存', 'success')
    }
  }, [isEditing, showToast])

  return (
    <div className="space-y-4">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-ink-900">CC's Life</h1>
        <Button
          variant={isEditing ? 'primary' : 'ghost'}
          size="sm"
          onClick={handleToggleEdit}
        >
          <Layout size={16} className="mr-1.5" />
          {isEditing ? '保存布局' : '编辑布局'}
        </Button>
      </div>

      {/* Cards */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={visibleCards.map((c) => c.cardId)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-4">
            {visibleCards.map((card) => (
              <SortableCard
                key={card.cardId}
                id={card.cardId}
                cardOrder={card}
                isEditing={isEditing}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Empty state when no cards are visible */}
      {visibleCards.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Layout size={40} className="text-ink-300 mb-3" />
          <h3 className="text-body text-ink-700 font-medium mb-1">没有可见的卡片</h3>
          <p className="text-body-sm text-ink-300 mb-4">请到设置中开启首页卡片</p>
          <Button variant="secondary" size="sm" onClick={handleToggleEdit}>
            编辑布局
          </Button>
        </div>
      )}
    </div>
  )
}
