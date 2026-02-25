import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { FaUpload, FaFile, FaTimes, FaCheckCircle } from 'react-icons/fa'

const FileUpload = ({ onFileSelect, accept = '*', maxSize = 5 * 1024 * 1024, multiple = false, label = 'Upload File' }) => {
  const [files, setFiles] = useState([])
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef(null)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const validateFile = (file) => {
    if (file.size > maxSize) {
      return `File ${file.name} is too large. Max size is ${maxSize / 1024 / 1024}MB`
    }
    if (accept !== '*' && !accept.split(',').some(type => file.type.match(type))) {
      return `File ${file.name} type not accepted`
    }
    return null
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    setError(null)

    const droppedFiles = Array.from(e.dataTransfer.files)
    const validFiles = []
    const errors = []

    droppedFiles.forEach(file => {
      const error = validateFile(file)
      if (error) {
        errors.push(error)
      } else {
        validFiles.push({
          id: Math.random().toString(36).substr(2, 9),
          file,
          progress: 0,
          status: 'pending'
        })
      }
    })

    if (errors.length > 0) {
      setError(errors.join('\n'))
    }

    if (validFiles.length > 0) {
      const newFiles = multiple ? [...files, ...validFiles] : validFiles.slice(0, 1)
      setFiles(newFiles)
      onFileSelect?.(newFiles.map(f => f.file))
    }
  }

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files)
    const validFiles = []
    const errors = []

    selectedFiles.forEach(file => {
      const error = validateFile(file)
      if (error) {
        errors.push(error)
      } else {
        validFiles.push({
          id: Math.random().toString(36).substr(2, 9),
          file,
          progress: 0,
          status: 'pending'
        })
      }
    })

    if (errors.length > 0) {
      setError(errors.join('\n'))
    }

    if (validFiles.length > 0) {
      const newFiles = multiple ? [...files, ...validFiles] : validFiles.slice(0, 1)
      setFiles(newFiles)
      onFileSelect?.(newFiles.map(f => f.file))
    }
  }

  const removeFile = (id) => {
    setFiles(files.filter(f => f.id !== id))
    onFileSelect?.(files.filter(f => f.id !== id).map(f => f.file))
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="w-full">
      {/* Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          dragActive
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-primary-500 dark:hover:border-primary-500'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileSelect}
          className="hidden"
        />
        <FaUpload className="mx-auto text-3xl text-gray-400 mb-3" />
        <p className="text-gray-700 dark:text-gray-300 font-medium">
          {label}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          or drag and drop
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          Max file size: {maxSize / 1024 / 1024}MB
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400 whitespace-pre-line">
            {error}
          </p>
        </div>
      )}

      {/* File List */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
            >
              <div className="flex items-center space-x-3 flex-1">
                <FaFile className="text-primary-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {file.file.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatFileSize(file.file.size)}
                  </p>
                </div>
              </div>
              
              {file.status === 'uploading' ? (
                <div className="w-20">
                  <div className="h-1 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-600 transition-all duration-300"
                      style={{ width: `${file.progress}%` }}
                    />
                  </div>
                </div>
              ) : file.status === 'success' ? (
                <FaCheckCircle className="text-green-600" />
              ) : (
                <button
                  onClick={() => removeFile(file.id)}
                  className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                >
                  <FaTimes />
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

export default FileUpload