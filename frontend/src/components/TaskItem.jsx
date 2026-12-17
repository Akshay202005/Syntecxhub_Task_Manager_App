import { useEffect, useRef, useState } from "react";

const STATUSES = [
  { value: "pending", label: "Pending", badge: "bg-slate-100 text-slate-700", dot: "bg-slate-400" },
  { value: "in-progress", label: "In progress", badge: "bg-amber-100 text-amber-700", dot: "bg-amber-500" },
  { value: "completed", label: "Completed", badge: "bg-green-100 text-green-700", dot: "bg-green-500" },
];

const TaskItem = ({ task, onUpdate, onDelete }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  // fall back to the first option if status is missing, so we never crash
  const current = STATUSES.find((s) => s.value === task.status) || STATUSES[0];

  // close the menu on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    // cleanup: remove listeners when the component unmounts
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const choose = (value) => {
    setOpen(false);
    if (value !== task.status) {
      onUpdate(task._id, value);
    }
  };

  return (
    <li className="flex items-center gap-3 py-3 border-t border-slate-200 first:border-t-0">
      <span
        className={`flex-1 min-w-0 truncate ${
          task.status === "completed" ? "line-through text-slate-400" : "text-slate-800"
        }`}
      >
        {task.title}
      </span>

      {/* Status dropdown */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className={`flex items-center gap-1.5 text-xs px-3 py-1 rounded-full ${current.badge}`}
        >
          <span className={`w-2 h-2 rounded-full ${current.dot}`} />
          {current.label}
          <span className={`transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
        </button>

        {open && (
          <ul
            role="listbox"
            className="absolute right-0 mt-2 w-40 bg-white border border-slate-200 rounded-lg shadow-lg z-10 py-1"
          >
            {STATUSES.map((s) => (
              <li key={s.value}>
                <button
                  role="option"
                  aria-selected={s.value === task.status}
                  onClick={() => choose(s.value)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-left text-slate-700 hover:bg-slate-50"
                >
                  <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                  <span className="flex-1">{s.label}</span>
                  {s.value === task.status && <span className="text-indigo-600">✓</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        onClick={() => onDelete(task._id)}
        aria-label={`Delete ${task.title}`}
        className="text-sm text-red-500 hover:text-red-700"
      >
        Delete
      </button>
    </li>
  );
};

export default TaskItem;