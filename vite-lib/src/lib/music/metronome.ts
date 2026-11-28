
type MetronomeCallback = { (clicks: number): void }

export class Metronome {

    isRunning: boolean
    beats: number
    private increment: number
    private periodToChangeTo?: number
    private startedAt?: number
    private period: number
    private timer?: number

    private callbacks: Set<MetronomeCallback>

    constructor(period: number, increment = 1) {
        this.isRunning = false
        this.beats = 0
        this.increment = increment
        this.startedAt = undefined
        this.period = period
        this.callbacks = new Set()
    }

    start() {
        if (this.isRunning) {
            return
        }
        this.isRunning = true
        this.startedAt = Date.now()
        this.timer = setInterval(
            () => this.onBeat(),
            this.period
        )
    }

    stop() {
        if (!this.isRunning) {
            return
        }
        this.isRunning = false
        this.startedAt = undefined
        clearInterval(this.timer);
    }

    changePeriod(newPeriod: number) {
        this.periodToChangeTo = newPeriod
    }
    resetTimer() {
        const wasRunning = this.isRunning
        this.stop()
        this.beats = 0

        if (wasRunning) {
            this.start()
        }
    }
    clear() {
        this.stop()
        this.callbacks.clear()
    }

    private onBeat() {
        this.beats = this.beats + this.increment
        this.callbacks.forEach(callback => callback(this.beats))

        if (this.periodToChangeTo) {
            this.stop()
            this.period = this.periodToChangeTo
            this.start()
        }
    }

    subscribe(callback: MetronomeCallback) {
        this.callbacks.add(callback)
    }
    unsubscribe(callback: MetronomeCallback) {
        this.callbacks.delete(callback)
    }

    get timeSinceLastStart() {
        return this.startedAt ? Date.now() - this.startedAt : 0
    }
    get currentPeriod() {
        return this.periodToChangeTo ?? this.period
    }


}