class PondAudio {
  private context?: AudioContext
  muted = localStorage.getItem('love-fishing-muted') === 'true'

  toggle() {
    this.muted = !this.muted
    localStorage.setItem('love-fishing-muted', String(this.muted))
    if (!this.muted) this.tone(440, .08, 'sine', .035)
    return this.muted
  }

  tone(frequency: number, duration = .12, type: OscillatorType = 'sine', volume = .04) {
    if (this.muted) return
    const Context = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Context) return
    this.context ??= new Context()
    const oscillator = this.context.createOscillator()
    const gain = this.context.createGain()
    oscillator.type = type
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(volume, this.context.currentTime)
    gain.gain.exponentialRampToValueAtTime(.0001, this.context.currentTime + duration)
    oscillator.connect(gain).connect(this.context.destination)
    oscillator.start(); oscillator.stop(this.context.currentTime + duration)
  }

  cast() { this.tone(220,.16,'sine',.025) }
  bite() { this.tone(660,.1,'square',.025) }
  catch() { this.tone(523,.12,'triangle',.04); setTimeout(() => this.tone(784,.2,'triangle',.03), 90) }
  miss() { this.tone(160,.24,'sawtooth',.018) }
}

export const pondAudio = new PondAudio()
