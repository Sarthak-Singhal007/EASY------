// Error handling utilities for EASYकक्षा
export class ErrorHandler {
  static log(error: Error, context: string = 'Unknown') {
    console.error(`[EASYकक्षा Error - ${context}]:`, error)
    
    // In production, you could send this to an error reporting service
    if (typeof window !== 'undefined' && window.navigator && 'sendBeacon' in window.navigator) {
      try {
        // Example: send to error reporting service
        // window.navigator.sendBeacon('/api/errors', JSON.stringify({
        //   error: error.message,
        //   stack: error.stack,
        //   context,
        //   timestamp: new Date().toISOString(),
        //   userAgent: navigator.userAgent
        // }))
      } catch (reportingError) {
        console.error('Failed to report error:', reportingError)
      }
    }
  }

  static handleCanvasError(error: any) {
    ErrorHandler.log(error, 'Canvas')
    return {
      success: false,
      message: 'Drawing feature temporarily unavailable. Please refresh the page.'
    }
  }

  static handleAIError(error: any) {
    ErrorHandler.log(error, 'AI Assistant')
    return {
      success: false,
      message: '🤖 AI Assistant is taking a quick break. Your creativity is still amazing!'
    }
  }

  static handleNetworkError(error: any) {
    ErrorHandler.log(error, 'Network')
    return {
      success: false,
      message: 'Connection issue detected. Don\'t worry - this app works great offline too!'
    }
  }

  static createSafeFunction<T extends (...args: any[]) => any>(
    fn: T, 
    fallback: ReturnType<T>,
    context: string = 'Unknown'
  ): T {
    return ((...args: Parameters<T>) => {
      try {
        return fn(...args)
      } catch (error) {
        ErrorHandler.log(error as Error, context)
        return fallback
      }
    }) as T
  }
}

// Safe execution wrapper for async functions
export async function safeAsync<T>(
  asyncFn: () => Promise<T>,
  fallback: T,
  context: string = 'Async Operation'
): Promise<T> {
  try {
    return await asyncFn()
  } catch (error) {
    ErrorHandler.log(error as Error, context)
    return fallback
  }
}

// Validation utilities
export class Validator {
  static isValidCanvasRef(canvasRef: React.RefObject<HTMLCanvasElement>): boolean {
    return !!(canvasRef.current && canvasRef.current.getContext)
  }

  static isValidCoordinates(x: number, y: number): boolean {
    return typeof x === 'number' && typeof y === 'number' && 
           !isNaN(x) && !isNaN(y) && 
           isFinite(x) && isFinite(y)
  }

  static sanitizeMessage(message: string): string {
    if (typeof message !== 'string') return 'Invalid message'
    return message.slice(0, 500) // Limit message length
  }
}