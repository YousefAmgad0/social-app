import { useLayoutEffect } from 'react'

import AppRouter from '@/app/router/AppRouter'
import { useAppSelector } from '@/app/store/hooks'

function App() {
  const theme = useAppSelector((state) => state.ui.theme)

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')

    localStorage.setItem('theme', theme)
  }, [theme])

  return <AppRouter />
}

export default App
