// Service Worker for EASYकक्षा
// Optimized for low bandwidth and poor connectivity

const CACHE_NAME = 'easykaksha-v1'
const OFFLINE_CACHE = 'easykaksha-offline-v1'

// Essential resources to cache for offline functionality
const STATIC_RESOURCES = [
  '/',
  '/manifest.json',
  '/offline',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
]

// API endpoints that can work offline
const OFFLINE_FALLBACK_ROUTES = [
  '/api/sessions',
  '/api/downloads',
  '/api/ping'
]

// Network-first strategy for dynamic content
const NETWORK_FIRST_ROUTES = [
  '/api/sessions/',
  '/api/auth/',
  '/api/users/'
]

// Cache-first strategy for static assets
const CACHE_FIRST_ROUTES = [
  '/static/',
  '/images/',
  '/icons/',
  '/_next/static/'
]

self.addEventListener('install', (event) => {
  console.log('Service Worker installing...')
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Caching essential resources...')
        return cache.addAll(STATIC_RESOURCES)
      })
      .then(() => {
        // Skip waiting to activate immediately
        return self.skipWaiting()
      })
  )
})

self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...')
  
  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME && cacheName !== OFFLINE_CACHE) {
              console.log('Deleting old cache:', cacheName)
              return caches.delete(cacheName)
            }
          })
        )
      }),
      // Take control of all clients
      self.clients.claim()
    ])
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip cross-origin requests
  if (url.origin !== location.origin) {
    return
  }

  // Handle different types of requests with appropriate strategies
  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirstStrategy(request))
  } else if (isApiRequest(url.pathname)) {
    event.respondWith(networkFirstWithOfflineFallback(request))
  } else if (isNavigationRequest(request)) {
    event.respondWith(networkFirstWithOfflinePageFallback(request))
  } else {
    event.respondWith(networkFirstStrategy(request))
  }
})

// Strategy implementations

function cacheFirstStrategy(request) {
  return caches.match(request)
    .then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse
      }
      
      return fetch(request)
        .then((networkResponse) => {
          if (networkResponse.ok) {
            const responseClone = networkResponse.clone()
            caches.open(CACHE_NAME)
              .then((cache) => cache.put(request, responseClone))
          }
          return networkResponse
        })
        .catch(() => {
          // Return a generic offline image for failed image requests
          if (request.destination === 'image') {
            return new Response(
              '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="#f3f4f6"/><text x="100" y="100" text-anchor="middle" fill="#9ca3af" font-family="sans-serif" font-size="14">Image unavailable offline</text></svg>',
              { headers: { 'Content-Type': 'image/svg+xml' } }
            )
          }
          throw new Error('Network failed and no cache available')
        })
    })
}

function networkFirstStrategy(request) {
  return fetch(request)
    .then((networkResponse) => {
      if (networkResponse.ok) {
        const responseClone = networkResponse.clone()
        caches.open(CACHE_NAME)
          .then((cache) => cache.put(request, responseClone))
      }
      return networkResponse
    })
    .catch(() => {
      return caches.match(request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse
          }
          throw new Error('Both network and cache failed')
        })
    })
}

function networkFirstWithOfflineFallback(request) {
  return fetch(request)
    .then((networkResponse) => {
      if (networkResponse.ok) {
        // Cache successful API responses
        const responseClone = networkResponse.clone()
        caches.open(OFFLINE_CACHE)
          .then((cache) => cache.put(request, responseClone))
      }
      return networkResponse
    })
    .catch(() => {
      // Try to serve from offline cache
      return caches.match(request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse
          }
          
          // Return offline fallback for specific endpoints
          return createOfflineFallbackResponse(request)
        })
    })
}

function networkFirstWithOfflinePageFallback(request) {
  return fetch(request)
    .then((networkResponse) => {
      if (networkResponse.ok) {
        const responseClone = networkResponse.clone()
        caches.open(CACHE_NAME)
          .then((cache) => cache.put(request, responseClone))
      }
      return networkResponse
    })
    .catch(() => {
      return caches.match(request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse
          }
          
          // Return the offline page for navigation requests
          return caches.match('/offline')
            .then((offlinePage) => {
              return offlinePage || new Response(
                getOfflinePageHTML(),
                { headers: { 'Content-Type': 'text/html' } }
              )
            })
        })
    })
}

