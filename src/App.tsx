import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Provider, useDispatch } from 'react-redux'
import { BrowserRouter, RouterProvider } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import ComponentNavigation from './components/ComponentNavigation'
import InternetConnectionWrapper from './layout/InternetConnectionWrapper'
import Router from './routers'
import Store from './store/store'
import { AcknowledgementModal } from './shared/modal'
import { queries } from './api'
import { useAppSelector } from './store/hooks'
import { setTeamSetting, hidePermissionModal } from './store/slices/teamSettingSlice'
import { useAccountSockets } from './utils/hooks'
import SocketProvider from './layout/web/components/SocketProvider'
import { useHotkeys } from 'react-hotkeys-hook'
import { setSearchInput, setSearchModal } from './store/slices/shortCutKeySlice'

// Inner component that uses Redux hooks
function AppContent() {
  const isAdmin = window.location.pathname.startsWith('/admin')
  const dispatch = useDispatch()
  const { permissionModal } = useAppSelector((state) => state.teamSetting)
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  const { mixBackgroundLayout } = useAppSelector((store) => store.theme)

  // Only fetch team settings when user is authenticated
  const { data: teamSettingData } = queries.useGetTeamSetting({ enabled: !!isAuthenticated })

  useEffect(() => {
    if (isAuthenticated && teamSettingData?.teamSetting) {
      dispatch(setTeamSetting(teamSettingData.teamSetting as any))
    }
  }, [isAuthenticated, teamSettingData, dispatch])

  useEffect(() => {
    if (mixBackgroundLayout === 'light') {
      document.body.classList.add('light')
      document.body.classList.remove('dark-sidebar', 'dark')
    } else if (mixBackgroundLayout === 'dark') {
      document.body.classList.add('dark')
      document.body.classList.remove('dark-sidebar', 'light')
    }
  }, [])

  useAccountSockets()

  useHotkeys('ctrl+shift+f', () => dispatch(setSearchModal()))
  useHotkeys('shift+f', () => dispatch(setSearchInput()))

  return (
    <InternetConnectionWrapper>
      <SocketProvider>
        {isAdmin ? (
          <RouterProvider router={Router} />
        ) : (
          <BrowserRouter>
            <ComponentNavigation />
          </BrowserRouter>
        )}
        <ToastContainer />
        <AcknowledgementModal
          isOpen={permissionModal.isOpen}
          onClose={() => dispatch(hidePermissionModal())}
          title={permissionModal.title}
          content={permissionModal.content}
          variant={permissionModal.variant}
          okText="Got it"
        />
      </SocketProvider>
    </InternetConnectionWrapper>
  )
}

function App() {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={Store}>
        <AppContent />
      </Provider>
    </QueryClientProvider>
  )
}

export default App
