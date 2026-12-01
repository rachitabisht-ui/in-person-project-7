import { createContext, useState, useContext, useEffect } from 'react';

// Context = a "broadcast channel" for a value. Any component under <ThemeProvider>
// can read the theme with useTheme(), with no props passed down through the tree.
const ThemeContext = createContext();

// Custom hook: a one-line way for components to read the context.
// It throws if a component is not inside the provider, so the mistake is loud, not a silent undefined.
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // Lazy initializer: this function runs once, on the first render only,
  // so localStorage is read once and a saved 'dark' is used from the very first paint.
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  // Effect = side effects that must not happen during render (touching the DOM, writing storage).
  // [theme] means: run after the first render, then again only when theme changes.
  useEffect(() => {
    // On <html>, so index.css's [data-theme="dark"] variables reach the whole page,
    // Navbar and Footer included (CSS custom properties only inherit downward).
    document.documentElement.setAttribute('data-theme', theme);
    // Persist the choice so it survives a reload.
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Updater form (prev => ...) always flips the latest value.
  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Everything consumers can read.
  const value = { theme, toggleTheme };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
