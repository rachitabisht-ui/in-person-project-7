import { createContext, useState, useContext, useEffect } from 'react';

// The mock REST API served by json-server (npm run server). http, not https.
const API_URL = 'http://localhost:3001/projects';

const ProjectsContext = createContext();

// Same pattern as useTheme: read the context, fail loudly outside the provider.
export const useProjects = () => {
  const context = useContext(ProjectsContext);
  if (!context) {
    throw new Error('useProjects must be used within ProjectsProvider');
  }
  return context;
};

export const ProjectsProvider = ({ children }) => {
  // The three pieces of state every data fetch needs: the data, "still waiting?", and "did it fail?".
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true); // true at first: we fetch on mount
  const [error, setError] = useState(null);

  // Fetch on mount. Empty dependency array [] = run once, after the first render.
  useEffect(() => {
    // Race-condition guard: the cleanup below flips this to true if the provider unmounts
    // (or re-runs) while the request is still in flight, so a late response is ignored.
    let isCancelled = false;

    // The effect callback itself can't be async (it must return a cleanup function, not a promise),
    // so we declare an async function inside it and call it.
    const fetchProjects = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(API_URL);
        // fetch only throws on network failure; a 404/500 resolves with ok === false.
        // Throwing here sends every failure to the one catch below.
        if (!response.ok) {
          throw new Error(`HTTP error, status ${response.status}`);
        }
        const data = await response.json();

        // Every state update after an await checks the flag.
        if (!isCancelled) {
          setProjects(data);
          setLoading(false);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    };

    fetchProjects();

    // Cleanup: runs on unmount (and, in dev, during React 18 StrictMode's mount-unmount-remount,
    // which is why the Network tab shows two requests; the first one's result is ignored).
    return () => {
      isCancelled = true;
    };
  }, []);

  // Part 5: POST a new project. The server is the source of truth, so we append
  // what the server returned, not what we sent. Errors are re-thrown for the form to show.
  const addProject = async (projectData) => {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...projectData,
        id: Date.now(),
        createdAt: new Date().toISOString()
      })
    });
    if (!response.ok) {
      throw new Error('Failed to add project');
    }
    const newProject = await response.json();
    // Immutable update (a new array), so React re-renders. projects.push would not.
    setProjects(prev => [...prev, newProject]);
    return newProject;
  };

  const value = { projects, loading, error, addProject };

  return (
    <ProjectsContext.Provider value={value}>
      {children}
    </ProjectsContext.Provider>
  );
};
