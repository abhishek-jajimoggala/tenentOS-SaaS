import { useEffect, useState } from "react";
import API, { errorText } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export function Records({ type, title }) {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ title: "", detail: "" });
  const [error, setError] = useState("");
  const boss = user.role !== "employee";
  const canAdd = boss || type === "attendance" || type === "leave";
  const load = () => API.get(`/records/${type}`).then((r) => setRows(r.data)).catch((e) => setError(errorText(e)));
  useEffect(() => { load(); }, [type]);
  const run = (request) => request.then(load).catch((e) => setError(errorText(e)));

  return (
    <section className="page">
      <h2>{title}</h2>
      {canAdd && (
        <form onSubmit={(e) => { e.preventDefault(); run(API.post(`/records/${type}`, form)); setForm({ title: "", detail: "" }); }}>
          <input required placeholder={type === "attendance" ? "Date and Present / Absent" : type === "leave" ? "Leave dates" : "Title"}
            value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input placeholder="Details" value={form.detail} onChange={(e) => setForm({ ...form, detail: e.target.value })} />
          <button>Add</button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      <table>
        <thead><tr><th>Title</th><th>Details</th><th>Added by</th><th>Status</th>{boss && <th>Actions</th>}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r._id}>
              <td>{r.title}</td><td>{r.detail}</td><td>{r.ownerName}</td><td>{r.status}</td>
              {boss && <td>
                <button onClick={() => run(API.patch(`/records/${type}/${r._id}`, { status: type === "leave" || type === "attendance" ? "Approved" : "Done" }))}>
                  {type === "leave" || type === "attendance" ? "Approve" : "Done"}</button>
                <button onClick={() => run(API.delete(`/records/${type}/${r._id}`))}>Delete</button>
              </td>}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p>Nothing here yet.</p>}
    </section>
  );
}

export function People({ title }) {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const load = () => API.get("/users").then((r) => setRows(r.data));
  useEffect(() => { load(); }, []);
  return (
    <section className="page">
      <h2>{title}</h2>
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
        <tbody>{rows.map((u) => (
          <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>
            {title === "Users & Roles" && u.id !== user.id
              ? <select value={u.role} onChange={(e) => API.patch(`/users/${u.id}`, { role: e.target.value }).then(load)}>
                  <option value="admin">admin</option><option value="manager">manager</option><option value="employee">employee</option>
                </select>
              : u.role}
          </td></tr>
        ))}</tbody>
      </table>
    </section>
  );
}

export function Reports() {
  const { user } = useAuth();
  const [counts, setCounts] = useState([]);
  useEffect(() => {
    Promise.all(["projects", "tasks", "attendance", "leave"].map((t) =>
      API.get(`/records/${t}`).then((r) => [t, r.data.length]))).then(setCounts);
  }, []);
  return (
    <section className="page">
      <h2>{user.role === "employee" ? "My reports" : "Company reports"}</h2>
      <table><tbody>{counts.map(([t, n]) => <tr key={t}><td>{t}</td><td>{n}</td></tr>)}</tbody></table>
    </section>
  );
}

export function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || "", photo: user.photo || "" });
  const [message, setMessage] = useState("");

  const pick = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 1024 * 1024) return setMessage("Choose an image under 1 MB.");
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, photo: reader.result }));
    reader.readAsDataURL(file);
  };
  const save = async (e) => {
    e.preventDefault();
    try { updateUser((await API.put("/profile", form)).data); setMessage("Profile saved."); }
    catch (err) { setMessage(errorText(err)); }
  };

  return (
    <section className="page">
      <h2>My profile</h2>
      <form className="profile-form" onSubmit={save}>
        {form.photo && <img src={form.photo} alt="Profile preview" />}
        <label>Upload image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} /></label>
        <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        <p>{user.email} ({user.role})</p>
        <button>Save changes</button>
        {message && <p role="status">{message}</p>}
      </form>
    </section>
  );
}