import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api'

export default function AddBook() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    setSearching(true)
    setError('')
    try {
      const data = await api.searchBooks(query)
      setResults(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setSearching(false)
    }
  }

  async function handleAdd(book, status) {
    try {
      const created = await api.createBook(book)
      await api.createReadingLog({ book_id: created.id, status })
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/" className="text-blue-600 hover:underline">&larr; Back</Link>
        <h1 className="text-2xl font-bold">Add a Book</h1>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Search by title or author..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={searching}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
        >
          {searching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <div className="space-y-4">
        {results.map((book) => (
          <div key={book.google_books_id} className="flex gap-4 p-4 bg-white rounded-lg shadow-sm border">
            {book.cover_url ? (
              <img src={book.cover_url} alt={book.title} className="w-16 h-24 object-cover rounded" />
            ) : (
              <div className="w-16 h-24 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">
                No cover
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-medium">{book.title}</h3>
              <p className="text-sm text-gray-500">{book.author}</p>
              {book.page_count && <p className="text-xs text-gray-400">{book.page_count} pages</p>}
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => handleAdd(book, 'reading')}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Reading
                </button>
                <button
                  onClick={() => handleAdd(book, 'want_to_read')}
                  className="px-3 py-1 text-sm border border-blue-600 text-blue-600 rounded hover:bg-blue-50"
                >
                  Want to Read
                </button>
                <button
                  onClick={() => handleAdd(book, 'finished')}
                  className="px-3 py-1 text-sm border border-gray-300 text-gray-600 rounded hover:bg-gray-50"
                >
                  Finished
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
