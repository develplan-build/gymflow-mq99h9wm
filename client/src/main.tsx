import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles-1.css'
import './styles-2.css'
import './styles-3.css'

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('GymFlow runtime error', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fatal-screen">
          <div className="fatal-card">
            <div className="fatal-mark">GF</div>
            <h1>Si è verificato un problema</h1>
            <p>La sezione non è stata caricata correttamente. Ricarica la pagina per ripartire in sicurezza.</p>
            <button className="btn primary" onClick={() => window.location.reload()}>Ricarica</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
)
