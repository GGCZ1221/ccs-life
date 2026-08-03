import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { ToastProvider } from '@/components/ui/Toast'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { AppLayout } from '@/components/layout/AppLayout'
import { OnboardingPage } from '@/features/onboarding/OnboardingPage'
import { HomePage } from '@/features/home/HomePage'
import { TasksPage } from '@/features/tasks/TasksPage'
import { ExercisePage } from '@/features/exercise/ExercisePage'
import { ExpensesPage } from '@/features/expenses/ExpensesPage'
import { MoodPage } from '@/features/mood/MoodPage'
import { HabitsPage } from '@/features/habits/HabitsPage'
import { RecipePage } from '@/features/recipe/RecipePage'
import { ReviewPage } from '@/features/review/ReviewPage'
import { SettingsPage } from '@/features/settings/SettingsPage'

function App() {
  const onboardingCompleted = useAppStore((s) => s.settings.onboardingCompleted)

  if (!onboardingCompleted) {
    return (
      <ErrorBoundary>
        <ToastProvider>
          <HashRouter>
            <Routes>
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route path="*" element={<Navigate to="/onboarding" replace />} />
            </Routes>
          </HashRouter>
        </ToastProvider>
      </ErrorBoundary>
    )
  }

  return (
    <ErrorBoundary>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/exercise" element={<ExercisePage />} />
              <Route path="/expenses" element={<ExpensesPage />} />
              <Route path="/mood" element={<MoodPage />} />
              <Route path="/habits" element={<HabitsPage />} />
              <Route path="/recipe" element={<RecipePage />} />
              <Route path="/review" element={<ReviewPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </ToastProvider>
    </ErrorBoundary>
  )
}

export default App
