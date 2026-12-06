import { EnhancedStave, parseStaveChords, parseStaveNotes, PitchedNote, playMusic } from "../src";
import { getLouder, playTestChord } from "./coded-music";
import { createSection, makeMetronmeWidget, makePlayButton, mySoundDeck } from "./demo-utils";

createSection('sounds', [
    makePlayButton('tone 1', () => mySoundDeck.playTone({
        type: 'sawtooth',
        frequency: 600,
        endFrequency: 800,
        duration: 1,
        volume: 0.05,
    })),
    makePlayButton('tone2', () => mySoundDeck.playTone({
        type: 'square',
        frequency: 200,
        endFrequency: 800,
        duration: .5,
        volume: 0.05,
    })),
    makePlayButton('noise', () => mySoundDeck.playNoise({
        frequency: 1800,
        endFrequency: 800,
        duration: 2,
        volume: 0.4,
    }))
])



const odeToJoy = parseStaveNotes(`
E4...E...F...G...|G...F...E...D...|C...C...D...E...|E...D...D.......|
 E...E...F...G...|G...F...E...D...|C...C...D...E...|D...C...C.......|
`)
const parsedChord = parseStaveChords('[3,A4][1][3,B4][1][4,C5,E5,Bb4]')

createSection('parsed music', [
    makePlayButton('ode to joy', () =>
        playMusic(mySoundDeck)(
            [
                new EnhancedStave({
                    soundType: 'tone',

                }, odeToJoy)
            ]
            , 6, false)),
    makePlayButton('parsed chord', () =>
        playMusic(mySoundDeck)(
            [
                new EnhancedStave({
                    soundType: 'tone',

                }, parsedChord)
            ]
            , 6, false))
])

createSection('coded music', [
    makePlayButton('test chord', playTestChord),
    makePlayButton('getting louder', getLouder)
])





document.body.appendChild(makeMetronmeWidget())
