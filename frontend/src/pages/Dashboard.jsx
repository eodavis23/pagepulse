import { useState, useEffect, useRef } from 'react'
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

  function handleUpdateLog(logId, updates) {
    api.updateReadingLog(logId, updates).then((updated) => {
      setLogs(logs.map((l) => (l.id === logId ? updated : l)))
    })
  }

  function handleDeleteLog(logId) {
    api.deleteReadingLog(logId).then(() => {
      setLogs(logs.filter((l) => l.id !== logId))
    })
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
              <BookCard key={log.id} log={log} onUpdate={handleUpdateLog} onDelete={handleDeleteLog} />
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
              <BookCard key={log.id} log={log} onUpdate={handleUpdateLog} onDelete={handleDeleteLog} />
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
              <BookCard key={log.id} log={log} onUpdate={handleUpdateLog} onDelete={handleDeleteLog} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function BookCard({ log, onUpdate, onDelete }) {
  const { book } = log
  const [pageInput, setPageInput] = useState(String(log.current_page || 0))
  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!showMenu) return
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showMenu])

  const progress = book.page_count
    ? Math.round((log.current_page / book.page_count) * 100)
    : 0

  function handlePageSubmit(e) {
    e.preventDefault()
    const page = Math.min(Math.max(0, parseInt(pageInput) || 0), book.page_count || 9999)
    setPageInput(String(page))
    const updates = { current_page: page }
    if (book.page_count && page >= book.page_count) {
      updates.status = 'finished'
    }
    onUpdate(log.id, updates)
  }

  function handleStatusChange(newStatus) {
    setShowMenu(false)
    onUpdate(log.id, { status: newStatus })
  }

  return (
    <div className="relative flex gap-4 p-4 bg-white rounded-lg shadow-sm border">
      {book.cover_url ? (
        <img src={book.cover_url} alt={book.title} className="w-16 h-24 object-cover rounded" />
      ) : (
        <div className="w-16 h-24 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">
          No cover
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <h3 className="font-medium truncate">{book.title}</h3>
            <p className="text-sm text-gray-500 truncate">{book.author}</p>
          </div>
          <div className="relative ml-2" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="text-gray-400 hover:text-gray-600 text-lg leading-none"
            >
              ...
            </button>
            {showMenu && (
              <div className="absolute right-0 top-6 bg-white border rounded-lg shadow-lg py-1 z-10 w-40">
                {log.status !== 'reading' && (
                  <button onClick={() => handleStatusChange('reading')} className="block w-full text-left px-3 py-1.5 text-sm hover:bg-gray-100">
                    Mark as Reading
                  </button>
                )}
                {log.status !== 'want_to_read' && (
                  <button onClick={() => handleStatusChange('want_to_read')} className="block w-full text-left px-3 py-1.5 text-sm hover:bg-gray-100">
                    Want to Read
                  </button>
                )}
                {log.status !== 'finished' && (
                  <button onClick={() => handleStatusChange('finished')} className="block w-full text-left px-3 py-1.5 text-sm hover:bg-gray-100">
                    Mark as Finished
                  </button>
                )}
                <hr className="my-1" />
                <button onClick={() => onDelete(log.id)} className="block w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-red-50">
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-gray-400 mt-1 capitalize">{log.format}</p>

        {log.status === 'reading' && (
          <div className="mt-2">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <form onSubmit={handlePageSubmit} className="flex items-center gap-2 mt-2">
              <span className="text-xs text-gray-500">Page</span>
              <input
                type="number"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                className="w-16 px-2 py-0.5 text-xs border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                min="0"
                max={book.page_count || undefined}
              />
              {book.page_count && (
                <span className="text-xs text-gray-400">/ {book.page_count}</span>
              )}
              <button
                type="submit"
                className="px-2 py-0.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Update
              </button>
            </form>
          </div>
        )}

        {log.status === 'finished' && log.rating && (
          <p className="text-sm mt-1">{'★'.repeat(log.rating)}{'☆'.repeat(5 - log.rating)}</p>
        )}

        {log.status === 'finished' && !log.rating && (
          <RatingInput logId={log.id} onUpdate={onUpdate} />
        )}
      </div>
    </div>
  )
}

function RatingInput({ logId, onUpdate }) {
  const [hovered, setHovered] = useState(0)
  const [rating, setRating] = useState(0)

  function handleRate(value) {
    setRating(value)
    onUpdate(logId, { rating: value })
  }

  return (
    <div className="mt-2">
      <p className="text-xs text-gray-400 mb-1">Rate this book:</p>
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => handleRate(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            className="text-lg leading-none"
          >
            {star <= (hovered || rating) ? '★' : '☆'}
          </button>
        ))}
      </div>
    </div>
  )
}
