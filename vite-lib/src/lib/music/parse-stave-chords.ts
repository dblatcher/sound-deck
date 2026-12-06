import { isNote, isOctive, Note, Octive, PitchedNote } from "../notes";
import { StaveNote } from "./types";

type ChordOrRest = {
    type: 'ChordOrRest'
    beats: number;
    notesAndOctives: {
        octive: Octive;
        note: Note;
    }[];
}
type Modifier = {
    type: 'Modifier'
    dynamic?: number
}

const DYNAMIC_MARKS = {
    ppp: .125,
    pp: .25,
    p: .5,
    m: 1,
    f: 1.5,
    ff: 1.75,
    fff: 2
}

// const parsedChord = parseStaveChords('[3,A4][1][pp][3,B4][1][4,C5,E5,Bb4]')


const BRACKET_SET_PATTERN = /\[[^\[\]]*\]/gm


const parseNoteAndOctive = (noteToken: string) => {
    noteToken = noteToken.trim()
    const octive = Number(noteToken.substring(noteToken.length - 1))
    const note = noteToken.substring(0, noteToken.length - 1).trim()
    if (isOctive(octive) && isNote(note)) {
        return [{ octive, note }]
    }
    return []
}

const parseCordOrRest = (beats: number, noteStrings: string[]): ChordOrRest => ({
    type: 'ChordOrRest',
    beats,
    notesAndOctives: noteStrings.flatMap(parseNoteAndOctive)
})

const parseModifier = (tokens: string[]): Modifier => {
    const modifier: Modifier = {
        type: 'Modifier',
    }
    tokens.forEach(token => {
        switch (token) {
            case 'ppp':
            case 'pp':
            case 'p':
            case 'm':
            case 'f':
            case 'ff':
            case 'fff':
                modifier.dynamic = DYNAMIC_MARKS[token]
        }
    })

    return modifier
}

const parseTokenSet = (tokens: string[]): ChordOrRest | Modifier => {
    const [firstToken, ...restOfTokens] = tokens;
    const beats = Number(firstToken)
    if (isNaN(beats)) {
        return parseModifier(tokens)
    }
    return parseCordOrRest(beats, restOfTokens)
}

export const parseStaveChords = (input: string): StaveNote[] => {

    const sets = Array.from(input.matchAll(BRACKET_SET_PATTERN)).map(match => match[0])

    const separatedSets = sets.map(set => set
        .replaceAll("[", '')
        .replaceAll("]", '')
        .split(",")
        .filter(member => member.length > 0)
    ).filter(set => set.length > 0)

    const bracketedSets = separatedSets.map(parseTokenSet);
    const staveNotes: StaveNote[] = []
    let beatAt = 1
    let dynamicVolume = DYNAMIC_MARKS.m

    bracketedSets.forEach(ChordOrModifier => {
        if (ChordOrModifier.type === 'Modifier') {
            dynamicVolume = ChordOrModifier.dynamic ?? dynamicVolume;
        }

        if (ChordOrModifier.type === 'ChordOrRest') {
            ChordOrModifier.notesAndOctives.forEach(noteAndOctive => {
                const staveNote: StaveNote = {
                    beats: ChordOrModifier.beats,
                    atBeat: beatAt,
                    note: new PitchedNote(noteAndOctive.note, noteAndOctive.octive),
                    volume: dynamicVolume,
                }
                staveNotes.push(staveNote)
            })

            beatAt += ChordOrModifier.beats;
        }

    })

    return staveNotes
}