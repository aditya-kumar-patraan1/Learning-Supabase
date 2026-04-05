import { useEffect, useState } from "react";
import { supabase } from "./supabase-client.js";

export default function TaskManager() {
  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: "Sample Task",
      description: "Sample task description goes here.",
    },
    {
      id: 2,
      title: "Another Task",
      description: "Another example description.",
    },
  ]);

  const updateTask = async () => {
  if (!title || !description) return;

  // 👉 abhi local update (UI ke liye)
  const updatedTasks = tasks.map((t) =>
    t.id === editId ? { ...t, title, description } : t
  );

  setTasks(updatedTasks);

  // reset
  setIsOpenEdit(false);
  setEditId(null);
  setTitle("");
  setDescription("");

  const {data,error} = await supabase.from("tasks").update({title,description}).eq("id",editId);
  if(error){
    console.error("Error updating task:", error);
  } else {
    fetchTasks();
  } 

  

};

  const [isOpenEdit, setIsOpenEdit] = useState(false);
  const [editId, setEditId] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleEditClick = (task) => {
    setIsOpenEdit(true);
    setEditId(task.id);
    setTitle(task.title);
    setDescription(task.description);
  };

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Error fetching tasks:", error);
    } else {
      setTasks(data);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ➕ Add task
  const addTask = async () => {
    if (!title || !description) return;

    const newTask = {
      id: Date.now(),
      title,
      description,
    };

    const { data } = await supabase
      .from("tasks")
      .insert({ title, description })
      .select()
      .single();
    // console.log(data);
    setTasks([newTask, ...tasks]);
    setTitle("");

    const updateTask = async () => {
      if (!title || !description) return;

      // 👉 abhi local update (UI ke liye)
      const updatedTasks = tasks.map((t) =>
        t.id === editId ? { ...t, title, description } : t,
      );

      setTasks(updatedTasks);

      // reset
      setIsOpenEdit(false);
      setEditId(null);
      setTitle("");
      setDescription("");

      // 👉 yaha baad me supabase update laga dena
    };
    setDescription("");
  };

  // ❌ Delete task
  const deleteTask = async (id) => {
    const { data, error } = await supabase.from("tasks").delete().eq("id", id);

    if (error) {
      console.error("Error deleting task:", error);
    } else {
      setTasks(tasks.filter((t) => t.id !== id));
    }
    fetchTasks();
  };

  return (
    <div className="min-h-screen bg-gray-900 flex justify-center items-center p-4">
      <div className="bg-white w-full max-w-lg p-6 rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold text-center mb-4">Task Manager</h1>

        {/* Input Fields */}
        <input
          type="text"
          placeholder="Task Title"
          className="w-full border border-gray-300 p-2 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Task Description"
          className="w-full border border-gray-300 p-2 rounded mb-3 h-24 focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* Add Button */}
        <button
          onClick={isOpenEdit ? updateTask : addTask}
          className="w-full bg-blue-600 text-white py-2 rounded mb-4 hover:bg-blue-700 transition"
        >
          {isOpenEdit ? "Update Task" : "Add Task"}
        </button>

        {/* Task List */}
        <div className="space-y-3 max-h-60 overflow-y-auto">
          {tasks.map((task) => (
            <div key={task.id} className="bg-gray-100 p-3 rounded shadow-sm">
              <h2 className="font-semibold">{task.title}</h2>
              <p className="text-sm text-gray-600">{task.description}</p>

              <div className="flex justify-end gap-2 mt-2">
                <button
                  onClick={() => handleEditClick(task)}
                  className="bg-yellow-400 text-white px-3 py-1 rounded text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
