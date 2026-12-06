import { playMusic } from "../src/lib/music/play-music";
import { EnhancedStave } from "../src/lib/music/staves";
import { PitchedNote } from "../src/lib/notes";
import { mySoundDeck } from "./demo-utils";

const cNote = new PitchedNote('C', 4);
const eNote = new PitchedNote('Eb', 4);
const gNote = new PitchedNote('G', 4);
const bFlatNote = new PitchedNote('Bb', 4);

export const playTestChord = () => {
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
}

export const getLouder = () => {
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

                , 1)
        ]
        , 3, false)
}