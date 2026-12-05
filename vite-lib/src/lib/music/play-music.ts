import { AbstractSoundDeck } from "../AbstractSoundDeck"
import { SoundControl } from "../SoundControl"
import { Metronome } from "./metronome"
import { EnhancedStave } from "./staves"
import { Instrument, Stave, StaveNote } from "./types"

type BeatCallback = { (beat: number): void }
type VoidCallback = { (): void }


export type MusicControl = {
    stop: { (): void },
    whenEnded: Promise<boolean>,
    pause: { (): number },
    resume: { (): void },
    fadeOut: { (seconds: number): void }
    musicDuration: number,
    currentBeat: number,
    isPaused: boolean,
    tempo: number,
    onBeat: { (callback: BeatCallback): void }
    onQuarterBeat: { (callback: BeatCallback): void }
    onFinish: { (callback: VoidCallback): void }
    isFading: boolean,
}


const playNote = (soundDeck: AbstractSoundDeck, { note: note, beats }: StaveNote, instrument: Instrument, volume = 1, tempo = 2): SoundControl | null => {
    if (!note) {
        return null
    }

    if (instrument.soundType === 'noise') {
        return soundDeck.playNoise({
            ...instrument,
            volume: (instrument.volume ?? 1) * volume,
            endFrequency: undefined,
            frequency: note.pitch,
            duration: beats / tempo,
        })
    }

    return soundDeck.playTone({
        ...instrument,
        volume: (instrument.volume ?? 1) * volume,
        endFrequency: undefined,
        frequency: note.pitch,
        duration: beats / tempo,
    })
}

const getQuarterBeatInSeconds = (tempo: number) => .25 / tempo

export const playMusic = (soundDeck: AbstractSoundDeck) => (staves: Array<Stave | EnhancedStave>, tempo = 2, loop = false): MusicControl => {
    const state = {
        tempo,
        volume: 1,
        fadeRate: 0,
    }
    const enhancedStaves = staves.map(stave =>
        stave instanceof EnhancedStave
            ? stave
            : new EnhancedStave(stave.instrument, stave.notes, stave.volume)
    )
    const musicDuration = Math.max(...enhancedStaves.map(s => s.duration))

    let onBeatFunction: BeatCallback = () => { }
    let onQuarterBeatFunction: BeatCallback = () => { }
    let onFinishFunction: VoidCallback = () => { }

    const metronome = new Metronome(
        getQuarterBeatInSeconds(state.tempo) * 1000,
        0.25
    )


    const onBeat = (callback: BeatCallback) => {
        onBeatFunction = callback
    }
    const onQuarterBeat = (callback: BeatCallback) => {
        onQuarterBeatFunction = callback
    }
    const onFinish = (callback: VoidCallback) => {
        onFinishFunction = callback
    }

    const fadeOut = (seconds: number) => {
        const validatedSeconds = Math.max(0.1, seconds);
        const quarterBeatDuration = getQuarterBeatInSeconds(state.tempo)
        const quartsBeatsToFadeOutOver = Math.ceil(validatedSeconds / quarterBeatDuration)
        state.fadeRate = 1 / quartsBeatsToFadeOutOver
    }

    const getCurrentBeat = () => metronome.beats

    const stop = () => {
        metronome.clear()
    }

    const pause = () => {
        metronome.stop()
        return getCurrentBeat()
    }

    const resume = () => {
        metronome.start()
    }


    const whenEnded = new Promise<boolean>(resolve => {

        const finish = () => {
            metronome.clear()
            onFinishFunction()
            return resolve(true)
        }

        const handleQuarterBeat = (time: number) => {
            onQuarterBeatFunction(time)
            if (time % 1 === 0) {
                onBeatFunction(time)
            }

            if (state.volume <= 0) {
                finish()
            }

            enhancedStaves.forEach(stave => {
                const notesAtTime = stave.indexedNotes.get(time) ?? [];
                notesAtTime.forEach(note => {
                    const volume = (note.volume ?? 1) * (stave.volume ?? 1) * state.volume;
                    playNote(soundDeck, note, stave.instrument, volume, tempo)
                })
            })

            if (state.fadeRate) {
                state.volume -= state.fadeRate
            }

            if (getCurrentBeat() >= musicDuration) {
                if (loop) {
                    metronome.resetTimer()
                    return
                }
                finish()
            }
        }

        metronome.subscribe(handleQuarterBeat)
        metronome.start()
    })

    return {
        get musicDuration() { return musicDuration },
        stop,
        pause,
        resume,
        onBeat,
        onQuarterBeat,
        onFinish,
        fadeOut,
        get currentBeat() { return getCurrentBeat() },
        get isPaused() { return metronome.isRunning },
        get tempo() { return state.tempo },
        get isFading() { return !!state.fadeRate },
        whenEnded
    }
}