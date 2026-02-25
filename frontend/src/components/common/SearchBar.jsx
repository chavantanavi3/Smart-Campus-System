import { useState, useEffect } from 'react'
import { FaSearch, FaTimes } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'

const SearchBar = ({ onSearch, placeholder = 'Search...', delay = 300, filters }) => {
  const [query, setQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query)
    }, delay)

    return () => clearTimeout(timer)
  }, [query, delay, onSearch])

  return (
    <div className="relative">
      <div className="relative">
        <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-12 pr-12 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <FaTimes />
          </button>
        )}
      </div>

      {filters && (
        <>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="mt-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 overflow-hidden"
              >
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  {filters}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  )
}

export default SearchBar