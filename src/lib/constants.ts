import type { HomeCardId, HomeCardOrder, Habit, ExerciseGoal } from '@/types'

export const DEFAULT_HOME_CARD_ORDER: HomeCardOrder[] = [
  { cardId: 'greeting' as HomeCardId, visible: true, order: 0 },
  { cardId: 'today_progress' as HomeCardId, visible: true, order: 1 },
  { cardId: 'top_three' as HomeCardId, visible: true, order: 2 },
  { cardId: 'timeline' as HomeCardId, visible: true, order: 3 },
  { cardId: 'quick_check_in' as HomeCardId, visible: true, order: 4 },
  { cardId: 'weekly_summary' as HomeCardId, visible: true, order: 5 },
  { cardId: 'encouragement' as HomeCardId, visible: true, order: 6 },
]

export const DEFAULT_EXERCISE_GOAL: ExerciseGoal = {
  weeklyTargetCount: 3,
  weeklyTargetMinutes: 90,
}

export const DEFAULT_HABITS: Omit<Habit, 'createdAt'>[] = [
  { id: 'habit-early-sleep', name: '早睡', icon: 'moon', type: 'time_point', color: '#B19CD9', isBuiltIn: true, isActive: true, order: 0 },
  { id: 'habit-early-rise', name: '早起', icon: 'sun', type: 'time_point', color: '#F0B67F', isBuiltIn: true, isActive: true, order: 1 },
  { id: 'habit-water', name: '喝水', icon: 'droplet', type: 'simple_check', color: '#A8D8EA', isBuiltIn: true, isActive: true, order: 2 },
  { id: 'habit-medicine', name: '吃药', icon: 'pill', type: 'simple_check', color: '#7FB069', isBuiltIn: true, isActive: true, order: 3 },
  { id: 'habit-exercise', name: '运动', icon: 'dumbbell', type: 'simple_check', color: '#C9A876', isBuiltIn: true, isActive: true, order: 4 },
  { id: 'habit-reading', name: '阅读', icon: 'book', type: 'simple_check', color: '#8BAABF', isBuiltIn: true, isActive: true, order: 5 },
  { id: 'habit-saving', name: '存钱', icon: 'piggy-bank', type: 'simple_check', color: '#D4B896', isBuiltIn: true, isActive: true, order: 6 },
]

export const ENCOURAGEMENT_QUOTES: string[] = [
  '每一步都算数，慢慢来',
  '今天的你，已经比昨天更好了',
  '温柔地对待自己，你值得',
  '坚持不必完美，只需持续',
  '生活不是赶路，是感受路',
  '你现在的努力，未来的你会感谢',
  '每一个微小的进步，都值得被庆祝',
  '不必和别人比，你只需要比昨天的自己好一点',
  '休息也是前进的一部分',
  '今天做不到也没关系，明天再试一次',
  '你的温柔，是最大的力量',
  '慢慢来，比较快',
  '记录本身就是一种成长',
  '今天值得感谢的小事，正在发生',
  '你已经在变得更好了，只是还没发现',
  '生活的小确幸，值得被记住',
  '不必焦虑，一切都有最好的安排',
  '你的每一次坚持，都在塑造更好的自己',
  '今天也要好好吃饭，好好生活',
  '愿你被这个世界温柔以待',
  '成长不是一蹴而就，而是日积月累',
  '你比你想象中更勇敢',
  '今天的天空很美，记得抬头看看',
  '每一个清晨都是新的开始',
  '你做得很棒了，真的',
  '生活就是由一个个小日子组成的',
  '不必完美，真实就好',
  '愿你心中有光，眼里有爱',
  '今天的你，闪闪发光',
  '所有的好运，都是努力的伏笔',
  '慢慢变好，是给自己最好的礼物',
  '你值得世界上所有的美好',
  '今天也要元气满满哦',
  '生活中的每一刻，都值得被珍惜',
  '你的笑容，是最好的装饰',
  '做自己的太阳，无需凭借谁的光',
  '每一天都是限量版',
  '温柔且有力量，清澈且有方向',
  '你的人生，你做主',
  '心若向阳，无谓悲伤',
  '今天也要好好爱自己',
  '所有的坚持，终将美好',
  '你的温柔里，藏着力量',
  '生活明朗，万物可爱',
  '人间值得，未来可期',
  '愿你成为自己的英雄',
  '今天的努力，是明天的底气',
  '你只管努力，剩下的交给时间',
  '每一个不曾起舞的日子，都是对生命的辜负',
]

export const SAVINGS_GOAL_COLORS: string[] = [
  '#C9A876', '#8BAABF', '#B19CD9', '#7FB069', '#F0B67F', '#D49B9B',
]

export const SAVINGS_GOAL_ICONS: string[] = [
  'plane', 'shield', 'book', 'gift', 'heart', 'star',
]

export const DEFAULT_SAVINGS_GOALS = [
  { name: '旅行基金', color: '#C9A876', icon: 'plane' },
  { name: '应急基金', color: '#8BAABF', icon: 'shield' },
  { name: '学习基金', color: '#B19CD9', icon: 'book' },
  { name: '心愿清单', color: '#F0B67F', icon: 'gift' },
]
