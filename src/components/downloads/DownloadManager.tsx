'use client'

import { useState, useEffect, useCallback } from 'react'
import { DownloadableContent } from '../../types'
import { useApp } from '../../app/providers'

interface DownloadManagerProps {
  sessionId?: string
  showAll?: boolean
}

interface DownloadProgress {
  id: string
  progress: number
  status: 'pending' | 'downloading' | 'completed' | 'error' | 'paused'
  error?: string
}

export default function DownloadManager({ sessionId, showAll = false }: DownloadManagerProps) {
  const [downloads, setDownloads] = useState<DownloadableContent[]>([])
  const [downloadProgress, setDownloadProgress] = useState<{[key: string]: DownloadProgress}>({})
  const [filter, setFilter] = useState<'all' | 'audio' | 'video' | 'document'>('all')
  const [sortBy, setSortBy] = useState<'date' | 'size' | 'type'>('date')
  const [showDownloaded, setShowDownloaded] = useState(false)
  const { connectionStatus, isOfflineMode } = useApp()

  useEffect(() => {
    fetchDownloadableContent()
    loadDownloadProgress()
  }, [sessionId, showAll]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchDownloadableContent = async () => {
    try {
      const url = sessionId 
        ? `/api/sessions/${sessionId}/downloads`
        : '/api/downloads'
      
      const response = await fetch(url)
      const data = await response.json()
      
      if (data.success) {
        setDownloads(data.downloads)
      }
    } catch (error) {
      console.error('Failed to fetch downloads:', error)
    }
  }

  const loadDownloadProgress = () => {
    const stored = localStorage.getItem('downloadProgress')
    if (stored) {
      setDownloadProgress(JSON.parse(stored))
    }
  }

  const saveDownloadProgress = useCallback((progress: {[key: string]: DownloadProgress}) => {
    localStorage.setItem('downloadProgress', JSON.stringify(progress))
    setDownloadProgress(progress)
  }, [])

  const startDownload = async (content: DownloadableContent) => {
    const downloadId = content.id
    
    // Check if already downloaded
    if (isDownloaded(downloadId)) {
      return
    }

    // Initialize progress
    const newProgress = {
      ...downloadProgress,
      [downloadId]: {
        id: downloadId,
        progress: 0,
        status: 'downloading' as const
      }
    }
    saveDownloadProgress(newProgress)

    try {
      // For rural networks, we'll use chunked downloads with retry logic
      await downloadWithRetry(content, (progress) => {
        const updated = {
          ...downloadProgress,
          [downloadId]: {
            id: downloadId,
            progress,
            status: 'downloading' as const
          }
        }
        saveDownloadProgress(updated)
      })

      // Mark as completed
      const completed = {
        ...downloadProgress,
        [downloadId]: {
          id: downloadId,
          progress: 100,
          status: 'completed' as const
        }
      }
      saveDownloadProgress(completed)

      // Store in IndexedDB for offline access
      await storeOfflineContent(content)

    } catch (error) {
      console.error('Download failed:', error)
      const failed = {
        ...downloadProgress,
        [downloadId]: {
          id: downloadId,
          progress: downloadProgress[downloadId]?.progress || 0,
          status: 'error' as const,
          error: error instanceof Error ? error.message : 'Download failed'
        }
      }
      saveDownloadProgress(failed)
    }
  }

  const downloadWithRetry = async (
    content: DownloadableContent, 
    onProgress: (progress: number) => void,
    maxRetries = 3
  ): Promise<void> => {
    let attempt = 0
    
    while (attempt < maxRetries) {
      try {
        return await downloadChunked(content, onProgress)
      } catch (error) {
        attempt++
        if (attempt >= maxRetries) throw error
        
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000))
        console.log(`Download retry ${attempt}/${maxRetries} for ${content.title}`)
      }
    }
  }

  const downloadChunked = async (
    content: DownloadableContent,
    onProgress: (progress: number) => void
  ): Promise<void> => {
    const response = await fetch(content.url)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const totalSize = parseInt(response.headers.get('content-length') || '0')
    if (totalSize === 0) {
      throw new Error('Unknown file size')
    }

    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error('Unable to read response body')
    }

    const chunks: Uint8Array[] = []
    let downloadedSize = 0

    while (true) {
      const { done, value } = await reader.read()
      
      if (done) break
      
      chunks.push(value)
      downloadedSize += value.length
      
      const progress = Math.round((downloadedSize / totalSize) * 100)
      onProgress(progress)

      // Add artificial delay for very slow connections
      if (connectionStatus.quality === 'poor') {
        await new Promise(resolve => setTimeout(resolve, 50))
      }
    }

    // Combine chunks into blob
    const blob = new Blob(chunks as BlobPart[])
    
    // Store the blob
    await storeBlobLocally(content.id, blob, content)
  }

  const storeBlobLocally = async (id: string, blob: Blob, content: DownloadableContent) => {
    // Use IndexedDB for larger files
    return new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('RuralClassroomDownloads', 1)
      
      request.onerror = () => reject(request.error)
      
      request.onsuccess = () => {
        const db = request.result
        const transaction = db.transaction(['downloads'], 'readwrite')
        const store = transaction.objectStore('downloads')
        
        const downloadData = {
          id,
          blob,
          metadata: content,
          downloadedAt: new Date(),
          lastAccessed: new Date()
        }
        
        const putRequest = store.put(downloadData)
        putRequest.onsuccess = () => resolve()
        putRequest.onerror = () => reject(putRequest.error)
      }
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        if (!db.objectStoreNames.contains('downloads')) {
          const store = db.createObjectStore('downloads', { keyPath: 'id' })
          store.createIndex('downloadedAt', 'downloadedAt')
          store.createIndex('lastAccessed', 'lastAccessed')
        }
      }
    })
  }

  const storeOfflineContent = async (content: DownloadableContent) => {
    const offlineContent = {
      id: content.id,
      sessionId: content.sessionId,
      content: content,
      downloadedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      size: content.size,
      isAvailable: true
    }
    
    localStorage.setItem(`offline_content_${content.id}`, JSON.stringify(offlineContent))
  }

  const pauseDownload = (id: string) => {
    const updated = {
      ...downloadProgress,
      [id]: {
        ...downloadProgress[id],
        status: 'paused' as const
      }
    }
    saveDownloadProgress(updated)
  }

  const resumeDownload = (id: string) => {
    const content = downloads.find(d => d.id === id)
    if (content) {
      startDownload(content)
    }
  }

  const deleteDownload = async (id: string) => {
    // Remove from IndexedDB
    const request = indexedDB.open('RuralClassroomDownloads', 1)
    request.onsuccess = () => {
      const db = request.result
      const transaction = db.transaction(['downloads'], 'readwrite')
      const store = transaction.objectStore('downloads')
      store.delete(id)
    }

    // Remove from localStorage
    localStorage.removeItem(`offline_content_${id}`)

    // Remove from progress
    const updated = { ...downloadProgress }
    delete updated[id]
    saveDownloadProgress(updated)
  }

  const isDownloaded = (id: string) => {
    return downloadProgress[id]?.status === 'completed'
  }

  const getStorageUsage = () => {
    let totalSize = 0
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('offline_content_')) {
        try {
          const content = JSON.parse(localStorage.getItem(key) || '{}')
          totalSize += content.size || 0
        } catch (e) {
          // Invalid JSON, skip
        }
      }
    })
    return totalSize
  }

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    if (bytes === 0) return '0 Bytes'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const filteredDownloads = downloads
    .filter(download => {
      if (filter !== 'all' && download.type !== filter) return false
      if (!showDownloaded && isDownloaded(download.id)) return false
      return true
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'size':
          return b.size - a.size
        case 'type':
          return a.type.localeCompare(b.type)
        case 'date':
        default:
          return new Date(b.downloadCount).getTime() - new Date(a.downloadCount).getTime()
      }
    })

  return (
    <div className="space-y-6">
      {/* Storage Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-blue-900">Offline Storage</h3>
            <p className="text-sm text-blue-700">
              {formatFileSize(getStorageUsage())} used • Optimized for rural networks
            </p>
          </div>
          {connectionStatus.quality === 'poor' && (
            <div className="text-blue-600 text-sm">
              📶 Low bandwidth detected - downloads are optimized
            </div>
          )}
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="form-input text-sm"
          >
            <option value="all">All Types</option>
            <option value="audio">Audio Only</option>
            <option value="video">Video</option>
            <option value="document">Documents</option>
          </select>
          
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="form-input text-sm"
          >
            <option value="date">Sort by Date</option>
            <option value="size">Sort by Size</option>
            <option value="type">Sort by Type</option>
          </select>
        </div>

        <label className="flex items-center space-x-2 text-sm">
          <input
            type="checkbox"
            checked={showDownloaded}
            onChange={(e) => setShowDownloaded(e.target.checked)}
            className="rounded"
          />
          <span>Show Downloaded</span>
        </label>
      </div>

      {/* Downloads List */}
      <div className="space-y-4">
        {filteredDownloads.map(download => (
          <DownloadCard
            key={download.id}
            download={download}
            progress={downloadProgress[download.id]}
            isDownloaded={isDownloaded(download.id)}
            onDownload={() => startDownload(download)}
            onPause={() => pauseDownload(download.id)}
            onResume={() => resumeDownload(download.id)}
            onDelete={() => deleteDownload(download.id)}
            connectionQuality={connectionStatus.quality}
          />
        ))}
      </div>

      {filteredDownloads.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">📱</div>
          <h3 className="text-lg font-medium mb-2">No downloads available</h3>
          <p className="text-sm">Check back during off-peak hours for new content.</p>
        </div>
      )}
    </div>
  )
}

