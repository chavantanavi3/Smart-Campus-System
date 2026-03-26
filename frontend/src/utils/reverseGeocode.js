export const reverseGeocode = async (lat, lng) => {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
    lat
  )}&lon=${encodeURIComponent(lng)}&zoom=18&addressdetails=1`

  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  })
  if (!res.ok) {
    throw new Error('Reverse geocoding failed')
  }
  const data = await res.json()
  const a = data?.address || {}
  const parts = [
    data?.name,
    a.house_number ? `${a.house_number} ${a.road || ''}`.trim() : a.road,
    a.neighbourhood,
    a.suburb,
    a.village,
    a.town,
    a.city,
    a.county,
    a.state,
    a.postcode,
  ].filter(Boolean)
  return parts.join(', ') || data?.display_name || ''
}
