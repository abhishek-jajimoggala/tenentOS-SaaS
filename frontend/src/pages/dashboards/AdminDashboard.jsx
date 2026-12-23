import { useEffect, useState } from "react";
import API from "../../api/axios";
import { StatCard, Panel } from "./ui";

const EMPTY = { employeeId: "", title: "", description: "", deadline: "" };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [task, setTask] = useState(EMPTY);
  const [message, setMessage] = useState("");

  useEffect(() => {
    API.get("/admin/dashboard")
      .then(({ data }) => setStats(data))
      .catch((err) => setMessage(err.response?.data?.message || err.message));
  }, []);

  const handleChange = (e) =>
    setTask({ ...task, [e.target.name]: e.target.value });

  const assign = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post("/tasks/assign", {
        ...task,
        deadline: new Date(task.deadline).toISOString(),
      });
      setMessage(data.message);
      setTask(EMPTY);
    } catch (err) {
      setMessage(err.response?.data?.message || err.message);
    }
  };

  return (
    <>
      <div className="grid grid--stats">
        <StatCard label="Total Employees" value={String(stats?.totalEmployees ?? 0)} hint="All" variant="primary" />
        <StatCard label="Active Employees" value={String(stats?.activeEmployees ?? 0)} hint="Verified" variant="green" />
      </div>

      <div className="grid grid--2">
        <Panel title="Recent Employees">
          <ul className="list">
            {stats?.recentEmployees.map((e) => (
              <li key={e.employeeId + e.name}>
                <span>{e.name}<br /><small>{e.employeeId}</small></span>
                <span className="badge">{e.status}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Assign Task">
          <form onSubmit={assign}>
            <input name="employeeId" placeholder="Employee ID (EMP-0001)" value={task.employeeId} onChange={handleChange} required />
            <input name="title" placeholder="Title" value={task.title} onChange={handleChange} required />
            <input name="description" placeholder="Description" value={task.description} onChange={handleChange} required />
            <input type="datetime-local" name="deadline" value={task.deadline} onChange={handleChange} required />
            <button type="submit">Assign</button>
          </form>
          {message && <p>{message}</p>}
        </Panel>
      </div>
    </>
  );
}