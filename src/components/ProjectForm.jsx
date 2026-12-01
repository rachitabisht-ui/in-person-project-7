import { useState } from 'react';
import { useProjects } from '../context/ProjectsContext';

// The starting shape of a new project. A fixed placeholder image and empty
// technologies keep the new card from rendering broken.
const emptyForm = {
  title: '',
  description: '',
  category: 'web',
  imageUrl: 'https://placehold.co/600x400?text=New+Project',
  technologies: []
};

const ProjectForm = () => {
  const { addProject } = useProjects();

  // One state object controls every field (same pattern as the Contact form).
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // One change handler for all fields: the input's name picks the key to update.
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formError) setFormError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the browser's full-page form submit

    // Reject an empty or whitespace-only title: nothing is sent.
    if (formData.title.trim() === '') {
      setFormError('Title is required');
      return;
    }

    setIsSubmitting(true);
    try {
      // addProject POSTs to json-server and appends the server's response to context state,
      // so the new card appears without a reload (and survives one: json-server writes db.json).
      await addProject({
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim()
      });
      setFormData(emptyForm); // reset only on success
    } catch (err) {
      setFormError(err.message); // e.g. json-server stopped
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="project-form" noValidate>
      <h3>Add a project</h3>

      <div className="form-group">
        <label htmlFor="project-title">Title</label>
        <input
          type="text"
          id="project-title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className={formError === 'Title is required' ? 'error' : ''}
          disabled={isSubmitting}
        />
      </div>

      <div className="form-group">
        <label htmlFor="project-description">Description</label>
        <textarea
          id="project-description"
          name="description"
          rows="3"
          value={formData.description}
          onChange={handleChange}
          disabled={isSubmitting}
        ></textarea>
      </div>

      <div className="form-group">
        <label htmlFor="project-category">Category</label>
        <select
          id="project-category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          disabled={isSubmitting}
        >
          <option value="web">Web</option>
          <option value="mobile">Mobile</option>
          <option value="data">Data</option>
        </select>
      </div>

      {formError && <p className="form-error" role="alert">{formError}</p>}

      <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
        {isSubmitting ? 'Adding...' : 'Add Project'}
      </button>
    </form>
  );
};

export default ProjectForm;
