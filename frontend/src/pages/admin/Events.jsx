import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  FaCalendarAlt, 
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaMapMarkerAlt,
  FaUsers,
  FaClock,
  FaRupeeSign,
  FaImage
} from 'react-icons/fa'
import { adminAPI, resolveAssetUrl } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDate, formatCurrency } from '../../utils/helpers'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

const AdminEvents = () => {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [isDraggingImage, setIsDraggingImage] = useState(false)
  const [imageUploading, setImageUploading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'cultural',
    startDate: new Date(),
    endDate: new Date(),
    venue: '',
    organizer: '',
    maxParticipants: '',
    registrationDeadline: new Date(),
    registrationFee: 0,
    image: ''
  })

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    setLoading(true)
    try {
      const { data } = await adminAPI.getEvents()
      setEvents(data.events)
    } catch (error) {
      toast.error('Failed to fetch events')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value, type } = e.target
    setFormData({
      ...formData,
      [name]: type === 'number' ? parseFloat(value) : value
    })
  }

  const uploadEventImage = async (file) => {
    if (!file) return
    
    // First, show a preview immediately
    const reader = new FileReader()
    reader.onload = (e) => {
      setFormData((prev) => ({ ...prev, image: e.target.result }))
      toast.success('Image selected for upload')
    }
    reader.readAsDataURL(file)
    
    // Then upload to server
    const form = new FormData()
    form.append('image', file)
    setImageUploading(true)
    try {
      const { data } = await adminAPI.uploadEventImage(form)
      setFormData((prev) => ({ ...prev, image: data.path || data.url || e.target.result }))
      toast.success('Image uploaded successfully to server')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Image upload failed, but preview is available')
      console.error('Upload error:', error)
    } finally {
      setImageUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingEvent) {
        await adminAPI.updateEvent(editingEvent._id, formData)
        toast.success('Event updated successfully')
      } else {
        await adminAPI.createEvent(formData)
        toast.success('Event created successfully')
      }
      setShowModal(false)
      setEditingEvent(null)
      setFormData({
        title: '',
        description: '',
        type: 'cultural',
        startDate: new Date(),
        endDate: new Date(),
        venue: '',
        organizer: '',
        maxParticipants: '',
        registrationDeadline: new Date(),
        registrationFee: 0,
        image: ''
      })
      fetchEvents()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed')
    }
  }

  const handleEdit = (event) => {
    setEditingEvent(event)
    setFormData({
      title: event.title,
      description: event.description,
      type: event.type,
      startDate: new Date(event.startDate),
      endDate: new Date(event.endDate),
      venue: event.venue,
      organizer: event.organizer,
      maxParticipants: event.maxParticipants || '',
      registrationDeadline: event.registrationDeadline ? new Date(event.registrationDeadline) : new Date(),
      registrationFee: event.registrationFee || 0,
      image: event.image || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await adminAPI.deleteEvent(id)
        toast.success('Event deleted successfully')
        fetchEvents()
      } catch (error) {
        toast.error('Failed to delete event')
      }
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
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Event Management</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Create and manage campus events, track registrations
              </p>
            </div>
            <button
              onClick={() => {
                setEditingEvent(null)
                setFormData({
                  title: '',
                  description: '',
                  type: 'cultural',
                  startDate: new Date(),
                  endDate: new Date(),
                  venue: '',
                  organizer: '',
                  maxParticipants: '',
                  registrationDeadline: new Date(),
                  registrationFee: 0,
                  image: ''
                })
                setShowModal(true)
              }}
              className="mt-4 md:mt-0 btn-primary flex items-center space-x-2"
            >
              <FaPlus />
              <span>Create Event</span>
            </button>
          </div>
        </motion.div>

        {/* Events Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {loading ? (
            <div className="col-span-full py-20">
              <LoadingSpinner />
            </div>
          ) : (
            events.map((event, index) => (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
              >
                {event.image ? (
                  <img 
                    src={resolveAssetUrl(event.image)} 
                    alt={event.title}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center">
                    <FaCalendarAlt className="text-6xl text-white opacity-50" />
                  </div>
                )}
                
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`badge badge-${getEventTypeColor(event.type)}`}>
                      {event.type}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(event.startDate)}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {event.title}
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                    {event.description}
                  </p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <FaMapMarkerAlt className="mr-2 flex-shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <FaClock className="mr-2 flex-shrink-0" />
                      <span>{formatDate(event.startDate)} - {formatDate(event.endDate)}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <FaUsers className="mr-2 flex-shrink-0" />
                      <span>{event.participants?.length || 0} / {event.maxParticipants || '∞'}</span>
                    </div>
                    {event.registrationFee > 0 && (
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <FaRupeeSign className="mr-2 flex-shrink-0" />
                        <span>{formatCurrency(event.registrationFee)}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => handleEdit(event)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(event._id)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <FaTrash />
                    </button>
                    <Link
                      to={`/admin/events/${event._id}`}
                      className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <FaEye />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      </div>

      {/* Create/Edit Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingEvent ? 'Edit Event' : 'Create New Event'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="4"
                  className="input-field"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Event Type *
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="cultural">Cultural</option>
                    <option value="technical">Technical</option>
                    <option value="sports">Sports</option>
                    <option value="workshop">Workshop</option>
                    <option value="seminar">Seminar</option>
                    <option value="conference">Conference</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Organizer *
                  </label>
                  <input
                    type="text"
                    name="organizer"
                    value={formData.organizer}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Start Date *
                  </label>
                  <DatePicker
                    selected={formData.startDate}
                    onChange={(date) => setFormData({ ...formData, startDate: date })}
                    showTimeSelect
                    dateFormat="MMMM d, yyyy h:mm aa"
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    End Date *
                  </label>
                  <DatePicker
                    selected={formData.endDate}
                    onChange={(date) => setFormData({ ...formData, endDate: date })}
                    showTimeSelect
                    dateFormat="MMMM d, yyyy h:mm aa"
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Venue *
                </label>
                <input
                  type="text"
                  name="venue"
                  value={formData.venue}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Registration Deadline
                  </label>
                  <DatePicker
                    selected={formData.registrationDeadline}
                    onChange={(date) => setFormData({ ...formData, registrationDeadline: date })}
                    showTimeSelect
                    dateFormat="MMMM d, yyyy h:mm aa"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Max Participants
                  </label>
                  <input
                    type="number"
                    name="maxParticipants"
                    value={formData.maxParticipants}
                    onChange={handleInputChange}
                    className="input-field"
                    min="1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Registration Fee (₹)
                  </label>
                  <input
                    type="number"
                    name="registrationFee"
                    value={formData.registrationFee}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Event Image
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault()
                      setIsDraggingImage(true)
                    }}
                    onDragLeave={() => setIsDraggingImage(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setIsDraggingImage(false)
                      const file = e.dataTransfer.files?.[0]
                      if (file) {
                        uploadEventImage(file)
                      }
                    }}
                    className={`rounded-lg border-2 border-dashed p-4 text-center transition-colors ${
                      isDraggingImage
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <FaImage className="mx-auto mb-2 text-gray-500" />
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Drag and drop image here or choose from folder
                    </p>
                    <label className="mt-3 inline-flex cursor-pointer items-center rounded-lg bg-primary-600 px-3 py-2 text-sm text-white hover:bg-primary-700">
                      Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => uploadEventImage(e.target.files?.[0])}
                      />
                    </label>
                    {imageUploading && (
                      <p className="mt-2 text-xs text-primary-600">Uploading...</p>
                    )}
                    {formData.image && (
                      <div className="mt-3">
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Image Preview:</p>
                        <img
                          src={formData.image.startsWith('data:') ? formData.image : resolveAssetUrl(formData.image)}
                          alt="Event preview"
                          className="mx-auto h-28 w-auto rounded-lg border border-gray-200 object-cover"
                          onError={(e) => {
                            console.log('Image failed to load:', formData.image);
                            e.target.style.display = 'none';
                          }}
                          onLoad={() => {
                            console.log('Image loaded successfully:', formData.image);
                          }}
                        />
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 truncate">{formData.image}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  {editingEvent ? 'Update Event' : 'Create Event'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default AdminEvents