function createOfflineFallbackResponse(request) {
  const url = new URL(request.url)
  
  if (url.pathname.includes('/api/sessions')) {
    // Return cached sessions or empty array
    return new Response(
      JSON.stringify({
        success: true,
        sessions: [],
        offline: true,
        message: 'Showing cached data. Connect to internet for latest sessions.'
      }),
      {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      }
    )
  }
  
  if (url.pathname.includes('/api/downloads')) {
    // Return local downloads from IndexedDB
    return getLocalDownloads()
  }
  
  if (url.pathname.includes('/api/ping')) {
    return new Response(
      JSON.stringify({
        status: 'offline',
        message: 'Service Worker active - working offline'
      }),
      {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      }
    )
  }
  
  // Generic offline response
  return new Response(
    JSON.stringify({
      success: false,
      error: 'This feature requires an internet connection',
      offline: true
    }),
    {
      headers: { 'Content-Type': 'application/json' },
      status: 503
    }
  )
}

async function getLocalDownloads() {
  try {
    // This would typically interface with IndexedDB
    // For now, return empty array
    return new Response(
      JSON.stringify({
        success: true,
        downloads: [],
        offline: true,
        message: 'Showing downloaded content only'
      }),
      {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Unable to access offline downloads',
        offline: true
      }),
      {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
}

function getOfflinePageHTML() {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Offline - Rural Virtual Classroom</title>
      <style>
        body {
          font-family: system-ui, -apple-system, sans-serif;
          margin: 0;
          padding: 2rem;
          background: #f9fafb;
          color: #374151;
          text-align: center;
        }
        .container {
          max-width: 400px;
          margin: 0 auto;
          padding: 2rem;
          background: white;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        .icon {
          font-size: 4rem;
          margin-bottom: 1rem;
        }
        h1 {
          color: #1f2937;
          margin-bottom: 1rem;
        }
        p {
          margin-bottom: 1.5rem;
          line-height: 1.6;
        }
        .btn {
          display: inline-block;
          padding: 0.75rem 1.5rem;
          background: #0ea5e9;
          color: white;
          text-decoration: none;
          border-radius: 0.375rem;
          font-weight: 500;
        }
        .offline-features {
          margin-top: 2rem;
          text-align: left;
        }
        .offline-features li {
          margin-bottom: 0.5rem;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="icon">📡</div>
        <h1>You're Offline</h1>
        <p>
          No internet connection detected. Don't worry - you can still access 
          your downloaded content and use many features of the Rural Virtual Classroom.
        </p>
        
        <div class="offline-features">
          <h3>Available Offline:</h3>
          <ul>
            <li>📚 Downloaded lessons and materials</li>
            <li>🎧 Offline audio sessions</li>
            <li>📝 Previously completed quizzes</li>
            <li>💬 Draft messages (will sync when online)</li>
          </ul>
        </div>
        
        <p style="margin-top: 2rem;">
          <button onclick="location.reload()" class="btn">
            Try Again
          </button>
        </p>
        
        <p style="font-size: 0.875rem; color: #6b7280; margin-top: 1rem;">
          Designed for rural connectivity challenges.<br>
          Your progress will sync when connection is restored.
        </p>
      </div>
    </body>
    </html>
  `
}

// Helper functions

function isStaticAsset(pathname) {
  return CACHE_FIRST_ROUTES.some(route => pathname.startsWith(route))
}

function isApiRequest(pathname) {
  return pathname.startsWith('/api/')
}

function isNavigationRequest(request) {
  return request.mode === 'navigate' || 
         (request.method === 'GET' && request.headers.get('accept').includes('text/html'))
}

// Background sync for rural networks
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-offline-actions') {
    event.waitUntil(syncOfflineActions())
  }
})

async function syncOfflineActions() {
  console.log('Syncing offline actions...')
  
  try {
    // Sync quiz results
    const offlineQuizResults = JSON.parse(localStorage.getItem('offlineQuizResults') || '[]')
    for (const result of offlineQuizResults.filter(r => !r.synced)) {
      try {
        await fetch('/api/quizzes/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(result)
        })
        result.synced = true
      } catch (error) {
        console.error('Failed to sync quiz result:', error)
      }
    }
    localStorage.setItem('offlineQuizResults', JSON.stringify(offlineQuizResults))
    
    // Sync poll votes
    const offlineVotes = JSON.parse(localStorage.getItem('offlineVotes') || '[]')
    for (const vote of offlineVotes.filter(v => !v.synced)) {
      try {
        await fetch('/api/polls/vote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(vote)
        })
        vote.synced = true
      } catch (error) {
        console.error('Failed to sync vote:', error)
      }
    }
    localStorage.setItem('offlineVotes', JSON.stringify(offlineVotes))
    
    console.log('Offline actions synced successfully')
  } catch (error) {
    console.error('Failed to sync offline actions:', error)
  }
}

// Listen for messages from the main thread
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})