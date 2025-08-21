interface ExtendedNotificationOptions extends NotificationOptions {
  timestamp?: number
}

export class NotificationService {
  private static notificationSound = new Audio('/assets/sounds/notification.wav')
  private static callSound = new Audio('/assets/sounds/incoming-call.wav')
  private static isSoundEnabled = true
  private static isBrowserNotificationEnabled = false
  private static notificationClickHandlers: Map<number, () => void> = new Map()
  private static notificationCounter = 0
  private static isInitialized = false

  static async initialize() {
    if (typeof window === 'undefined') return
    if (this.isInitialized) return // Prevent multiple initializations

    try {
      // Check if notifications are supported
      if (!('Notification' in window)) {
        console.warn('Browser does not support notifications')
        return
      }

      // Load saved preferences first
      this.loadPreferences()

      // Request permission if not already determined
      if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission()
        this.isBrowserNotificationEnabled = permission === 'granted'
        // Save the new permission state
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('browserNotificationsEnabled', String(this.isBrowserNotificationEnabled))
        }
      } else {
        this.isBrowserNotificationEnabled = Notification.permission === 'granted'
      }

      // Configure and preload sound
      try {
        this.notificationSound.volume = 0.5 // Set reasonable volume
        this.notificationSound.preload = 'auto'

        // Create a promise to handle loading
        const loadPromise = new Promise((resolve, reject) => {
          this.notificationSound.addEventListener('canplaythrough', resolve, { once: true })
          this.notificationSound.addEventListener('error', reject, { once: true })
        })

        this.notificationSound.load()
        await loadPromise
      } catch (e) {
        console.warn('Sound preload failed:', e)
        // Create fallback sound if loading fails
        this.createFallbackSound()
      }

