class PondAudio {
  private context?: AudioContext
  private ambience?: {gain:GainNode;timer:number}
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
  splash(){this.tone(190,.08,'sine',.018);setTimeout(()=>this.tone(125,.15,'sine',.012),45)}
  coin(){this.tone(880,.07,'triangle',.035);setTimeout(()=>this.tone(1175,.12,'triangle',.025),55)}
  page(){this.tone(340,.06,'sine',.012);setTimeout(()=>this.tone(410,.08,'sine',.009),35)}
  envelope(){this.tone(392,.15,'triangle',.025);setTimeout(()=>this.tone(587,.25,'triangle',.02),130)}

  startAmbience(){
    if(this.muted||this.ambience)return
    const Context=window.AudioContext??(window as typeof window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext
    if(!Context)return
    this.context??=new Context()
    const gain=this.context.createGain();gain.gain.value=.012;gain.connect(this.context.destination)
    const notes=[261.63,329.63,392,523.25]
    const play=()=>{if(!this.context||this.muted)return;const now=this.context.currentTime;notes.forEach((freq,i)=>{const o=this.context!.createOscillator(),g=this.context!.createGain();o.type='sine';o.frequency.value=freq/2;g.gain.setValueAtTime(.001,now+i*.42);g.gain.linearRampToValueAtTime(.19,now+i*.42+.25);g.gain.exponentialRampToValueAtTime(.001,now+i*.42+1.7);o.connect(g).connect(gain);o.start(now+i*.42);o.stop(now+i*.42+1.8)})}
    play();const timer=window.setInterval(play,7600);this.ambience={gain,timer}
  }
}

export const pondAudio = new PondAudio()
