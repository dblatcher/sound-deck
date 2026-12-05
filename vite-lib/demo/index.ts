import { EnhancedStave, MusicControl, parseStaveNotes, PitchedNote, playMusic, SoundControl, SoundDeck, Metronome, parseStaveChords } from "../src";

const mySoundDeck = new SoundDeck(undefined, true);

const makePlayButton = (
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

const odeToJoy = parseStaveNotes(`
E4...E...F...G...|G...F...E...D...|C...C...D...E...|E...D...D.......|
 E...E...F...G...|G...F...E...D...|C...C...D...E...|D...C...C.......|
`)


document.body.appendChild(makePlayButton('tone 1', () => mySoundDeck.playTone({
    type: 'sawtooth',
    frequency: 600,
    endFrequency: 800,
    duration: 1,
    volume: 0.05,
})))

document.body.appendChild(makePlayButton('tone2', () => mySoundDeck.playTone({
    type: 'square',
    frequency: 200,
    endFrequency: 800,
    duration: .5,
    volume: 0.05,
})))
document.body.appendChild(makePlayButton('noise', () => mySoundDeck.playNoise({
    frequency: 1800,
    endFrequency: 800,
    duration: 2,
    volume: 0.4,
})))
document.body.appendChild(makePlayButton('ode to joy', () =>
    playMusic(mySoundDeck)(
        [
            new EnhancedStave({
                soundType: 'tone',

            }, odeToJoy)
        ]
        , 6, false)));


const parsedChord = parseStaveChords('[3,A4][1][3,B4][1][4,C5,E5,Bb4]')

document.body.appendChild(makePlayButton('parsed chord', () =>
    playMusic(mySoundDeck)(
        [
            new EnhancedStave({
                soundType: 'tone',

            }, parsedChord)
        ]
        , 6, false)));

document.body.appendChild(makePlayButton('test chord', () => {

    const cNote = new PitchedNote('C', 4);
    const eNote = new PitchedNote('Eb', 4);
    const gNote = new PitchedNote('G', 4);
    const bFlatNote = new PitchedNote('Bb', 4);
    const betweenBeats = 1

    return playMusic(mySoundDeck)(
        [
            new EnhancedStave({
                soundType: 'tone',
                type: 'square',
            }, [
                {
                    beats: 2,
                    atBeat: 2 + betweenBeats * 0,
                    note: cNote
                },
                ...([cNote, eNote].map(note => ({
                    beats: 2,
                    atBeat: 2 + betweenBeats * 1,
                    note,
                }))),
                ...([cNote, eNote, gNote].map(note => ({
                    beats: 2,
                    atBeat: 2 + betweenBeats * 2,
                    note,
                    volume: 3,
                }))),
                ...([cNote, eNote, gNote, bFlatNote].map(note => ({
                    beats: 8,
                    atBeat: 2 + betweenBeats * 3,
                    note,
                    volume: .5
                }))),

            ], .5)
        ]
        , 6, false)
}));

document.body.appendChild(makePlayButton('getting louder', () => {
    const cNote = new PitchedNote('C', 4);
    return playMusic(mySoundDeck)(
        [
            new EnhancedStave({
                soundType: 'tone',
                type: 'sawtooth',
            }, [.05, .1, .2, .4, .8].map((volume, index) => (
                {
                    atBeat: 1 + (4 * index),
                    note: cNote,
                    beats: 3,
                    volume
                }))

                , .25)
        ]
        , 3, false)
}));

const makeMetronmeWidget = () => {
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

document.body.appendChild(makeMetronmeWidget())
