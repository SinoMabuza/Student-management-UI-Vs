
import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:5243/api/Students';

async function getStudents() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error('Failed to fetch students');
  }

  return response.json();
}

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    age: ''
  });

  const [editingId, setEditingId] = useState(null);

  // Load students when the component mounts
  useEffect(() => {
    let active = true;

    const loadStudents = async () => {
      try {
        const data = await getStudents();

        if (active) {
          setStudents(data);
        }
      } catch (error) {
        if (active) {
          setError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadStudents();

    return () => {
      active = false;
    };
  }, []);

  // Handle form input changes
  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  };

  // Populate form when editing a student
  const handleEdit = (student) => {
    setEditingId(student.id);

    setFormData({
      firstName: student.firstName ?? '',
      lastName: student.lastName ?? '',
      email: student.email ?? '',
      age: student.age == null ? '' : String(student.age)
    });

    setError('');
  };

  // Reset form
  const resetForm = () => {
    setEditingId(null);

    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      age: ''
    });
  };

  // Handle adding and updating students
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...formData,
            age: Number(formData.age)
          })
        }
      );

      if (!response.ok) {
        throw new Error(
          isEditing
            ? 'Failed to update student'
            : 'Failed to create student'
        );
      }

      setStudents(await getStudents());

      resetForm();
      setError('');

    } catch (error) {
      setError(error.message);
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    resetForm();
    setError('');
  };

  // Delete student
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this student?'
    );

    if (!confirmed) return;

    try {
      setError('');

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete student');
      }

      setStudents(await getStudents());

      if (editingId === id) {
        resetForm();
      }

    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <main>
      <h1>Student Management System</h1>

      <h2>
        {editingId !== null ? 'Edit Student' : 'Add Student'}
      </h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="firstName"
          placeholder="First Name"
          value={formData.firstName}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="lastName"
          placeholder="Last Name"
          value={formData.lastName}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="age"
          placeholder="Age"
          value={formData.age}
          onChange={handleChange}
          required
        />

        <div className="actions">
          <button type="submit">
            {editingId !== null
              ? 'Update Student'
              : 'Add Student'}
          </button>

          {editingId !== null && (
            <button
              type="button"
              className="secondary-button"
              onClick={handleCancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2>Students</h2>

      {loading && <p>Loading students...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && students.length === 0 && (
        <p>No students found. Add your first student!</p>
      )}

      {!loading && students.length > 0 && (
        <ul className="student-list">
          {students.map((student) => (
            <li className="student-item" key={student.id}>
              <span>
                {student.firstName} {student.lastName} -{' '}
                {student.email} - Age: {student.age}
              </span>

              <div className="actions">
                <button
                  type="button"
                  onClick={() => handleEdit(student)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(student.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default App;
