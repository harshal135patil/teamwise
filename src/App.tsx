import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { Provider } from 'react-redux'
import { BrowserRouter, RouterProvider } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import ComponentNavigation from './components/ComponentNavigation'
import InternetConnectionWrapper from './layout/InternetConnectionWrapper'
import Router from './routers'
import Store from './store/store'

function App() {
  const [queryClient] = useState(() => new QueryClient())
  const isAdmin = window.location.pathname.startsWith('/admin')

  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={Store}>
        <InternetConnectionWrapper>
          {isAdmin ? (
            <RouterProvider router={Router} />
          ) : (
            <BrowserRouter>
              <ComponentNavigation />
            </BrowserRouter>
          )}
        </InternetConnectionWrapper>
        <ToastContainer/>
      </Provider>
    </QueryClientProvider>
  )
}

export default App
