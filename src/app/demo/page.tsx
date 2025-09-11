'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useApp } from '../providers'
import ProtectedRoute from '../../components/auth/ProtectedRoute'
import Header from '../../components/layout/Header'
import ConnectionStatus from '../../components/ui/ConnectionStatus'

// Error Boundary Component
interface ErrorBoundaryProps {
  children: React.ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: any): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('Demo page error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center p-8">
            <div className="text-4xl mb-4">🔧</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h2>
            <p className="text-gray-600 mb-4">Don&apos;t worry! Our AI Demo is being optimized for your connection.</p>
            <button 
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Try Again
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

import React from 'react'

// AI Learning Assistant responses
const aiResponses = {
  math: [
    "📐 Let me help you with this math problem! Here's a step-by-step solution...",
    "🧮 Great question! This involves quadratic equations. Let me break it down...",
    "📊 For this graph, notice how the slope changes at different points..."
  ],
  science: [
    "🔬 Fascinating! This relates to Newton's laws of motion. Let me explain...",
    "⚛️ This is a great example of chemical bonding. Here's what happens...",
    "🌍 Excellent observation about ecosystem dynamics! Consider this..."
  ],
  drawing: [
    "🎨 I can see you're creating something creative! Try adding some depth with shading...",
    "✏️ Nice drawing! Have you considered using perspective techniques?",
    "🖼️ That's artistic! This reminds me of geometric patterns in nature..."
  ],
  general: [
    "🤖 I'm analyzing your work... This is really interesting!",
    "💡 I notice a pattern here. Would you like me to explain?",
    "🎯 Great progress! Let me suggest an improvement..."
  ]
}

interface DrawingPoint {
  x: number
  y: number
  color: string
  size: number
  timestamp: number
}

interface AIMessage {
  id: string
  message: string
  timestamp: number
  type: 'ai' | 'user'
}

export default function DemoPage() {
  return (
    <ErrorBoundary>
      <ProtectedRoute>
        <DemoContent />
      </ProtectedRoute>
    </ErrorBoundary>
  )
}

function DemoContent() {
  const { user, connectionStatus } = useApp()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentColor, setCurrentColor] = useState('#3B82F6')
  const [brushSize, setBrushSize] = useState(3)
  const [drawingData, setDrawingData] = useState<DrawingPoint[]>([])
  const [aiMessages, setAIMessages] = useState<AIMessage[]>([
    {
      id: '1',
      message: '🤖 Hi! I\'m your AI Learning Assistant. Draw, write, or solve problems and I\'ll help you learn! Try drawing a mathematical equation or scientific diagram.',
      timestamp: Date.now(),
      type: 'ai'
    }
  ])
  const [showAI, setShowAI] = useState(true)
  const [activeUsers, setActiveUsers] = useState<string[]>([user?.name || 'You'])
  const [currentTool, setCurrentTool] = useState<'pen' | 'eraser' | 'text'>('pen')
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  // Simulate real-time collaboration with error handling
  useEffect(() => {
    try {
      const interval = setInterval(() => {
        try {
          const collaborators = ['Priya (Student)', 'Raj (Educator)', 'Meera (Student)', 'Dr. Singh (Professor)']
          const randomUser = collaborators[Math.floor(Math.random() * collaborators.length)]
          
          setActiveUsers(prev => {
            const newUsers = [...prev]
            if (!newUsers.includes(randomUser) && newUsers.length < 4) {
              newUsers.push(randomUser)
            }
            return newUsers
          })
        } catch (error) {
          console.error('Error updating active users:', error)
        }
      }, 8000)

      return () => clearInterval(interval)
    } catch (error) {
      console.error('Error setting up collaboration simulation:', error)
    }
  }, [])

  // AI Analysis trigger with error handling
  const triggerAIAnalysis = useCallback(() => {
    if (drawingData.length > 10 && !isAnalyzing) {
      setIsAnalyzing(true)
      
      setTimeout(() => {
        try {
          const categories = ['math', 'science', 'drawing', 'general']
          const category = categories[Math.floor(Math.random() * categories.length)] as keyof typeof aiResponses
          const responses = aiResponses[category]
          const response = responses[Math.floor(Math.random() * responses.length)]
          
          setAIMessages(prev => [...prev, {
            id: Date.now().toString(),
            message: response,
            timestamp: Date.now(),
            type: 'ai'
          }])
        } catch (error) {
          console.error('Error generating AI response:', error)
          setAIMessages(prev => [...prev, {
            id: Date.now().toString(),
            message: '🤖 I\'m having trouble analyzing right now, but keep drawing! I\'ll be back soon.',
            timestamp: Date.now(),
            type: 'ai'
          }])
        } finally {
          setIsAnalyzing(false)
        }
      }, 2000)
    }
  }, [drawingData.length, isAnalyzing])

  useEffect(() => {
    triggerAIAnalysis()
  }, [triggerAIAnalysis])

  // Canvas drawing functions with error handling
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    try {
      setIsDrawing(true)
      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.beginPath()
        ctx.moveTo(x, y)
      }
    } catch (error) {
      console.error('Error starting drawing:', error)
      setIsDrawing(false)
    }
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return

    try {
      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.lineWidth = currentTool === 'eraser' ? brushSize * 3 : brushSize
        ctx.lineCap = 'round'
        ctx.strokeStyle = currentTool === 'eraser' ? '#FFFFFF' : currentColor
        ctx.globalCompositeOperation = currentTool === 'eraser' ? 'destination-out' : 'source-over'
        
        ctx.lineTo(x, y)
        ctx.stroke()

        // Store drawing data for AI analysis
        setDrawingData(prev => [...prev, {
          x, y, 
          color: currentColor, 
          size: brushSize,
          timestamp: Date.now()
        }])
      }
    } catch (error) {
      console.error('Error drawing:', error)
      setIsDrawing(false)
    }
  }

  const stopDrawing = () => {
    setIsDrawing(false)
  }

  const clearCanvas = () => {
    try {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        setDrawingData([])
      }
    } catch (error) {
      console.error('Error clearing canvas:', error)
    }
  }

  const addPresetShape = (shape: 'circle' | 'square' | 'triangle' | 'equation') => {
    try {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.strokeStyle = currentColor
      ctx.lineWidth = 2

      const centerX = canvas.width / 2
      const centerY = canvas.height / 2

      switch (shape) {
        case 'circle':
          ctx.beginPath()
          ctx.arc(centerX, centerY, 50, 0, 2 * Math.PI)
          ctx.stroke()
          break
        case 'square':
          ctx.strokeRect(centerX - 50, centerY - 50, 100, 100)
          break
        case 'triangle':
          ctx.beginPath()
          ctx.moveTo(centerX, centerY - 50)
          ctx.lineTo(centerX - 50, centerY + 50)
          ctx.lineTo(centerX + 50, centerY + 50)
          ctx.closePath()
          ctx.stroke()
          break
        case 'equation':
          ctx.font = '24px Arial'
          ctx.fillStyle = currentColor
          ctx.fillText('E = mc²', centerX - 40, centerY)
          break
      }

      // Trigger AI response for shapes
      setTimeout(() => {
        try {
          const shapeResponses = {
            circle: "🔴 Perfect circle! This relates to π (pi) = 3.14159... Great for studying geometry!",
            square: "⬜ Nice square! All sides equal, all angles 90°. Perfect for area calculations!",
            triangle: "🔺 Excellent triangle! Remember: angles sum to 180°. Pythagorean theorem applies here!",
            equation: "⚡ Einstein's famous equation! E=Energy, m=mass, c=speed of light. Physics at its finest!"
          }
          
          setAIMessages(prev => [...prev, {
            id: Date.now().toString(),
            message: shapeResponses[shape],
            timestamp: Date.now(),
            type: 'ai'
          }])
        } catch (error) {
          console.error('Error adding AI shape response:', error)
        }
      }, 1000)
    } catch (error) {
      console.error('Error adding preset shape:', error)
    }
  }

  const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#6B7280']

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <ConnectionStatus />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🚀 AI-Powered Interactive Learning Studio
          </h1>
          <p className="text-gray-600">
            Draw, collaborate, and learn with our advanced AI assistant - designed for rural classrooms!
          </p>
          {connectionStatus.quality === 'poor' && (
            <div className="bg-green-100 border border-green-200 rounded-lg p-3 mt-4">
              <p className="text-sm text-green-800">
                ✨ Optimized for low bandwidth - everything works offline too!
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Drawing Canvas */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-lg p-4">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
                {/* Tools */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentTool('pen')}
                    className={`p-2 rounded-lg ${currentTool === 'pen' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'}`}
                  >
                    ✏️ Pen
                  </button>
                  <button
                    onClick={() => setCurrentTool('eraser')}
                    className={`p-2 rounded-lg ${currentTool === 'eraser' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'}`}
                  >
                    🧹 Eraser
                  </button>
                </div>

                {/* Colors */}
                <div className="flex space-x-1">
                  {colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setCurrentColor(color)}
                      className={`w-8 h-8 rounded-full border-2 ${
                        currentColor === color ? 'border-gray-800' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                {/* Brush Size */}
                <div className="flex items-center space-x-2">
                  <span className="text-sm">Size:</span>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={brushSize}
                    onChange={(e) => setBrushSize(parseInt(e.target.value))}
                    className="w-20"
                  />
                  <span className="text-sm w-8">{brushSize}px</span>
                </div>

                {/* Preset Shapes */}
                <div className="flex space-x-1">
                  <button
                    onClick={() => addPresetShape('circle')}
                    className="p-2 bg-white rounded text-sm hover:bg-gray-100"
                  >
                    ⭕ Circle
                  </button>
                  <button
                    onClick={() => addPresetShape('square')}
                    className="p-2 bg-white rounded text-sm hover:bg-gray-100"
                  >
                    ⬜ Square
                  </button>
                  <button
                    onClick={() => addPresetShape('triangle')}
                    className="p-2 bg-white rounded text-sm hover:bg-gray-100"
                  >
                    🔺 Triangle
                  </button>
                  <button
                    onClick={() => addPresetShape('equation')}
                    className="p-2 bg-white rounded text-sm hover:bg-gray-100"
                  >
                    ⚡ E=mc²
                  </button>
                </div>

                <button
                  onClick={clearCanvas}
                  className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  🗑️ Clear
                </button>
              </div>

              {/* Canvas */}
              <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={500}
                  className="w-full h-auto bg-white cursor-crosshair"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onError={(e) => {
                    console.error('Canvas error:', e)
                  }}
                />
                {/* Fallback content for canvas errors */}
                <noscript>
                  <div className="w-full h-96 bg-gray-100 flex items-center justify-center">
                    <div className="text-center p-8">
                      <div className="text-4xl mb-4">🎨</div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Canvas Not Supported</h3>
                      <p className="text-gray-600">Your browser doesn&apos;t support HTML5 canvas. Please update your browser to use the AI Demo Studio.</p>
                    </div>
                  </div>
                </noscript>
              </div>

              {/* Live Collaboration Indicator */}
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-600">Live collaboration active</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Active users:</span>
                  <div className="flex space-x-1">
                    {activeUsers.slice(0, 4).map((user, idx) => (
                      <div
                        key={idx}
                        className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold"
                        title={user}
                      >
                        {user.charAt(0)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Assistant Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg h-full flex flex-col">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">🤖 AI Learning Assistant</h3>
                  <button
                    onClick={() => setShowAI(!showAI)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    {showAI ? '📤' : '📥'}
                  </button>
                </div>
                {isAnalyzing && (
                  <div className="flex items-center space-x-2 mt-2 text-sm text-blue-600">
                    <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
                    <span>Analyzing your work...</span>
                  </div>
                )}
              </div>

              {showAI && (
                <div className="flex-1 flex flex-col">
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-96">
                    {aiMessages.map(message => (
                      <div
                        key={message.id}
                        className={`p-3 rounded-lg ${
                          message.type === 'ai' 
                            ? 'bg-blue-50 border border-blue-200' 
                            : 'bg-gray-50 border border-gray-200 ml-4'
                        }`}
                      >
                        <p className="text-sm text-gray-800">{message.message}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Quick AI Actions */}
                  <div className="p-3 border-t border-gray-200">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          try {
                            setAIMessages(prev => [...prev, {
                              id: Date.now().toString(),
                              message: "📚 Here are some practice problems for this topic...",
                              timestamp: Date.now(),
                              type: 'ai'
                            }])
                          } catch (error) {
                            console.error('Error adding practice problems message:', error)
                          }
                        }}
                        className="p-2 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                      >
                        Get Practice Problems
                      </button>
                      <button
                        onClick={() => {
                          try {
                            setAIMessages(prev => [...prev, {
                              id: Date.now().toString(),
                              message: "💡 Let me explain this concept step by step...",
                              timestamp: Date.now(),
                              type: 'ai'
                            }])
                          } catch (error) {
                            console.error('Error adding explanation message:', error)
                          }
                        }}
                        className="p-2 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                      >
                        Explain Concept
                      </button>
                      <button
                        onClick={() => {
                          try {
                            setAIMessages(prev => [...prev, {
                              id: Date.now().toString(),
                              message: "🎯 Here's how this applies to real-world scenarios...",
                              timestamp: Date.now(),
                              type: 'ai'
                            }])
                          } catch (error) {
                            console.error('Error adding real-world examples message:', error)
                          }
                        }}
                        className="p-2 bg-purple-500 text-white rounded text-xs hover:bg-purple-600"
                      >
                        Real-world Examples
                      </button>
                      <button
                        onClick={() => {
                          try {
                            setAIMessages(prev => [...prev, {
                              id: Date.now().toString(),
                              message: "🏆 Great job! Ready for the next challenge?",
                              timestamp: Date.now(),
                              type: 'ai'
                            }])
                          } catch (error) {
                            console.error('Error adding challenge message:', error)
                          }
                        }}
                        className="p-2 bg-orange-500 text-white rounded text-xs hover:bg-orange-600"
                      >
                        Next Challenge
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Features Showcase */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-lg">
            <h3 className="font-bold text-lg mb-2">🚀 Real-time Collaboration</h3>
            <p className="text-sm opacity-90">
              Multiple students and educators can draw and learn together, even with slow internet!
            </p>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white p-6 rounded-lg">
            <h3 className="font-bold text-lg mb-2">🤖 AI-Powered Learning</h3>
            <p className="text-sm opacity-90">
              Smart assistant analyzes your work and provides personalized learning suggestions.
            </p>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-lg">
            <h3 className="font-bold text-lg mb-2">📱 Offline Ready</h3>
            <p className="text-sm opacity-90">
              Works perfectly in rural areas with limited connectivity. Data syncs when online.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}