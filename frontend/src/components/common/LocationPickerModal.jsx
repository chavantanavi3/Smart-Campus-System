import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { motion, AnimatePresence } from 'framer-motion'

const defaultCenter = { lat: 18.5204, lng: 73.8567 }

const DefaultIcon = L.icon({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

const MapClickHandler = ({ onPick }) => {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

const MapUpdater = ({ position }) => {
  const map = useMap()
  useEffect(() => {
    if (!position) return
    map.flyTo([position.lat, position.lng], 18, { duration: 0.5 })
  }, [map, position])
  return null
}

const LocationPickerModal = ({ isOpen, onClose, onSelect, initialPosition }) => {
  const [position, setPosition] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)

  const center = useMemo(() => {
    if (position) return position
    if (initialPosition) return initialPosition
    return defaultCenter
  }, [initialPosition, position])

  useEffect(() => {
    if (!isOpen) return
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude })
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    )
  }, [isOpen])

  useEffect(() => {
    L.Marker.prototype.options.icon = DefaultIcon
  }, [])

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      return
    }
    const handle = setTimeout(async () => {
      try {
        setSearchLoading(true)
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
          searchQuery.trim()
        )}&limit=5&addressdetails=1`
        const res = await fetch(url, { headers: { Accept: 'application/json' } })
        const data = res.ok ? await res.json() : []
        setSearchResults(Array.isArray(data) ? data : [])
      } catch {
        setSearchResults([])
      } finally {
        setSearchLoading(false)
      }
    }, 400)
    return () => clearTimeout(handle)
  }, [searchQuery])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-4 w-full max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Choose Location
            </h3>
            <div className="mb-3">
              <input
                type="text"
                className="input-field"
                placeholder="Search area, landmark, college..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchLoading && (
                <div className="mt-2 text-xs text-gray-500">Searching...</div>
              )}
              {searchResults.length > 0 && (
                <div className="mt-2 max-h-40 overflow-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                  {searchResults.map((r) => (
                    <button
                      key={r.place_id}
                      type="button"
                      onClick={() => {
                        const pos = { lat: Number(r.lat), lng: Number(r.lon) }
                        setPosition(pos)
                        setSearchResults([])
                      }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      {r.display_name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="h-64 w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
              <MapContainer
                center={center}
                zoom={16}
                className="h-full w-full"
                scrollWheelZoom
              >
                <TileLayer
                  attribution="&copy; OpenStreetMap contributors"
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapClickHandler onPick={setPosition} />
                <MapUpdater position={position} />
                {position && <Marker position={position} />}
              </MapContainer>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => position && onSelect(position)}
                disabled={!position}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white disabled:opacity-50"
              >
                Use This Location
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default LocationPickerModal