      this.isInitialized = true
    } catch (error) {
      console.error('Notification initialization failed:', error)
    }
  }

  private static createFallbackSound() {
    // Create a simple beep sound using Web Audio API as fallback
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

      this.notificationSound = {
        play: () => {
          const osc = audioContext.createOscillator()
          const gain = audioContext.createGain()
          osc.connect(gain)
          gain.connect(audioContext.destination)
          osc.frequency.setValueAtTime(800, audioContext.currentTime)
          gain.gain.setValueAtTime(0.1, audioContext.currentTime)
          gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
          osc.start()
          osc.stop(audioContext.currentTime + 0.5)
          return Promise.resolve()
        },
        currentTime: 0,
        load: () => {},
      } as any
    } catch (e) {
      console.warn('Fallback sound creation failed:', e)
    }
  }

  static playSound() {
    if (!this.isSoundEnabled) {
      return
    }

    try {
      // Reset audio to beginning
      this.notificationSound.currentTime = 0

      const playPromise = this.notificationSound.play()

      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log('✅ Notification sound played successfully')
          })
          .catch((e) => {
            console.warn('Sound play failed, attempting user interaction fallback:', e)
            // Add one-time click listener for user interaction
            this.addUserInteractionListener()
          })
      }
    } catch (error) {
      console.error('Sound playback error:', error)
      this.addUserInteractionListener()
    }
  }

  static playCallSound() {
    if (!this.isSoundEnabled) return

    try {
      this.callSound.currentTime = 0
      const playPromise = this.callSound.play()

      if (playPromise !== undefined) {
        playPromise.catch(() => {
          console.warn('Call sound play failed, waiting for user interaction')
          this.addUserInteractionListenerFor(this.callSound)
        })
      }
    } catch (error) {
      console.error('Call sound playback error:', error)
      this.addUserInteractionListenerFor(this.callSound)
    }
  }
  static stopCallSound() {
    if (this.callSound) {
      this.callSound.pause()
      this.callSound.currentTime = 0
    }
  }

  private static addUserInteractionListenerFor(audio: HTMLAudioElement) {
    const playOnInteraction = () => {
      audio.currentTime = 0
      audio.play().catch((e) => console.warn('Sound play failed:', e))
    }

    ;['click', 'touchstart', 'keydown'].forEach((event) => {
      document.addEventListener(event, playOnInteraction, { once: true, passive: true })
    })
  }

  private static addUserInteractionListener() {
    const playOnInteraction = () => {
      try {
        this.notificationSound.currentTime = 0
        this.notificationSound
          .play()
          .then(() => console.log('✅ Sound played after user interaction'))
          .catch((e) => console.warn('Fallback sound play failed:', e))
      } catch (e) {
        console.warn('User interaction sound play failed:', e)
      }
    }

    // Add listeners for various user interactions
    const events = ['click', 'touchstart', 'keydown']
    const addListeners = () => {
      events.forEach((event) => {
        document.addEventListener(event, playOnInteraction, { once: true, passive: true })
      })
    }

    // Remove existing listeners and add new ones
    events.forEach((event) => {
      document.removeEventListener(event, playOnInteraction)
    })
    addListeners()
  }

  static async showBrowserNotification(title: string, options?: ExtendedNotificationOptions): Promise<Notification | null> {
    if (!this.isBrowserNotificationEnabled) {
      await this.initialize() // Try to initialize if not done
      if (!this.isBrowserNotificationEnabled) {
        return null
      }
    }

    // Only show notifications when tab is not active
    if (!document.hidden) {
      return null
    }

    try {
      const notification = new Notification(title, {
        icon: '/assets/images/layout/1.png', // Default icon
        badge: '/assets/images/layout/1.png',
        requireInteraction: false, // Auto-dismiss after a few seconds
        silent: false, // Allow system notification sound
        timestamp: Date.now(),
        ...options,
      })

      const notificationId = ++this.notificationCounter

      notification.onclick = (event) => {
        console.log('🖱️ Notification clicked')
        event.preventDefault()
        window.focus()
        const handler = this.notificationClickHandlers.get(notificationId)
        if (handler) handler()
        notification.close()
        this.notificationClickHandlers.delete(notificationId)
      }

      notification.onclose = () => {
        this.notificationClickHandlers.delete(notificationId)
      }

      notification.onerror = (error) => {
        console.error('Notification error:', error)
        this.notificationClickHandlers.delete(notificationId)
      }

      // Auto-close after 5 seconds
      setTimeout(() => {
        try {
          notification.close()
        } catch (e) {
          console.warn('Error closing notification:', e)
        }
      }, 5000)

      console.log('✅ Browser notification created successfully')
      return notification
    } catch (error) {
      console.error('Notification creation failed:', error)
      return null
    }
  }

  static addNotificationClickHandler(notificationId: number, handler: () => void) {
    this.notificationClickHandlers.set(notificationId, handler)
  }

  static toggleSound(enabled: boolean) {
    this.isSoundEnabled = enabled
    console.log(`🔊 Sound ${enabled ? 'enabled' : 'disabled'}`)

    // Save preference to localStorage
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('notificationSoundEnabled', String(enabled))
    }
  }

  static async toggleBrowserNotifications(enabled: boolean) {
    if (enabled && Notification.permission !== 'granted') {
      // Request permission if enabling
      const permission = await Notification.requestPermission()
      this.isBrowserNotificationEnabled = permission === 'granted'
    } else {
      this.isBrowserNotificationEnabled = enabled && Notification.permission === 'granted'
    }

    console.log(`📱 Browser notifications ${this.isBrowserNotificationEnabled ? 'enabled' : 'disabled'}`)

    // Save preference to localStorage
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('browserNotificationsEnabled', String(this.isBrowserNotificationEnabled))
    }
  }

  static loadPreferences() {
    if (typeof localStorage === 'undefined') return

    const soundPref = localStorage.getItem('notificationSoundEnabled')
    if (soundPref !== null) {
      this.isSoundEnabled = soundPref === 'true'
    }

    const notificationPref = localStorage.getItem('browserNotificationsEnabled')
    if (notificationPref !== null) {
      this.isBrowserNotificationEnabled = notificationPref === 'true' && Notification.permission === 'granted'
    }
  }

  static getStatus() {
    return {
      soundEnabled: this.isSoundEnabled,
      browserNotificationEnabled: this.isBrowserNotificationEnabled,
      notificationPermission: typeof Notification !== 'undefined' ? Notification.permission : 'unsupported',
      isInitialized: this.isInitialized,
    }
  }
}
