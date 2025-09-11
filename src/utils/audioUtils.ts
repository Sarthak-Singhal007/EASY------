// Audio streaming utilities optimized for rural networks

export interface AudioConfig {
  bitrate: number; // kbps
  sampleRate: number; // Hz
  channels: number;
  bufferSize: number; // seconds
  adaptiveQuality: boolean;
}

export const AUDIO_PRESETS = {
  // Ultra-low bandwidth for 2G networks
  ultraLow: {
    bitrate: 16,
    sampleRate: 22050,
    channels: 1,
    bufferSize: 10,
    adaptiveQuality: true
  },
  // Low bandwidth for unstable 3G
  low: {
    bitrate: 32,
    sampleRate: 44100,
    channels: 1,
    bufferSize: 8,
    adaptiveQuality: true
  },
  // Medium quality for stable connections
  medium: {
    bitrate: 64,
    sampleRate: 44100,
    channels: 2,
    bufferSize: 5,
    adaptiveQuality: true
  },
  // High quality for good connections
  high: {
    bitrate: 128,
    sampleRate: 44100,
    channels: 2,
    bufferSize: 3,
    adaptiveQuality: false
  }
}

export class AudioStreamManager {
  private audioContext: AudioContext | null = null
  private source: MediaStreamAudioSourceNode | null = null
  private processor: ScriptProcessorNode | null = null
  private gainNode: GainNode | null = null
  private config: AudioConfig
  private isStreaming = false
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private connectionQuality: 'good' | 'fair' | 'poor' = 'good'

  constructor(config: AudioConfig = AUDIO_PRESETS.medium) {
    this.config = config
  }

  async initialize(): Promise<boolean> {
    try {
      // Check if Web Audio API is supported
      if (!window.AudioContext && !(window as any).webkitAudioContext) {
        throw new Error('Web Audio API not supported')
      }

      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      
      // Create gain node for volume control
      this.gainNode = this.audioContext.createGain()
      this.gainNode.connect(this.audioContext.destination)

      return true
    } catch (error) {
      console.error('Failed to initialize audio context:', error)
      return false
    }
  }

  async startStreaming(stream: MediaStream): Promise<boolean> {
    if (!this.audioContext || this.isStreaming) return false

    try {
      // Create source from media stream
      this.source = this.audioContext.createMediaStreamSource(stream)
      
      // Create processor for audio processing
      this.processor = this.audioContext.createScriptProcessor(4096, 1, 1)
      
      // Set up audio processing chain
      this.source.connect(this.processor)
      this.processor.connect(this.gainNode!)

      // Process audio with compression
      this.processor.onaudioprocess = (event) => {
        this.processAudioFrame(event)
      }

      this.isStreaming = true
      return true
    } catch (error) {
      console.error('Failed to start audio streaming:', error)
      return false
    }
  }

  stopStreaming(): void {
    if (this.processor) {
      this.processor.disconnect()
      this.processor = null
    }
    
    if (this.source) {
      this.source.disconnect()
      this.source = null
    }

    this.isStreaming = false
  }

  private processAudioFrame(event: AudioProcessingEvent): void {
    const inputBuffer = event.inputBuffer
    const outputBuffer = event.outputBuffer

    // Apply noise reduction for rural environments
    this.applyNoiseReduction(inputBuffer, outputBuffer)
    
    // Apply compression based on connection quality
    this.applyCompression(outputBuffer)
  }

  private applyNoiseReduction(input: AudioBuffer, output: AudioBuffer): void {
    const inputData = input.getChannelData(0)
    const outputData = output.getChannelData(0)
    
    // Simple noise gate
    const threshold = 0.01
    
    for (let i = 0; i < inputData.length; i++) {
      if (Math.abs(inputData[i]) < threshold) {
        outputData[i] = 0
      } else {
        outputData[i] = inputData[i]
      }
    }
  }

  private applyCompression(buffer: AudioBuffer): void {
    const data = buffer.getChannelData(0)
    const ratio = this.getCompressionRatio()
    
    for (let i = 0; i < data.length; i++) {
      const sample = data[i]
      if (Math.abs(sample) > 0.5) {
        data[i] = sample > 0 ? 0.5 + (sample - 0.5) / ratio : -0.5 + (sample + 0.5) / ratio
      }
    }
  }

  private getCompressionRatio(): number {
    switch (this.connectionQuality) {
      case 'poor': return 8
      case 'fair': return 4
      case 'good': return 2
      default: return 2
    }
  }

  setConnectionQuality(quality: 'good' | 'fair' | 'poor'): void {
    this.connectionQuality = quality
    
    // Adjust audio config based on connection quality
    if (quality === 'poor') {
      this.config = AUDIO_PRESETS.ultraLow
    } else if (quality === 'fair') {
      this.config = AUDIO_PRESETS.low
    } else {
      this.config = AUDIO_PRESETS.medium
    }
  }

  setVolume(volume: number): void {
    if (this.gainNode) {
      this.gainNode.gain.value = Math.max(0, Math.min(1, volume))
    }
  }

  getLatency(): number {
    return this.audioContext?.baseLatency || 0
  }

  // Adaptive quality adjustment
  adjustQualityBasedOnPerformance(droppedFrames: number, totalFrames: number): void {
    const dropRate = droppedFrames / totalFrames
    
    if (dropRate > 0.1 && this.config.bitrate > AUDIO_PRESETS.ultraLow.bitrate) {
      // Reduce quality
      const currentIndex = Object.values(AUDIO_PRESETS).findIndex(preset => 
        preset.bitrate === this.config.bitrate
      )
      if (currentIndex > 0) {
        this.config = Object.values(AUDIO_PRESETS)[currentIndex - 1]
        console.log('Reducing audio quality due to poor performance')
      }
    } else if (dropRate < 0.02 && this.config.bitrate < AUDIO_PRESETS.high.bitrate) {
      // Increase quality if performance is good
      const currentIndex = Object.values(AUDIO_PRESETS).findIndex(preset => 
        preset.bitrate === this.config.bitrate
      )
      if (currentIndex < Object.values(AUDIO_PRESETS).length - 1) {
        this.config = Object.values(AUDIO_PRESETS)[currentIndex + 1]
        console.log('Increasing audio quality due to good performance')
      }
    }
  }

  dispose(): void {
    this.stopStreaming()
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
  }
}