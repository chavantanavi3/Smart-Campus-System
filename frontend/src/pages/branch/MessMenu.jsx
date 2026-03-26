import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  FaUtensils,
  FaEdit,
  FaSave,
  FaCoffee,
  FaSun,
  FaCookieBite,
  FaMoon,
  FaPlus,
  FaTrash
} from 'react-icons/fa'
import { branchAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const BranchMessMenu = () => {
  const [menu, setMenu] = useState({})
  const [loading, setLoading] = useState(true)
  const [editingDay, setEditingDay] = useState(null)
  const [focusedField, setFocusedField] = useState(null)
  const [editForm, setEditForm] = useState({
    breakfast: [],
    lunch: [],
    snacks: [],
    dinner: [],
    specialItems: [],
    cutoffTimes: {
      breakfast: '08:30',
      lunch: '12:30',
      snacks: '16:30',
      dinner: '20:30'
    }
  })

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const makeId = () =>
    (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2)
  const normalizeItem = (item) => {
    if (typeof item === 'string') {
      const match = item.match(/^(.*?)(?:\\s*(?:₹|Rs\\.?|\\?)\\s*(\\d+))?\\s*$/i)
      const name = (match?.[1] || item).trim()
      const price = match?.[2] ? Number(match[2]) : undefined
      return { id: makeId(), name, price }
    }
    if (item && typeof item === 'object') {
      const rawName = String(item.name || '').trim()
      const match = rawName.match(/^(.*?)(?:\\s*(?:₹|Rs\\.?|\\?)\\s*(\\d+))?\\s*$/i)
      const name = (match?.[1] || rawName).trim()
      const price = item.price ?? (match?.[2] ? Number(match[2]) : undefined)
      return { id: item.id || makeId(), name, price }
    }
    return { id: makeId(), name: '', price: undefined }
  }
  const normalizeMenu = (menuData) => ({
    ...menuData,
    breakfast: (menuData.breakfast || []).map(normalizeItem),
    lunch: (menuData.lunch || []).map(normalizeItem),
    snacks: (menuData.snacks || []).map(normalizeItem),
    dinner: (menuData.dinner || []).map(normalizeItem),
    specialItems: (menuData.specialItems || []).map(normalizeItem),
  })

  useEffect(() => {
    fetchMenu()
  }, [])

  useEffect(() => {
    if (!focusedField) return
    const el = document.querySelector(`[data-focus-id="${focusedField}"]`)
    if (el && document.activeElement !== el) {
      const pos = (el.value || '').length
      el.focus()
      if (el.setSelectionRange) {
        el.setSelectionRange(pos, pos)
      }
    }
  }, [editForm, focusedField])

  const fetchMenu = async () => {
    setLoading(true)
    try {
      const menuData = {}
      for (const day of days) {
        const { data } = await branchAPI.getMessMenu(day)
        const rawMenu = data.menu || {
          breakfast: [],
          lunch: [],
          snacks: [],
          dinner: [],
          specialItems: [],
          cutoffTimes: {
            breakfast: '08:30',
            lunch: '12:30',
            snacks: '16:30',
            dinner: '20:30'
          }
        }
        menuData[day] = normalizeMenu(rawMenu)
      }
      setMenu(menuData)
    } catch (error) {
      toast.error('Failed to fetch mess menu')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (day) => {
    const normalizeItems = (items) =>
      (items || []).map((item) =>
        typeof item === 'string'
          ? { id: makeId(), name: item, price: 50 }
          : { id: item?.id || makeId(), name: item?.name || '', price: item?.price ?? 50 }
      )
    setEditingDay(day)
    setEditForm({
      breakfast: normalizeItems(menu[day]?.breakfast),
      lunch: normalizeItems(menu[day]?.lunch),
      snacks: normalizeItems(menu[day]?.snacks),
      dinner: normalizeItems(menu[day]?.dinner),
      specialItems: normalizeItems(menu[day]?.specialItems),
      cutoffTimes: menu[day]?.cutoffTimes || {
        breakfast: '08:30',
        lunch: '12:30',
        snacks: '16:30',
        dinner: '20:30'
      }
    })
  }

  const handleAddItem = (mealType) => {
    setEditForm((prev) => ({
      ...prev,
      [mealType]: [...prev[mealType], { id: makeId(), name: '', price: 50 }]
    }))
  }

  const handleRemoveItem = (mealType, index) => {
    setEditForm((prev) => ({
      ...prev,
      [mealType]: prev[mealType].filter((_, i) => i !== index)
    }))
  }

  const handleItemChange = (mealType, index, field, value) => {
    setEditForm((prev) => {
      const newItems = [...prev[mealType]]
      newItems[index] = { ...newItems[index], [field]: value }
      return {
        ...prev,
        [mealType]: newItems
      }
    })
  }

  const handleSave = async () => {
    try {
      await branchAPI.updateMessMenu(editingDay, editForm)
      toast.success(`${editingDay} menu updated successfully`)
      setMenu({
        ...menu,
        [editingDay]: editForm
      })
      setEditingDay(null)
    } catch (error) {
      toast.error('Failed to update menu')
    }
  }

  const MealSection = ({ title, icon: Icon, mealType, items }) => (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Icon className="text-primary-600" />
          <h4 className="font-medium text-gray-900 dark:text-white">{title}</h4>
        </div>
        {editingDay && (
          <button
            type="button"
            onClick={() => handleAddItem(mealType)}
            className="p-1 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
          >
            <FaPlus />
          </button>
        )}
      </div>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={item.id || index} className="flex items-center space-x-2">
            {editingDay ? (
              <>
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => handleItemChange(mealType, index, 'name', e.target.value)}
                  onFocus={() => setFocusedField(`${mealType}-${item.id}-name`)}
                  data-focus-id={`${mealType}-${item.id}-name`}
                  className="flex-1 input-field text-sm py-2 leading-normal"
                  placeholder={`Enter ${title.toLowerCase()} item`}
                />
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={item.price}
                  onChange={(e) => handleItemChange(mealType, index, 'price', e.target.value)}
                  onFocus={() => setFocusedField(`${mealType}-${item.id}-price`)}
                  data-focus-id={`${mealType}-${item.id}-price`}
                  className="w-24 input-field text-sm py-2 leading-normal"
                  placeholder="Price"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveItem(mealType, index)}
                  className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <FaTrash size={12} />
                </button>
              </>
            ) : (
              <div className="flex-1 px-3 py-1.5 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300">
                {item.name} {item.price !== undefined && `Rs.${item.price}`}
              </div>
            )}
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400 italic">
            No items added yet
          </p>
        )}
      </div>
    </div>
  )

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
            <FaUtensils className="text-3xl text-primary-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mess Menu Management</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Update weekly mess menu for breakfast, lunch, snacks, and dinner
              </p>
            </div>
          </div>
        </motion.div>

        {/* Days Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {days.map((day, index) => (
            <motion.div
              key={day}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
            >
              <div className="bg-primary-600 px-6 py-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">{day}</h2>
                  {editingDay === day ? (
                    <button
                      onClick={handleSave}
                      className="p-2 bg-white text-primary-600 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <FaSave />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleEdit(day)}
                      className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
                    >
                      <FaEdit />
                    </button>
                  )}
                </div>
              </div>

              <div className="p-6">
                {editingDay === day ? (
                  <div>
                    <MealSection title="Breakfast" icon={FaCoffee} mealType="breakfast" items={editForm.breakfast} />
                    <MealSection title="Lunch" icon={FaSun} mealType="lunch" items={editForm.lunch} />
                    <MealSection title="Snacks" icon={FaCookieBite} mealType="snacks" items={editForm.snacks} />
                    <MealSection title="Dinner" icon={FaMoon} mealType="dinner" items={editForm.dinner} />

                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">Order Cutoff Times</h4>
                      <div className="grid grid-cols-2 gap-3">
                        {['breakfast','lunch','snacks','dinner'].map((mt) => (
                          <div key={mt}>
                            <label className="block text-xs text-gray-500 mb-1 capitalize">{mt}</label>
                            <input
                              type="time"
                              value={editForm.cutoffTimes?.[mt] || ''}
                              onChange={(e) =>
                                setEditForm((prev) => ({
                                  ...prev,
                                  cutoffTimes: { ...prev.cutoffTimes, [mt]: e.target.value }
                                }))
                              }
                              className="input-field text-sm py-2 leading-normal"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">Special Items</h4>
                      <div className="space-y-2">
                        {editForm.specialItems.map((item, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => {
                                setEditForm((prev) => {
                                  const newItems = [...prev.specialItems]
                                  newItems[index] = { ...newItems[index], name: e.target.value }
                                  return { ...prev, specialItems: newItems }
                                })
                              }}
                              onFocus={() => setFocusedField(`special-${item.id}-name`)}
                              data-focus-id={`special-${item.id}-name`}
                              className="flex-1 input-field text-sm py-2 leading-normal"
                              placeholder="Special item"
                            />
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={item.price}
                              onChange={(e) => {
                                setEditForm((prev) => {
                                  const newItems = [...prev.specialItems]
                                  newItems[index] = { ...newItems[index], price: e.target.value }
                                  return { ...prev, specialItems: newItems }
                                })
                              }}
                              onFocus={() => setFocusedField(`special-${item.id}-price`)}
                              data-focus-id={`special-${item.id}-price`}
                              className="w-24 input-field text-sm py-2 leading-normal"
                              placeholder="Price"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setEditForm((prev) => ({
                                  ...prev,
                                  specialItems: prev.specialItems.filter((_, i) => i !== index)
                                }))
                              }}
                              className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            >
                              <FaTrash size={12} />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                        onClick={() => setEditForm((prev) => ({
                          ...prev,
                          specialItems: [...prev.specialItems, { id: makeId(), name: '', price: 50 }]
                        }))}
                        className="w-full py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 hover:border-primary-500 hover:text-primary-600 transition-colors flex items-center justify-center space-x-2"
                      >
                          <FaPlus />
                          <span>Add Special Item</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Breakfast</p>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          {(menu[day]?.breakfast || []).map(i => i.price !== undefined ? `${i.name} Rs.${i.price}` : i.name).join(' • ') || 'No items'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Lunch</p>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          {(menu[day]?.lunch || []).map(i => i.price !== undefined ? `${i.name} Rs.${i.price}` : i.name).join(' • ') || 'No items'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Snacks</p>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          {(menu[day]?.snacks || []).map(i => i.price !== undefined ? `${i.name} Rs.${i.price}` : i.name).join(' • ') || 'No items'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Dinner</p>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          {(menu[day]?.dinner || []).map(i => i.price !== undefined ? `${i.name} Rs.${i.price}` : i.name).join(' • ') || 'No items'}
                        </p>
                      </div>
                      {menu[day]?.specialItems?.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Special</p>
                          <p className="text-sm text-primary-600 font-medium">
                            {(menu[day]?.specialItems || []).map(i => i.price !== undefined ? `${i.name} Rs.${i.price}` : i.name).join(' • ')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default BranchMessMenu



