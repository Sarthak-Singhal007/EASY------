'use client'

import { useState, useEffect, useRef } from 'react'
import { AudioStreamManager, AUDIO_PRESETS } from '../../utils/audioUtils'
import { useApp } from '../../app/providers'

interface AudioPlayerProps {
  sessionId: string
  isLive?: boolean
  audioUrl?: string
  onConnectionIssue?: () => void
}

export default function AudioPlayer({ sessionId, isLive = false, audioUrl, onConnectionIssue }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [isLoading, setIsLoading] = useState(false)
  const [bufferedProgress, setBufferedProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [connectionIssues, setConnectionIssues] = useState(0)
  
  const audioRef = useRef<HTMLAudioElement>(null)
  const streamManagerRef = useRef<AudioStreamManager | null>(null)
  const { connectionStatus } = useApp()

  useEffect(() => {
    // Initialize audio stream manager
    const manager = new AudioStreamManager(
      connectionStatus.quality === 'poor' ? AUDIO_PRESETS.ultraLow :
      connectionStatus.quality === 'fair' ? AUDIO_PRESETS.low :
      AUDIO_PRESETS.medium
    )
    
    manager.initialize()
    streamManagerRef.current = manager

    return () => {
      manager.dispose()
    }
  }, [connectionStatus.quality])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    // Set up event listeners
    const handleLoadStart = () => setIsLoading(true)
    const handleCanPlay = () => setIsLoading(false)
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime)
    const handleDurationChange = () => setDuration(audio.duration)
    const handleProgress = () => {
      if (audio.buffered.length > 0) {
        const buffered = audio.buffered.end(audio.buffered.length - 1)
        setBufferedProgress((buffered / audio.duration) * 100)
      }
    }
    
    const handleError = () => {
      setConnectionIssues(prev => prev + 1)
      setIsLoading(false)
      onConnectionIssue?.()
    }

    const handleStalled = () => {
      setConnectionIssues(prev => prev + 1)
      // Auto-retry for rural connections
      setTimeout(() => {
        if (audio.readyState < 3) {
          audio.load()
        }
      }, 2000)
    }

    audio.addEventListener('loadstart', handleLoadStart)
    audio.addEventListener('canplay', handleCanPlay)
    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('durationchange', handleDurationChange)
    audio.addEventListener('progress', handleProgress)
    audio.addEventListener('error', handleError)
    audio.addEventListener('stalled', handleStalled)

    return () => {
      audio.removeEventListener('loadstart', handleLoadStart)
      audio.removeEventListener('canplay', handleCanPlay)
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('durationchange', handleDurationChange)
      audio.removeEventListener('progress', handleProgress)
      audio.removeEventListener('error', handleError)
      audio.removeEventListener('stalled', handleStalled)
    }
  }, [onConnectionIssue])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
    if (streamManagerRef.current) {
      streamManagerRef.current.setVolume(volume)
    }
  }, [volume])

  const togglePlayPause = async () => {
    const audio = audioRef.current
    if (!audio) return

    try {
      if (isPlaying) {
        audio.pause()
        setIsPlaying(false)
      } else {
        await audio.play()
        setIsPlaying(true)
      }
    } catch (error) {
      console.error('Playback error:', error)
      setConnectionIssues(prev => prev + 1)
      onConnectionIssue?.()
    }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current
    if (!audio || isLive) return

    const newTime = (parseFloat(e.target.value) / 100) * duration
    audio.currentTime = newTime
    setCurrentTime(newTime)
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const getQualityIndicator = () => {
    if (connectionStatus.quality === 'poor') return '📶'
    if (connectionStatus.quality === 'fair') return '📶📶'
    return '📶📶📶'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
      {/* Audio Element */}
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        className="hidden"
      />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">🎧</span>
          <div>
            <h3 className="font-medium text-gray-900">
              {isLive ? 'Live Audio Session' : 'Recorded Session'}
            </h3>
            <p className="text-sm text-gray-500">Session ID: {sessionId}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <span>{getQualityIndicator()}</span>
          <span className="capitalize">{connectionStatus.quality}</span>
        </div>
      </div>

      {/* Progress Bar (hidden for live streams) */}
      {!isLive && duration > 0 && (
        <div className="space-y-2">
          <div className="relative w-full h-2 bg-gray-200 rounded-full">
            {/* Buffered progress */}
            <div
              className="absolute h-full bg-gray-300 rounded-full"
              style={{ width: `${bufferedProgress}%` }}
            />
            {/* Current progress */}
            <div
              className="absolute h-full bg-primary-600 rounded-full"
              style={{ width: `${(currentTime / duration) * 100}%` }}
            />
          </div>
          
          <input
            type="range"
            min="0"
            max="100"
            value={(currentTime / duration) * 100 || 0}
            onChange={handleSeek}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer opacity-0 absolute"
            style={{ marginTop: '-8px' }}
          />
          
          <div className="flex justify-between text-xs text-gray-500">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* Play/Pause Button */}
          <button
            onClick={togglePlayPause}
            disabled={isLoading}
            className="w-12 h-12 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white rounded-full flex items-center justify-center transition-colors"
          >
            {isLoading ? (
              <div className="loading-spinner w-5 h-5 border-white" />
            ) : isPlaying ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
              </svg>
            ) : (
              <svg className="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
            )}
          </button>

          {/* Live Indicator */}
          {isLive && (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-red-600">LIVE</span>
            </div>
          )}
        </div>

        {/* Volume Control */}
        <div className="flex items-center space-x-2">
          <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
          </svg>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-20 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>

      {/* Connection Issues Warning */}
      {connectionIssues > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <span className="text-yellow-600">⚠️</span>
            <div>
              <p className="text-sm font-medium text-yellow-800">Connection Issues Detected</p>
              <p className="text-xs text-yellow-700">
                {connectionIssues} interruption{connectionIssues > 1 ? 's' : ''} detected. 
                Audio quality has been automatically optimized for your connection.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Adaptive Quality Info */}
      <div className="text-xs text-gray-500 text-center">
        Quality automatically adjusted for {connectionStatus.quality} connection
        {connectionStatus.quality === 'poor' && (
          <span className="block text-blue-600 mt-1">
            💡 Tip: Download this session for offline listening
          </span>
        )}
      </div>
    </div>
  )
}