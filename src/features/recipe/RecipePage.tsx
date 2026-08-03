import { useState, useMemo } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/components/ui/Toast'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { IconButton } from '@/components/ui/IconButton'
import { Input } from '@/components/ui/Input'
import { todayStr, formatDateChinese } from '@/lib/date'
import type { MealRecord, MealType, FoodOption } from '@/types'
import { MEAL_TYPE_LABELS } from '@/types'
import {
  Plus, Edit3, Trash2, Star, MapPin, Clock,
  Coffee, Sun, Moon, Cookie, Sparkles,
} from 'lucide-react'
import { MealFormModal } from './MealFormModal'
import { FoodSpinWheel } from './FoodSpinWheel'

const MEAL_ICONS: Record<MealType, React.ComponentType<{ size?: number }>> = {
  breakfast: Coffee,
  lunch: Sun,
  dinner: Moon,
  snack: Cookie,
}

export function RecipePage() {
  const mealRecords = useAppStore((s) => s.mealRecords)
  const foodOptions = useAppStore((s) => s.foodOptions)
  const addMeal = useAppStore((s) => s.addMeal)
  const deleteMeal = useAppStore((s) => s.deleteMeal)
  const addFoodOption = useAppStore((s) => s.addFoodOption)
  const toggleFoodOptionFavorite = useAppStore((s) => s.toggleFoodOptionFavorite)
  const deleteFoodOption = useAppStore((s) => s.deleteFoodOption)
  const { showToast } = useToast()

  const today = todayStr()

  const [mealFormOpen, setMealFormOpen] = useState(false)
  const [editingMeal, setEditingMeal] = useState<MealRecord | undefined>()
  const [defaultMealType, setDefaultMealType] = useState<MealType | undefined>()
  const [deleteMealTarget, setDeleteMealTarget] = useState<string | null>(null)
  const [newFoodName, setNewFoodName] = useState('')
  const [newFoodType, setNewFoodType] = useState<'restaurant' | 'dish'>('restaurant')
  const [wheelSelected, setWheelSelected] = useState<FoodOption | null>(null)
  const [deleteFoodTarget, setDeleteFoodTarget] = useState<string | null>(null)

  const todayMeals = useMemo(
    () => mealRecords.filter((m) => m.date === today),
    [mealRecords, today],
  )

  const mealsByType = useMemo(() => {
    const types: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']
    return types.map((type) => ({
      type,
      label: MEAL_TYPE_LABELS[type],
      meals: todayMeals
        .filter((m) => m.mealType === type)
        .sort((a, b) => a.time.localeCompare(b.time)),
    }))
  }, [todayMeals])

  const handleAddMeal = (type?: MealType) => {
    setEditingMeal(undefined)
    setDefaultMealType(type)
    setMealFormOpen(true)
  }

  const handleEditMeal = (record: MealRecord) => {
    setEditingMeal(record)
    setDefaultMealType(undefined)
    setMealFormOpen(true)
  }

  const handleDeleteMeal = () => {
    if (deleteMealTarget) {
      deleteMeal(deleteMealTarget)
      showToast('已删除饮食记录')
      setDeleteMealTarget(null)
    }
  }

  const handleAddFoodOption = () => {
    if (!newFoodName.trim()) {
      showToast('请输入美食名称', 'error')
      return
    }
    addFoodOption(newFoodName.trim(), newFoodType)
    showToast('已添加美食选项')
    setNewFoodName('')
  }

  const handleToggleFavorite = (id: string) => {
    toggleFoodOptionFavorite(id)
  }

  const handleWheelSelect = (option: FoodOption) => {
    setWheelSelected(option)
  }

  const handleRecordFromWheel = () => {
    if (!wheelSelected) return
    const now = new Date()
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    addMeal({
      date: todayStr(),
      mealType: 'lunch',
      time: timeStr,
      content: wheelSelected.name,
      location: wheelSelected.type === 'restaurant' ? wheelSelected.name : undefined,
    })
    showToast('已记录这顿美食')
    setWheelSelected(null)
  }

  const favoriteFoods = foodOptions.filter((f) => f.isFavorite)
  const otherFoods = foodOptions.filter((f) => !f.isFavorite)
  const sortedOptions = [...favoriteFoods, ...otherFoods]

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-h1 text-ink-900">饮食</h1>
        <p className="text-body-sm text-ink-400 mt-1">{formatDateChinese(today)}</p>
      </div>

      <div className="px-4 space-y-4">
        {/* Today's meals */}
        <div>
          <h2 className="text-h3 text-ink-900 mb-3">今日饮食</h2>
          <div className="grid grid-cols-2 gap-3">
            {mealsByType.map(({ type, label, meals }) => {
              const Icon = MEAL_ICONS[type]
              return (
                <Card key={type} padding="sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Icon size={16} className="text-champagne-500" />
                      <span className="text-body-sm font-medium text-ink-700">{label}</span>
                    </div>
                    <IconButton size="sm" onClick={() => handleAddMeal(type)}>
                      <Plus size={14} />
                    </IconButton>
                  </div>

                  {meals.length === 0 ? (
                    <p className="text-caption text-ink-300 text-center py-3">还没有记录</p>
                  ) : (
                    <div className="space-y-2">
                      {meals.map((meal) => (
                        <div
                          key={meal.id}
                          className="p-2 rounded-md bg-champagne-50/50"
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span className="text-body-sm text-ink-900 font-medium">
                              {meal.content}
                            </span>
                            <div className="flex items-center gap-0.5 flex-shrink-0">
                              <IconButton size="sm" onClick={() => handleEditMeal(meal)}>
                                <Edit3 size={12} />
                              </IconButton>
                              <IconButton size="sm" onClick={() => setDeleteMealTarget(meal.id)}>
                                <Trash2 size={12} />
                              </IconButton>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-caption text-ink-300 flex items-center gap-0.5">
                              <Clock size={10} /> {meal.time}
                            </span>
                            {meal.location && (
                              <span className="text-caption text-ink-300 flex items-center gap-0.5">
                                <MapPin size={10} /> {meal.location}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        </div>

        {/* Spin Wheel */}
        <div>
          <h2 className="text-h3 text-ink-900 mb-3 flex items-center gap-2">
            <Sparkles size={18} className="text-champagne-500" />
            今天吃什么？
          </h2>
          <Card>
            <FoodSpinWheel
              options={sortedOptions}
              onSelect={handleWheelSelect}
            />
            {wheelSelected && (
              <div className="mt-3 text-center">
                <Button variant="primary" size="sm" onClick={handleRecordFromWheel}>
                  <Plus size={14} className="mr-1" />
                  记录这顿
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Food Options / Favorites */}
        <div>
          <h2 className="text-h3 text-ink-900 mb-3">美食收藏</h2>

          {/* Add food option form */}
          <Card className="mb-3">
            <div className="flex items-center gap-2">
              <Input
                value={newFoodName}
                onChange={(e) => setNewFoodName(e.target.value)}
                placeholder="输入餐厅或菜品名称..."
                className="flex-1"
                onKeyDown={(e) => e.key === 'Enter' && handleAddFoodOption()}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setNewFoodType(newFoodType === 'restaurant' ? 'dish' : 'restaurant')}
                className="flex-shrink-0"
              >
                {newFoodType === 'restaurant' ? '餐厅' : '菜品'}
              </Button>
              <Button variant="primary" size="sm" onClick={handleAddFoodOption}>
                <Plus size={14} />
              </Button>
            </div>
          </Card>

          {foodOptions.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Cookie size={28} />}
                title="还没有美食收藏"
                description="添加你喜欢的餐厅和菜品，转一转帮你选择"
              />
            </Card>
          ) : (
            <div className="space-y-2">
              {sortedOptions.map((option) => (
                <Card key={option.id} padding="sm">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleFavorite(option.id)}
                      className={`flex-shrink-0 transition-colors ${
                        option.isFavorite
                          ? 'text-amber-400'
                          : 'text-ink-200 hover:text-ink-400'
                      }`}
                    >
                      <Star size={18} fill={option.isFavorite ? 'currentColor' : 'none'} />
                    </button>
                    <div className="flex-1 min-w-0">
                      <span className="text-body-sm text-ink-700">{option.name}</span>
                      <Badge className="ml-2">
                        {option.type === 'restaurant' ? '餐厅' : '菜品'}
                      </Badge>
                    </div>
                    <IconButton
                      size="sm"
                      onClick={() => setDeleteFoodTarget(option.id)}
                    >
                      <Trash2 size={14} />
                    </IconButton>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <MealFormModal
        open={mealFormOpen}
        onClose={() => {
          setMealFormOpen(false)
          setEditingMeal(undefined)
          setDefaultMealType(undefined)
        }}
        editingMeal={editingMeal}
        defaultMealType={defaultMealType}
      />

      <ConfirmDialog
        open={deleteMealTarget !== null}
        title="删除记录"
        message="确定要删除这条饮食记录吗？此操作无法撤销。"
        confirmText="删除"
        cancelText="取消"
        variant="danger"
        onConfirm={handleDeleteMeal}
        onCancel={() => setDeleteMealTarget(null)}
      />

      <ConfirmDialog
        open={deleteFoodTarget !== null}
        title="删除美食"
        message="确定要删除这个美食选项吗？"
        confirmText="删除"
        cancelText="取消"
        variant="danger"
        onConfirm={() => {
          if (deleteFoodTarget) {
            deleteFoodOption(deleteFoodTarget)
            showToast('已删除')
            setDeleteFoodTarget(null)
          }
        }}
        onCancel={() => setDeleteFoodTarget(null)}
      />
    </div>
  )
}
