// frontend/src/components/student/SOSButton.jsx
import { useState } from 'react'
import { FaExclamationTriangle } from 'react-icons/fa'
import { studentAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import LocationPickerModal from '../common/LocationPickerModal'
import { reverseGeocode } from '../../utils/reverseGeocode'

const SOSButton = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [pickedLocation, setPickedLocation] = useState(null)
  const [formData, setFormData] = useState({
    alertType: 'emergency',
    description: '',
    address: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (pickedLocation) {
        await studentAPI.triggerSOS({
          latitude: pickedLocation.lat,
          longitude: pickedLocation.lng,
          ...formData
        })
        toast.success('SOS alert sent! Help is on the way.')
        setIsOpen(false)
        setFormData({
          alertType: 'emergency',
          description: '',
          address: ''
        })
        setPickedLocation(null)
      } else if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            await studentAPI.triggerSOS({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              ...formData
            })
            toast.success('SOS alert sent! Help is on the way.')
            setIsOpen(false)
            setFormData({
              alertType: 'emergency',
              description: '',
              address: ''
            })
            setPickedLocation(null)
          },
          () => {
            toast.error('Please enable location services for SOS alerts')
          }
        )
      } else {
        toast.error('Geolocation is not supported by your browser')
      }
    } catch (error) {
      toast.error('Failed to send SOS alert')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center space-x-2 animate-pulse"
      >
        <FaExclamationTriangle className="text-xl" />
        <span className="font-semibold">SOS Emergency</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center space-x-3 text-red-600 mb-4">
                <FaExclamationTriangle className="text-3xl" />
                <h2 className="text-xl font-bold">Emergency SOS Alert</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Alert Type
                  </label>
                  <select
                    value={formData.alertType}
                    onChange={(e) => setFormData({ ...formData, alertType: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="emergency">Emergency</option>
                    <option value="medical">Medical Emergency</option>
                    <option value="harassment">Harassment</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field"
                    rows="3"
                    placeholder="Describe your emergency..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Your Location
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    className="input-field cursor-pointer"
                    placeholder="Enter your current location"
                    readOnly
                    onClick={() => setMapOpen(true)}
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-red-500 text-white py-2.5 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Sending...' : 'Send SOS'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-2.5 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <LocationPickerModal
        isOpen={mapOpen}
        onClose={() => setMapOpen(false)}
        initialPosition={pickedLocation}
        onSelect={(pos) => {
          setPickedLocation(pos)
          reverseGeocode(pos.lat, pos.lng)
            .then((address) => {
              setFormData((prev) => ({
                ...prev,
                address: address || prev.address
              }))
            })
            .catch(() => {})
          setMapOpen(false)
        }}
      />
    </>
  )
}

export default SOSButton