interface DownloadCardProps {
  download: DownloadableContent
  progress?: DownloadProgress
  isDownloaded: boolean
  onDownload: () => void
  onPause: () => void
  onResume: () => void
  onDelete: () => void
  connectionQuality: string
}

function DownloadCard({
  download,
  progress,
  isDownloaded,
  onDownload,
  onPause,
  onResume,
  onDelete,
  connectionQuality
}: DownloadCardProps) {
  const getTypeIcon = () => {
    switch (download.type) {
      case 'audio': return '🎧'
      case 'video': return '🎥'
      case 'document': return '📄'
      case 'slides': return '📊'
      default: return '📁'
    }
  }

  const getStatusButton = () => {
    if (isDownloaded) {
      return (
        <div className="flex space-x-2">
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            ✓ Downloaded
          </span>
          <button
            onClick={onDelete}
            className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm hover:bg-red-200"
          >
            Delete
          </button>
        </div>
      )
    }

    if (progress?.status === 'downloading') {
      return (
        <div className="flex items-center space-x-2">
          <div className="w-32 bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress.progress}%` }}
            />
          </div>
          <span className="text-sm font-medium">{progress.progress}%</span>
          <button
            onClick={onPause}
            className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-sm hover:bg-gray-200"
          >
            Pause
          </button>
        </div>
      )
    }

    if (progress?.status === 'paused') {
      return (
        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
            Paused at {progress.progress}%
          </span>
          <button
            onClick={onResume}
            className="btn-primary text-sm"
          >
            Resume
          </button>
        </div>
      )
    }

    if (progress?.status === 'error') {
      return (
        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
            Error: {progress.error}
          </span>
          <button
            onClick={onDownload}
            className="btn-secondary text-sm"
          >
            Retry
          </button>
        </div>
      )
    }

    return (
      <button
        onClick={onDownload}
        className="btn-primary text-sm"
      >
        Download
      </button>
    )
  }

  const getRecommendedTime = () => {
    if (connectionQuality === 'poor') {
      return (
        <div className="text-xs text-blue-600 mt-1">
          💡 Best downloaded during off-peak hours (11 PM - 6 AM)
        </div>
      )
    }
    return null
  }

  return (
    <div className="card border-l-4 border-l-primary-500">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-2xl">{getTypeIcon()}</span>
            <div>
              <h3 className="font-medium text-gray-900">{download.title}</h3>
              <p className="text-sm text-gray-600">
                {formatFileSize(download.size)} • {download.compressionLevel} quality
              </p>
            </div>
          </div>
          
          {download.type === 'audio' && connectionQuality === 'poor' && (
            <div className="text-xs text-green-600 mb-2">
              ✓ Optimized for low bandwidth connections
            </div>
          )}
          
          {getRecommendedTime()}
        </div>

        <div className="ml-4">
          {getStatusButton()}
        </div>
      </div>
    </div>
  )
}

function formatFileSize(bytes: number) {
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  if (bytes === 0) return '0 Bytes'
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
}