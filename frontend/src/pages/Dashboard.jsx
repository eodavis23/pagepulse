import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api'

export default function Dashboard() {
  const [logs, setLogs] = useState([])
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.getMe().then(setUser).catch(() => navigate('/login'))
    api.getReadingLogs().then(setLogs).catch(() => {})
  }, [navigate])

  const currentlyReading = logs.filter((l) => l.status === 'reading')
  const finished = logs.filter((l) => l.status === 'finished')
  const wantToRead = logs.filter((l) => l.status === 'want_to_read')

  function handleLogout() {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">PagePulse</h1>
          {user && <p className="text-gray-500">Welcome back, {user.display_name}</p>}
        </div>
        <div className="flex gap-3">
          <Link
            to="/add-book"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            + Add Book
          </Link>
          <button
            onClick={handleLogout}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
          >
            Log Out
          </button>
        </div>
      </header>

      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Currently Reading ({currentlyReading.length})</h2>
        {currentlyReading.length === 0 ? (
          <p className="text-gray-400">No books in progress. <Link to="/add-book" className="text-blue-600">Add one!</Link></p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentlyReading.map((log) => (
              <BookCard key={log.id} log={log} />
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Want to Read ({wantToRead.length})</h2>
        {wantToRead.length === 0 ? (
          <p className="text-gray-400">Your wishlist is empty.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {wantToRead.map((log) => (
              <BookCard key={log.id} log={log} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Finished ({finished.length})</h2>
        {finished.length === 0 ? (
          <p className="text-gray-400">No finished books yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {finished.map((log) => (
              <BookCard key={log.id} log={log} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function BookCard({ log }) {
  const { book } = log
  const progress = book.page_count
    ? Math.round((log.current_page / book.page_count) * 100)
    : 0

  return (
    <div className="flex gap-4 p-4 bg-white rounded-lg shadow-sm border">
      {book.cover_url ? (
        <img src={book.cover_url} alt={book.title} className="w-16 h-24 object-cover rounded" />
      ) : (
        <div className="w-16 h-24 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">
          No cover
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h3 className="font-medium truncate">{book.title}</h3>
        <p className="text-sm text-gray-500 truncate">{book.author}</p>
        <p className="text-xs text-gray-400 mt-1 capitalize">{log.format}</p>
        {log.status === 'reading' && (
          <div className="mt-2">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">{progress}% complete</p>
          </div>
        )}
        {log.status === 'finished' && log.rating && (
          <p className="text-sm mt-1">{'★'.repeat(log.rating)}{'☆'.repeat(5 - log.rating)}</p>
        )}
      </div>
    </div>
  )
}
