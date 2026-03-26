import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaCalendarAlt, 
  FaPaperPlane,
  FaCheckCircle,
  FaTimesCircle,
  FaClock as FaClockIcon
} from 'react-icons/fa'
import { teacherAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { formatDate } from '../../utils/helpers'

const TeacherLeaveRequest = () => {

  const [loading, setLoading] = useState(false)
  const [leaveHistory, setLeaveHistory] = useState([])

  const [formData, setFormData] = useState({
    startDate: new Date(),
    endDate: new Date(),
    reason: '',
    type: 'sick'
  })

  useEffect(() => {
    loadLocalLeaves()
    fetchLeaveHistory()
  }, [])

  // Load from localStorage first
  const loadLocalLeaves = () => {
    const localLeaves = JSON.parse(localStorage.getItem("teacherLeaves")) || []
    if(localLeaves.length > 0){
      setLeaveHistory(localLeaves)
    }
  }

  // Fetch from backend and merge
  const fetchLeaveHistory = async () => {

    try {

      const { data } = await teacherAPI.getLeaveHistory()

      const backendLeaves = data.leaves || []
      const localLeaves = JSON.parse(localStorage.getItem("teacherLeaves")) || []

      const combined = [...localLeaves, ...backendLeaves]

      setLeaveHistory(combined)

    } catch (error) {

      console.log("Backend failed, using local leaves")

      const localLeaves = JSON.parse(localStorage.getItem("teacherLeaves")) || []
      setLeaveHistory(localLeaves)

    }

  }

  const handleInputChange = (e) => {

    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value
    })

  }

  const handleSubmit = async (e) => {

    e.preventDefault()

    setLoading(true)

    try {

      await teacherAPI.submitLeave(formData)

      // create leave object for local storage
      const newLeave = {
        ...formData,
        _id: Date.now().toString(),
        status: "pending",
        createdAt: new Date()
      }

      const existing = JSON.parse(localStorage.getItem("teacherLeaves")) || []

      const updated = [newLeave, ...existing]

      localStorage.setItem("teacherLeaves", JSON.stringify(updated))

      setLeaveHistory(updated)

      toast.success("Leave request submitted successfully")

      setFormData({
        startDate: new Date(),
        endDate: new Date(),
        reason: '',
        type: 'sick'
      })

      fetchLeaveHistory()

    } catch (error) {

      toast.error(error.response?.data?.message || "Failed to submit leave request")

    } finally {

      setLoading(false)

    }

  }

  const getStatusIcon = (status) => {

    switch(status){

      case "approved":
        return <FaCheckCircle className="text-green-600"/>

      case "rejected":
        return <FaTimesCircle className="text-red-600"/>

      default:
        return <FaClockIcon className="text-yellow-600"/>

    }

  }

  const getStatusColor = (status) => {

    switch(status){

      case "approved":
        return "green"

      case "rejected":
        return "red"

      default:
        return "yellow"

    }

  }

  return (

<div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">

<div className="max-w-7xl mx-auto">

<motion.div
initial={{opacity:0,y:20}}
animate={{opacity:1,y:0}}
className="mb-8"
>

<h1 className="text-3xl font-bold text-gray-900 dark:text-white">
Leave Request
</h1>

<p className="text-gray-600 dark:text-gray-400 mt-2">
Submit leave requests and track status
</p>

</motion.div>

<div className="grid lg:grid-cols-2 gap-8">

{/* Leave Form */}

<div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">

<h2 className="text-xl font-semibold mb-6">
New Leave Request
</h2>

<form onSubmit={handleSubmit} className="space-y-4">

<select
name="type"
value={formData.type}
onChange={handleInputChange}
className="input-field"
>

<option value="sick">Sick Leave</option>
<option value="casual">Casual Leave</option>
<option value="earned">Earned Leave</option>
<option value="emergency">Emergency Leave</option>
<option value="other">Other</option>

</select>

<div className="grid grid-cols-2 gap-4">

<DatePicker
selected={formData.startDate}
onChange={(date)=>setFormData({...formData,startDate:date})}
dateFormat="MMMM d, yyyy"
className="input-field"
/>

<DatePicker
selected={formData.endDate}
onChange={(date)=>setFormData({...formData,endDate:date})}
dateFormat="MMMM d, yyyy"
className="input-field"
/>

</div>

<textarea
name="reason"
value={formData.reason}
onChange={handleInputChange}
rows="4"
className="input-field"
placeholder="Reason for leave"
required
/>

<button
type="submit"
disabled={loading}
className="w-full btn-primary flex items-center justify-center space-x-2 py-3"
>

{loading ? (
<LoadingSpinner size="sm"/>
) : (
<>
<FaPaperPlane/>
<span>Submit Request</span>
</>
)}

</button>

</form>

</div>

{/* Leave History */}

<div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">

<h2 className="text-xl font-semibold mb-6">
Leave History
</h2>

<div className="space-y-4">

{leaveHistory.length > 0 ? (

leaveHistory.map((leave)=>(
<div
key={leave._id}
className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
>

<div className="flex justify-between mb-2">

<div className="flex items-center space-x-2">

<FaCalendarAlt className="text-primary-600"/>

<span className="font-medium">
{leave.type} Leave
</span>

</div>

<div className="flex items-center space-x-1">

{getStatusIcon(leave.status)}

<span className={`badge badge-${getStatusColor(leave.status)}`}>
{leave.status}
</span>

</div>

</div>

<p className="text-sm text-gray-600 mb-2">

{formatDate(leave.startDate)} - {formatDate(leave.endDate)}

</p>

<p className="text-sm text-gray-600">
{leave.reason}
</p>

</div>
))

) : (

<div className="text-center py-8">

<FaCalendarAlt className="text-4xl text-gray-400 mx-auto mb-3"/>

<p>No leave requests found</p>

</div>

)}

</div>

</div>

</div>

</div>

</div>

  )
}

export default TeacherLeaveRequest