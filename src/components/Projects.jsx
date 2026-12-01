import { useState } from 'react';
import { useProjects } from '../context/ProjectsContext';
import ProjectCard from './ProjectCard';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import ProjectForm from './ProjectForm';
import ProjectSearch from './ProjectSearch';

const Projects = () => {
  // Data comes from ProjectsContext (fetched once from json-server), not a hardcoded array.
  const { projects, loading, error } = useProjects();

  // Rules of hooks: every useState/useEffect sits ABOVE the first early return below.
  // A hook declared after a return would crash with "Rendered more hooks than during
  // the previous render" the moment loading flips to false.
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState(''); // already debounced by ProjectSearch

  // Three render branches, in order: loading, then error, then data.
  if (loading) {
    return (
      <section id="projects" className="projects">
        <div className="container">
          <h2>My Projects</h2>
          <LoadingSpinner />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="projects" className="projects">
        <div className="container">
          <h2>My Projects</h2>
          {/* Retry reloads the page, which re-mounts the provider and re-runs the fetch effect. */}
          <ErrorMessage
            message={error}
            onRetry={() => window.location.reload()}
          />
        </div>
      </section>
    );
  }

  // Derived on every render from projects + filter + search. Not state:
  // storing it would go stale the moment the fetch (or a POST) changed projects.
  const term = searchTerm.trim().toLowerCase();
  const filteredProjects = projects
    .filter(project => filter === 'all' || project.category === filter)
    .filter(project =>
      term === '' ||
      project.title?.toLowerCase().includes(term) ||
      project.description?.toLowerCase().includes(term)
    );

  const categories = ['all', 'web', 'mobile', 'data'];

  return (
    <section id="projects" className="projects">
      <div className="container">
        <h2>My Projects</h2>

        {/* Part 5: add a project with a POST (its own file, so its hooks never sit below a return here) */}
        <ProjectForm />

        {/* Filter buttons */}
        <div className="project-filters">
          {categories.map(cat => (
            <button
              key={cat}
              className={`filter-btn ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        {/* Tier 1: debounced search, reports its settled value back up */}
        <ProjectSearch onSearch={setSearchTerm} />

        {/* Projects grid */}
        <div className="projects-grid">
          {filteredProjects.length > 0 ? (
            filteredProjects.map(project => (
              // key from the API's id, not the array index
              <ProjectCard key={project.id} project={project} />
            ))
          ) : (
            <p className="no-projects">No projects match this filter or search.</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default Projects;
