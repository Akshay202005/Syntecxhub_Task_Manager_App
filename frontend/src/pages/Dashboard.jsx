import { useCallback, useEffect, useState } from "react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import TaskForm from "../components/TaskForm";
import TaskItem from "../components/TaskItem";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "in-progress", label: "In progress" },
  { key: "completed", label: "Completed" },
];

const Dashboard = () => {
  const { user, logout } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // One function that loads the list. Reused after every change.
  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await API.get("/tasks");
      setTasks(Array.isArray(data) ? data : []); // never store a non-array
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load tasks");
    }
  }, []);

  // initial load
  useEffect(() => {
    fetchTasks().finally(() => setLoading(false));
  }, [fetchTasks]);

  // CREATE
  const addTask = async (title) => {
    await API.post("/tasks", { title }); // throws on failure, TaskForm shows the error
    await fetchTasks();
  };

  // UPDATE
  const updateStatus = async (id, status) => {
    try {
      await API.put(`/tasks/${id}`, { status });
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update task");
    }
  };

  // DELETE
  const deleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete task");
    }
  };

  // derived values: calculated from state, not stored in state
  const visibleTasks = tasks.filter((t) => filter === "all" || t.status === filter);
  const doneCount = tasks.filter((t) => t.status === "completed").length;

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Top bar */}
      <header className="bg-white shadow-sm">
        <div className="max-w-2xl mx-auto flex items-center justify-between px-4 py-3">
          <span className="font-semibold text-indigo-600">TaskFlow</span>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">Hi, {user.name}</span>
            <button
              onClick={logout}
              className="text-sm px-3 py-1 border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow p-5">
          <h1 className="text-xl font-semibold text-slate-800">My tasks</h1>
          <p className="text-sm text-slate-500 mb-4">
            {doneCount} of {tasks.length} completed
          </p>

          <TaskForm onAdd={addTask} />

          {/* Filter chips */}
          <div className="flex flex-wrap gap-2 mb-3">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`text-xs px-3 py-1 rounded-full border ${
                  filter === f.key
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "border-slate-300 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded px-3 py-2 mb-3">{error}</p>
          )}

          {loading ? (
            <p className="text-sm text-slate-500 text-center py-6">Loading tasks...</p>
          ) : visibleTasks.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-6">
              No tasks here. Add one above.
            </p>
          ) : (
            <ul>
              {visibleTasks.map((task) => (
                <TaskItem
                  key={task._id}
                  task={task}
                  onUpdate={updateStatus}
                  onDelete={deleteTask}
                />
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;