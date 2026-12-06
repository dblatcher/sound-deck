import { EnhancedStave, MusicControl, parseStaveNotes, PitchedNote, playMusic, SoundControl, SoundDeck, Metronome, parseStaveChords } from "../src";

export const mySoundDeck = new SoundDeck(undefined, true);

export const makePlayButton = (
    label: string,
    produceSound: { (): SoundControl | null | MusicControl }
) => {
    const playButton = document.createElement('button')
    playButton.innerText = label
    const play = () => {
        playButton.setAttribute('disabled', 'true')
        return mySoundDeck.enable().then(() => {
            const tone = produceSound();
            if (!tone) {
                playButton.removeAttribute('disabled')
                return
            }
            tone.whenEnded.then(() => {
                playButton.removeAttribute('disabled')
            });
        })
    }

    playButton.addEventListener('click', play)
    return playButton
}


export const makeMetronmeWidget = () => {
    const metronome = new Metronome(500)
    const section = document.createElement('section')
    section.innerHTML = `
        <header>metronome</header>
        <button data-start>start</button>
        <button data-stop>stop</button>
        <button data-fast>faster</button>
        <button data-slow>slower</button>
        <div data-feedback>0</div>
    `
    const feedback = section.querySelector('[data-feedback]')

    metronome.subscribe((beats) => {
        mySoundDeck.playNoise({
            frequency: 1200,
            endFrequency: 1200,
            playPattern: [
                { time: 0, vol: 1 },
                { time: 1, vol: 0 }
            ],
            duration: .05,
            volume: 1,
        })
        feedback!.innerHTML = `${beats}, ${metronome.currentPeriod}`
    })

    section.querySelector('button[data-start]')?.addEventListener('click', () => {
        metronome.start()
    })
    section.querySelector('button[data-stop]')?.addEventListener('click', () => {
        metronome.stop()
    })
    section.querySelector('button[data-fast]')?.addEventListener('click', () => {
        metronome.changePeriod(Math.max(100, metronome.currentPeriod - 100))
    })
    section.querySelector('button[data-slow]')?.addEventListener('click', () => {
        metronome.changePeriod(Math.min(2000, metronome.currentPeriod + 100))
    })

    return section
}

export const createSection = (title: string, children:HTMLElement[] = []) => {
    const section = document.createElement('section')
    section.innerHTML = `<header>${title}</header>`
    children.forEach(child => section.appendChild(child))
    document.body.appendChild(section)
    return section
}