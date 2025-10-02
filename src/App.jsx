import { createClient } from '@supabase/supabase-js'
import { useState, useEffect } from 'react'
import toast, { Toaster } from 'react-hot-toast'


const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);


function App() {
  const [todos, setTodos] = useState([])
  const [newTodo, setNewTodo] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false) // loader state

  // Fetch todos
  async function fetchTodos() {
    setLoading(true)
    let { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('id', { ascending: true })

    if (error) {
      toast.error("⚠️ Error fetching todos!")
      console.log(error)
    } else {
      setTodos(data)
    }
    setLoading(false)
  }

  // Add todo
  async function addTodo() {
    if (newTodo.trim() === '') {
      toast.error("⚠️ Please enter a task before adding!")
      return
    }
    setLoading(true)
    let { error } = await supabase.from('todos').insert([{ Task: newTodo }])

    if (error) {
      toast.error("⚠️ Error adding todo!")
      console.log(error)
    } else {
      toast.success("✅ Todo added successfully!")
      setNewTodo('')
      fetchTodos()
    }
    setLoading(false)
  }

  // Delete todo
  async function deleteTodo(id) {
    setLoading(true)
    let { error } = await supabase.from('todos').delete().eq('id', id)

    if (error) {
      toast.error("⚠️ Error deleting todo!")
      console.log(error)
    } else {
      toast.success("🗑️ Todo deleted successfully!")
      fetchTodos()
    }
    setLoading(false)
  }

  // Start editing
  function startEditing(todo) {
    setEditingId(todo.id)
    setNewTodo(todo.Task)
  }

  // Save edit
  async function edit() {
    if (newTodo.trim() === '') return
    setLoading(true)
    let { error } = await supabase.from('todos').update({ Task: newTodo }).eq('id', editingId)

    if (error) {
      toast.error("⚠️ Error updating todo!")
      console.log(error)
    } else {
      toast.success("📝 Todo updated successfully!")
      setNewTodo('')
      setEditingId(null)
      fetchTodos()
    }
    setLoading(false)
  }

  async function clearAll() {
    setLoading(true)
    let { error } = await supabase
    .from('todos')
    .delete()
    .neq('id', 0)

    if (error) {
      toast.error("⚠️ Error clearing todos!")
      console.log(error)
    } else {
      toast.success("🗑️ All todos cleared!")
      fetchTodos()
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchTodos()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <Toaster position="top-right" reverseOrder={false} />
      <div className="bg-white shadow-lg rounded-xl p-6 w-full max-w-md relative">
        <h1 className="text-2xl font-bold text-center text-blue-600 mb-6">
          Todo List with Supabase
        </h1>

        {/* Loader */}
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 rounded-xl">
            <div className="w-10 h-10 border-4 border-blue-500 border-dashed rounded-full animate-spin"></div>
          </div>
        )}

        <div className="flex mb-6">
          <input
            type="text"
            placeholder="Enter todo..."
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            className="flex-1 p-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          {editingId ? (
            <button
              onClick={edit}
              className="px-4 py-2 bg-green-500 text-white rounded-r-lg hover:bg-green-600 transition"
            >
              📝 Update
            </button>
          ) : (
            <button
              onClick={addTodo}
              className="px-4 py-2 bg-blue-500 text-white rounded-r-lg hover:bg-blue-600 transition"
            >
              ➕ Add
            </button>
          )}
        </div>

        {/* Todos List */}
        <ul className="space-y-3">
          {todos.map((todo) => (
            <li
              key={todo.id}
              className="flex items-center justify-between bg-gray-50 p-3 rounded-lg shadow-sm"
            >
              <span className="text-gray-700">{todo.Task}</span>
              <div className="space-x-2">
                <button
                  onClick={() => startEditing(todo)}
                  className="px-3 py-1 text-sm bg-yellow-400 text-white rounded hover:bg-yellow-500 transition"
                >
                  📝 Edit
                </button>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition"
                >
                  🗑️ Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
        {todos.length >= 3 && (
          <button
            onClick={clearAll}
            className="mt-6 w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            🚮 Clear All
          </button>
        )}
      </div>
    </div>
  )
}

export default App
