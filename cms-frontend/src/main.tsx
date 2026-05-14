import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { App } from './App'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 2, // 2 minutes
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#13161b',
              color: '#c8d3e0',
              border: '1px solid #1e2229',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '12px',
              borderRadius: '0',
            },
            success: { iconTheme: { primary: '#4ade80', secondary: '#0d0f12' } },
            error:   { iconTheme: { primary: '#f87171', secondary: '#0d0f12' } },
          }}
        />
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>
)
