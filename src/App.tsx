import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'
import { Provider, useDispatch } from 'react-redux'
import { BrowserRouter, RouterProvider } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { queries } from './api'
import ComponentNavigation from './components/ComponentNavigation'
import InternetConnectionWrapper from './layout/InternetConnectionWrapper'
import SocketProvider from './layout/web/components/SocketProvider'
import Router from './routers'
import { AcknowledgementModal } from './shared/modal'
import { useAppSelector } from './store/hooks'
import { setUserData } from './store/slices/authSlice'
import { setSearchInput, setSearchModal } from './store/slices/shortCutKeySlice'
import { hidePermissionModal } from './store/slices/teamSettingSlice'
import { setUserTeamData } from './store/slices/teamSlice'
import Store from './store/store'
import { getToken } from './utils'
import { useAccountSockets } from './utils/hooks'
import { setToolSidebarToggle } from './store/slices/admin/layoutSlice'

function AppContent() {
  const isAdmin = window.location.pathname.startsWith('/admin')
  const dispatch = useDispatch()
  const { permissionModal,teamSetting } = useAppSelector((state) => state.teamSetting)
  console.log("🚀 ~ AppContent ~ teamSetting:", teamSetting)
  const { mixBackgroundLayout, adminMode } = useAppSelector((store) => store.theme)
  const { toolSidebarToggle } = useAppSelector((store) => store.admin_layout)
  const token = getToken()
  const { data } = queries.useGetUserDetails({ enabled: !!token })

  useEffect(() => {
    if (data) {
      dispatch(setUserTeamData(data?.member))
      dispatch(setUserData(data?.user))
    }
  }, [data])

  useEffect(() => {
    if (isAdmin) {
      if (adminMode === 'light') {
        document.body.classList.add('light')
        document.body.classList.remove('dark-sidebar', 'dark')
      } else if (mixBackgroundLayout === 'dark') {
        document.body.classList.add('dark')
        document.body.classList.remove('dark-sidebar', 'light')
      }
    } else if (mixBackgroundLayout === 'light') {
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

  const onToolSidebarToggle = () => {
    dispatch(setToolSidebarToggle(!toolSidebarToggle))
  }

  return (
    <InternetConnectionWrapper>
      <SocketProvider>
        <div onClick={onToolSidebarToggle} className={`bg-overlay ${toolSidebarToggle ? 'show' : ''}`} />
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
