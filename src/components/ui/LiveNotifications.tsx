'use client'

import { useState, useEffect } from 'react'

interface Notification {
  id: string
  message: string
  type: 'success' | 'info' | 'warning' | 'demo'
  timestamp: number
  icon: string
}

export default function LiveNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    try {
      const demoMessages = [
        { message: "🎉 New AI feature just launched in Demo Studio!", type: 'demo' as const, icon: '🚀' },
        { message: "👥 5 students just joined a collaborative session", type: 'info' as const, icon: '🎓' },
        { message: "📊 AI Assistant analyzed 127 student drawings today", type: 'success' as const, icon: '🤖' },
        { message: "⚡ Low-bandwidth optimization improved by 40%", type: 'success' as const, icon: '📡' },
        { message: "🎨 Real-time whiteboard feature is trending!", type: 'demo' as const, icon: '✨' },
        { message: "📚 New educational content uploaded for rural areas", type: 'info' as const, icon: '📖' },
        { message: "🌟 AI suggestions helped solve 89% of student queries", type: 'success' as const, icon: '💡' }
      ]

      let messageIndex = 0

      const interval = setInterval(() => {
        try {
          const message = demoMessages[messageIndex % demoMessages.length]
          const newNotification: Notification = {
            id: Date.now().toString(),
            message: message.message,
            type: message.type,
            icon: message.icon,
            timestamp: Date.now()
          }

          setNotifications(prev => {
            const updated = [newNotification, ...prev].slice(0, 3) // Keep only latest 3
            return updated
          })

          messageIndex++

          // Remove notification after 5 seconds
          setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== newNotification.id))
          }, 5000)
        } catch (error) {
          console.error('Error generating notification:', error)
        }
      }, 4000) // New notification every 4 seconds

      return () => clearInterval(interval)
    } catch (error) {
      console.error('Error setting up notifications:', error)
    }
  }, [])

  if (!isVisible || notifications.length === 0) {
    return null
  }

  return (
    <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map((notification, index) => (
        <div
          key={notification.id}
          className={`transform transition-all duration-500 ease-out ${
            index === 0 ? 'translate-x-0 opacity-100' : 'translate-x-2 opacity-90'
          }`}
          style={{ 
            transform: `translateY(${index * 10}px) scale(${1 - index * 0.05})`,
            zIndex: 50 - index
          }}
        >
          <div
            className={`relative p-4 rounded-lg shadow-lg border-l-4 backdrop-blur-sm ${
              notification.type === 'demo' 
                ? 'bg-gradient-to-r from-purple-500 to-blue-500 border-yellow-400 text-white'
                : notification.type === 'success'
                ? 'bg-green-50 border-green-500 text-green-800'
                : notification.type === 'info'
                ? 'bg-blue-50 border-blue-500 text-blue-800'
                : 'bg-yellow-50 border-yellow-500 text-yellow-800'
            }`}
          >
            <div className="flex items-start space-x-3">
              <div className={`text-lg ${
                notification.type === 'demo' ? 'animate-bounce' : ''
              }`}>
                {notification.icon}
              </div>
              <div className="flex-1">
                <p className={`text-sm font-medium ${
                  notification.type === 'demo' ? 'text-white' : ''
                }`}>
                  {notification.message}
                </p>
                <p className={`text-xs mt-1 ${
                  notification.type === 'demo' 
                    ? 'text-purple-100' 
                    : 'text-gray-500'
                }`}>
                  {new Date(notification.timestamp).toLocaleTimeString()}
                </p>
              </div>
              <button
                onClick={() => setNotifications(prev => 
                  prev.filter(n => n.id !== notification.id)
                )}
                className={`text-sm opacity-70 hover:opacity-100 ${
                  notification.type === 'demo' ? 'text-white' : 'text-gray-400'
                }`}
              >
                ×
              </button>
            </div>
            
            {notification.type === 'demo' && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-ping"></div>
            )}
          </div>
        </div>
      ))}
      
      {notifications.length > 0 && (
        <div className="text-center mt-2">
          <button
            onClick={() => setIsVisible(false)}
            className="text-xs text-gray-500 hover:text-gray-700 bg-white bg-opacity-80 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm"
          >
            Hide notifications
          </button>
        </div>
      )}
    </div>
  )
}