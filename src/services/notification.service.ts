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
  private static isRinging = false // Track if currently ringing
  private static ringingInterval?: NodeJS.Timeout // For looping ringtone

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

      // Configure and preload notification sound
      try {
        this.notificationSound.volume = 0.5
        this.notificationSound.preload = 'auto'

        const loadPromise = new Promise((resolve, reject) => {
          this.notificationSound.addEventListener('canplaythrough', resolve, { once: true })
          this.notificationSound.addEventListener('error', reject, { once: true })
        })

        this.notificationSound.load()
        await loadPromise
      } catch (e) {
        console.warn('Notification sound preload failed:', e)
        this.createFallbackSound()
      }

      // Configure and preload call ringtone
      try {
        this.callSound.volume = 0.7
        this.callSound.preload = 'auto'
        this.callSound.loop = true // Enable looping for ringtone

        const callLoadPromise = new Promise((resolve, reject) => {
          this.callSound.addEventListener('canplaythrough', resolve, { once: true })
          this.callSound.addEventListener('error', reject, { once: true })
        })

        this.callSound.load()
        await callLoadPromise
      } catch (e) {
        console.warn('Call sound preload failed:', e)
        // Create fallback call sound if loading fails
        this.createFallbackCallSound()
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

      this.notificationSound = {
        play: () => {
          const oscillator = audioContext.createOscillator()
          const gainNode = audioContext.createGain()

          oscillator.connect(gainNode)
          gainNode.connect(audioContext.destination)

          oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
          gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

          oscillator.start()
          oscillator.stop(audioContext.currentTime + 0.5)
          return Promise.resolve()
        },
        currentTime: 0,
        load: () => {},
      } as any
    } catch (e) {
      console.warn('Fallback sound creation failed:', e)
    }
  }

  private static createFallbackCallSound() {
    // Create a looping ringtone using Web Audio API as fallback
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()

      this.callSound = {
        play: () => {
          if (this.isRinging) return Promise.resolve()
          this.isRinging = true

          const playTone = () => {
            if (!this.isRinging) return

            const oscillator = audioContext.createOscillator()
            const gainNode = audioContext.createGain()

            oscillator.connect(gainNode)
            gainNode.connect(audioContext.destination)

            // Create a ringtone pattern (two quick beeps)
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)

            oscillator.start()
            oscillator.stop(audioContext.currentTime + 0.3)

            // Schedule next tone if still ringing
            setTimeout(() => {
              if (this.isRinging) {
                const oscillator2 = audioContext.createOscillator()
                const gainNode2 = audioContext.createGain()

                oscillator2.connect(gainNode2)
                gainNode2.connect(audioContext.destination)

                oscillator2.frequency.setValueAtTime(600, audioContext.currentTime)
                gainNode2.gain.setValueAtTime(0.1, audioContext.currentTime)
                gainNode2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)

                oscillator2.start()
                oscillator2.stop(audioContext.currentTime + 0.3)

                // Continue looping
                setTimeout(playTone, 1000)
              }
            }, 400)
          }

          playTone()
          return Promise.resolve()
        },
        pause: () => {
          this.isRinging = false
        },
        currentTime: 0,
        load: () => {},
        loop: true,
      } as any
    } catch (e) {
      console.warn('Fallback call sound creation failed:', e)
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

  static startCallRingtone() {
    if (!this.isSoundEnabled || this.isRinging) return

    try {
      this.isRinging = true
      this.callSound.currentTime = 0

      const playPromise = this.callSound.play()

      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log('✅ Call ringtone started successfully')
          })
          .catch((e) => {
            console.warn('Call ringtone play failed, waiting for user interaction:', e)
            this.addUserInteractionListenerForCall()
          })
      }

      // Fallback: If the audio doesn't loop properly, manually restart it
      this.ringingInterval = setInterval(() => {
        if (this.isRinging && this.callSound.ended) {
          try {
            this.callSound.currentTime = 0
            this.callSound.play()
          } catch (e) {
            console.warn('Ringtone restart failed:', e)
          }
        }
      }, 100)
    } catch (error) {
      console.error('Call ringtone playback error:', error)
      this.addUserInteractionListenerForCall()
    }
  }

  static stopCallRingtone() {
    this.isRinging = false

    if (this.ringingInterval) {
      clearInterval(this.ringingInterval)
      this.ringingInterval = undefined
    }

    if (this.callSound) {
      try {
        this.callSound.pause()
        this.callSound.currentTime = 0
      } catch (e) {
        console.warn('Error stopping call ringtone:', e)
      }
    }
  }

  // Legacy method for backward compatibility
  static playCallSound() {
    this.startCallRingtone()
  }

  // Legacy method for backward compatibility
  static stopCallSound() {
    this.stopCallRingtone()
  }

  private static addUserInteractionListenerForCall() {
    const playOnInteraction = () => {
      if (this.isRinging) {
        this.callSound.currentTime = 0
        this.callSound.play().catch((e) => console.warn('Call sound play failed:', e))
      }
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

  static async showBrowserNotification(
    title: string,
    options?: ExtendedNotificationOptions,
  ): Promise<Notification | null> {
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

    // If disabling sound while ringing, stop the ringtone
    if (!enabled && this.isRinging) {
      this.stopCallRingtone()
    }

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
      isRinging: this.isRinging,
    }
  }
}

console.log(NotificationService.getStatus());
