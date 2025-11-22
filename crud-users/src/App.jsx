import { useEffect, useState } from "react";

const API_URL = "https://jsonplaceholder.typicode.com/users";
const PAGE_SIZE = 5;

function App() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [isEdit, setIsEdit] = useState(false);
  const [editId, setEditId] = useState(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================================
  // FETCH USERS
  // =========================================
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("Cannot fetch users");
        const data = await res.json();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // =========================================
  // CREATE
  // =========================================
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Create failed");

      const data = await res.json();

      setUsers((prev) => [...prev, data]);
      setForm({ name: "", email: "", phone: "" });
      setPage(1);
    } catch (err) {
      setError(err.message);
    }
  };

  // =========================================
  // START EDIT MODE
  // =========================================
  const startEdit = (u) => {
    setIsEdit(true);
    setEditId(u.id);
    setForm({ name: u.name, email: u.email, phone: u.phone });
  };

  // =========================================
  // UPDATE
  // =========================================
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Update failed");

      const data = await res.json();

      setUsers((prev) =>
        prev.map((u) => (u.id === editId ? { ...u, ...data } : u))
      );

      setIsEdit(false);
      setEditId(null);
      setForm({ name: "", email: "", phone: "" });
    } catch (err) {
      setError(err.message);
    }
  };

  // =========================================
  // DELETE
  // =========================================
  const handleDelete = async (id) => {
    if (!confirm("Delete this user?")) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");

      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  // =========================================
  // SEARCH + PAGINATION
  // =========================================
  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const paginated = filtered.slice(start, start + PAGE_SIZE);

  const submitHandler = isEdit ? handleUpdate : handleCreate;

  return (
    <div className="container">
      <h1 className="title">User Management</h1>

      {error && <div className="error">{error}</div>}

      {/* FORM */}
      <form className="card form" onSubmit={submitHandler}>
        <h2>{isEdit ? "Edit User" : "Add New User"}</h2>

        <div className="form-group">
          <label>Name</label>
          <input name="name" value={form.name} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input name="email" value={form.email} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label>Phone</label>
          <input name="phone" value={form.phone} onChange={handleChange} />
        </div>

        <div className="actions">
          <button className="btn primary">{isEdit ? "Update" : "Create"}</button>

          {isEdit && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setIsEdit(false);
                setEditId(null);
                setForm({ name: "", email: "", phone: "" });
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* SEARCH */}
      <input
        className="search"
        placeholder="Search by name..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />

      {/* TABLE */}
      <div className="card table-wrapper">
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginated.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>
                    <button className="btn small" onClick={() => startEdit(u)}>
                      Edit
                    </button>
                    <button
                      className="btn small danger"
                      onClick={() => handleDelete(u.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {paginated.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", padding: 20 }}>
                    No results
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* PAGINATION */}
      <div className="pagination">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="btn small"
        >
          Prev
        </button>

        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i}
            onClick={() => setPage(i + 1)}
            className={`btn small ${page === i + 1 ? "active" : ""}`}
          >
            {i + 1}
          </button>
        ))}

        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          className="btn small"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default App;
  