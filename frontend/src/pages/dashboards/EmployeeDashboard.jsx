import { useEffect, useState } from "react";
import API from "../../api/axios";
import { StatCard, Panel } from "./ui";

export default function EmployeeDashboard() {
  const [tasks, setTasks] = useState([]);
  const [message, setMessage] = useState("Loading tasks...");

  useEffect(() => {
    API.get("/employees/my-tasks")
      .then(({ data }) => {
        setTasks(data.tasks);
        setMessage(data.tasks.length ? "" : "No tasks assigned yet.");
      })
      .catch((err) =>
        setMessage(err.response?.data?.message || err.message)
      );
  }, []);

  return (
    <>
      <div className="grid grid--stats">
        <StatCard label="My Tasks" value={String(tasks.length)} hint="Assigned to you" variant="green" />
      </div>

      <Panel title="My Tasks">
        {message && <p>{message}</p>}
        <ul className="list">
          {tasks.map((t) => (
            <li key={t._id}>
              <span>{t.title}<br /><small>{t.dueDate?.slice(0, 10)}</small></span>
              <span className="badge">{t.priority || t.status}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}