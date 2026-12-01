import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { ProjectsProvider } from './context/ProjectsContext.jsx'

// Providers wrap <App /> so every component inside can call useTheme() and useProjects().
// A component can only read a context if a matching provider sits somewhere above it.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <ProjectsProvider>
        <App />
      </ProjectsProvider>
    </ThemeProvider>
  </React.StrictMode>,
)
