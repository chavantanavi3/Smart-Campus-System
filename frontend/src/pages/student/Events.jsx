import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaCalendarAlt, 
  FaMapMarkerAlt,
  FaUsers,
  FaClock,
  FaRupeeSign,
  FaCheckCircle,
  FaTimesCircle,
  FaRegCalendarCheck,
  FaFilter,
  FaSearch
} from 'react-icons/fa'
import { studentAPI, resolveAssetUrl } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDate, formatCurrency, timeAgo } from '../../utils/helpers'

const StudentEvents = () => {
  const [events, setEvents] = useState({
    upcoming: [],
    registered: []
  })
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    type: '',
    search: ''
  })
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  useEffect(() => {
    fetchEvents()
  }, [filters])

  const fetchEvents = async () => {
    try {
      const { data } = await studentAPI.getEvents(filters)
      setEvents(data.events)
    } catch (error) {
      toast.error('Failed to fetch events')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (eventId) => {
    try {
      await studentAPI.registerEvent(eventId)
      toast.success('Successfully registered for event!')
      fetchEvents()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to register for event')
    }
  }

  const getEventTypeColor = (type) => {
    const colors = {
      cultural: 'purple',
      technical: 'blue',
      sports: 'green',
      workshop: 'yellow',
      seminar: 'orange',
      conference: 'red',
      other: 'gray'
    }
    return colors[type] || 'gray'
  }

  const getRegistrationStatus = (event) => {
    if (!event.registrationDeadline) return 'open'
    const now = new Date()
    const deadline = new Date(event.registrationDeadline)
    if (now > deadline) return 'closed'
    if (event.participants?.length >= event.maxParticipants) return 'full'
    return 'open'
  }

  const filteredEvents = {
    upcoming: events.upcoming.filter(event => {
      if (filters.type && event.type !== filters.type) return false
      if (filters.search && !event.title.toLowerCase().includes(filters.search.toLowerCase())) return false
      return true
    }),
    registered: events.registered
  }

  if (loading) return <LoadingSpinner fullScreen />

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-3">
            <FaCalendarAlt className="text-3xl text-primary-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Campus Events</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Discover and register for upcoming events
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Events</p>
            <p className="text-3xl font-bold text-primary-600">
              {events.upcoming.length + events.registered.length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Registered</p>
            <p className="text-3xl font-bold text-green-600">
              {events.registered.length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Upcoming</p>
            <p className="text-3xl font-bold text-yellow-600">
              {events.upcoming.length}
            </p>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search events..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="input-field pl-10"
              />
            </div>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="input-field"
            >
              <option value="">All Types</option>
              <option value="cultural">Cultural</option>
              <option value="technical">Technical</option>
              <option value="sports">Sports</option>
              <option value="workshop">Workshop</option>
              <option value="seminar">Seminar</option>
              <option value="conference">Conference</option>
            </select>
            <button
              onClick={() => setFilters({ type: '', search: '' })}
              className="btn-secondary flex items-center justify-center space-x-2"
            >
              <FaFilter />
              <span>Clear Filters</span>
            </button>
          </div>
        </motion.div>

        {/* My Registrations */}
        {events.registered.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mb-8"
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              My Registrations
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.registered.map((event, index) => (
                <div
                  key={event._id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
                >
                  {event.image ? (
                    <img src={resolveAssetUrl(event.image)} alt={event.title} className="w-full h-40 object-cover" />
                  ) : (
                    <div className="w-full h-40 bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center">
                      <FaCalendarAlt className="text-5xl text-white opacity-50" />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`badge badge-${getEventTypeColor(event.type)}`}>
                        {event.type}
                      </span>
                      <FaCheckCircle className="text-green-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      {event.title}
                    </h3>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <FaClock className="mr-2" />
                        <span>{formatDate(event.startDate)}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <FaMapMarkerAlt className="mr-2" />
                        <span>{event.venue}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedEvent(event)
                        setShowDetailsModal(true)
                      }}
                      className="w-full btn-secondary"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Upcoming Events */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Upcoming Events
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.upcoming.map((event, index) => {
              const status = getRegistrationStatus(event)
              return (
                <div
                  key={event._id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
                >
                  {event.image ? (
                    <img src={resolveAssetUrl(event.image)} alt={event.title} className="w-full h-40 object-cover" />
                  ) : (
                    <div className="w-full h-40 bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center">
                      <FaCalendarAlt className="text-5xl text-white opacity-50" />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`badge badge-${getEventTypeColor(event.type)}`}>
                        {event.type}
                      </span>
                      <span className={`badge badge-${
                        status === 'open' ? 'success' : status === 'full' ? 'danger' : 'warning'
                      }`}>
                        {status}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      {event.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                      {event.description}
                    </p>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <FaClock className="mr-2" />
                        <span>{formatDate(event.startDate)}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <FaMapMarkerAlt className="mr-2" />
                        <span>{event.venue}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <FaUsers className="mr-2" />
                        <span>{event.participants?.length || 0} / {event.maxParticipants || '∞'} participants</span>
                      </div>
                      {event.registrationFee > 0 && (
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                          <FaRupeeSign className="mr-2" />
                          <span>{formatCurrency(event.registrationFee)}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      {status === 'open' && (
                        <button
                          onClick={() => handleRegister(event._id)}
                          className="flex-1 btn-primary flex items-center justify-center space-x-2"
                        >
                          <FaRegCalendarCheck />
                          <span>Register</span>
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setSelectedEvent(event)
                          setShowDetailsModal(true)
                        }}
                        className={`${status === 'open' ? 'flex-1' : 'w-full'} btn-secondary`}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {filteredEvents.upcoming.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
              <FaCalendarAlt className="text-6xl text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No events found
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Check back later for upcoming events
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Event Details Modal */}
      {showDetailsModal && selectedEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {selectedEvent.image && (
              <img 
                src={resolveAssetUrl(selectedEvent.image)} 
                alt={selectedEvent.title}
                className="w-full h-64 object-cover rounded-lg mb-6"
              />
            )}
            
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {selectedEvent.title}
              </h2>
              <span className={`badge badge-${getEventTypeColor(selectedEvent.type)}`}>
                {selectedEvent.type}
              </span>
            </div>

            <div className="space-y-4">
              <p className="text-gray-700 dark:text-gray-300">
                {selectedEvent.description}
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Start Date</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {formatDate(selectedEvent.startDate, 'DD MMM YYYY, hh:mm A')}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">End Date</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {formatDate(selectedEvent.endDate, 'DD MMM YYYY, hh:mm A')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Venue</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedEvent.venue}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Organizer</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedEvent.organizer}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Participants</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedEvent.participants?.length || 0} / {selectedEvent.maxParticipants || '∞'}
                  </p>
                </div>
                {selectedEvent.registrationFee > 0 && (
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Registration Fee</p>
                    <p className="font-medium text-primary-600">
                      {formatCurrency(selectedEvent.registrationFee)}
                    </p>
                  </div>
                )}
              </div>

              {selectedEvent.registrationDeadline && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    Registration Deadline: {formatDate(selectedEvent.registrationDeadline, 'DD MMM YYYY, hh:mm A')}
                    ({timeAgo(selectedEvent.registrationDeadline)})
                  </p>
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                {getRegistrationStatus(selectedEvent) === 'open' && (
                  <button
                    onClick={() => {
                      handleRegister(selectedEvent._id)
                      setShowDetailsModal(false)
                    }}
                    className="flex-1 btn-primary"
                  >
                    Register Now
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowDetailsModal(false)
                    setSelectedEvent(null)
                  }}
                  className="flex-1 btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default StudentEvents
