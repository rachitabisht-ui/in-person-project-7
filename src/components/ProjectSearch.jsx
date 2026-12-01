import { useState, useEffect } from 'react';

// Tier 1 extension: a debounced search box.
// The input updates on every keystroke, but the parent only hears about it
// 500 ms after the user STOPS typing.
const ProjectSearch = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');       // bound to the input, every keystroke
  const [debouncedTerm, setDebouncedTerm] = useState(''); // settles 500 ms after the last key

  // Each keystroke changes searchTerm, so this effect re-runs. Before it does, React runs
  // the previous run's cleanup, which cancels the pending timer. Only the last timer survives.
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 500);

    return () => clearTimeout(timerId); // cleanup = the whole trick
  }, [searchTerm]);

  // Tell the parent once the term has settled.
  useEffect(() => {
    onSearch(debouncedTerm);
  }, [debouncedTerm, onSearch]);

  return (
    <div className="project-search">
      <label htmlFor="project-search" className="visually-hidden">Search projects</label>
      <input
        type="search"
        id="project-search"
        placeholder="Search projects by title or description..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
    </div>
  );
};

export default ProjectSearch;
