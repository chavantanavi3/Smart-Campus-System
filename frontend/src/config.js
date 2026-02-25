export const config = {
  apiUrl: import.meta.env.VITE_API_URL || '/api',
  frontendUrl: import.meta.env.VITE_FRONTEND_URL || 'http://localhost:5173',
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID,
  githubClientId: import.meta.env.VITE_GITHUB_CLIENT_ID,
  
  pagination: {
    defaultPageSize: 10,
    pageSizeOptions: [10, 25, 50, 100]
  },
  
  upload: {
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf']
  },
  
  dateFormat: 'DD MMM YYYY',
  timeFormat: 'hh:mm A',
  dateTimeFormat: 'DD MMM YYYY, hh:mm A',
  
  attendance: {
    requiredPercentage: 75,
    colors: {
      present: '#10b981',
      absent: '#ef4444',
      late: '#f59e0b'
    }
  },
  
  gamification: {
    pointsPerAssignment: 10,
    pointsPerEvent: 20,
    pointsPerPayment: 1, // per 100 rupees
    levels: [
      { level: 1, points: 0, badge: 'Beginner' },
      { level: 2, points: 100, badge: 'Active Learner' },
      { level: 3, points: 250, badge: 'Assignment Star' },
      { level: 4, points: 500, badge: 'Event Master' },
      { level: 5, points: 1000, badge: 'Campus Legend' }
    ]
  }
}