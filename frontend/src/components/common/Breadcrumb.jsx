import { Link } from 'react-router-dom'
import { FaChevronRight, FaHome } from 'react-icons/fa'

const Breadcrumb = ({ items }) => {
  return (
    <nav className="flex" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-3">
        <li className="inline-flex items-center">
          <Link
            to="/"
            className="inline-flex items-center text-sm text-gray-700 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400"
          >
            <FaHome className="mr-2" />
            Home
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={index}>
            <div className="flex items-center">
              <FaChevronRight className="text-gray-400 mx-2" />
              {item.to ? (
                <Link
                  to={item.to}
                  className="text-sm text-gray-700 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-sm text-gray-500 dark:text-gray-500">
                  {item.label}
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default Breadcrumb