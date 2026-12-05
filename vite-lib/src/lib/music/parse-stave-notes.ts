import { isNote, isOctive, Note, Octive, PitchedNote } from "../notes";
import { StaveNote } from "./types";

type Chord = {
    beats: number;
    notesAndOctives: {
        octive: Octive;
        note: Note;
    }[];
}

const NOTE_OR_REST_PATTERN = /[A,B,C,D,E,F,G,-][b,#]?([0-8]|[v,^]+)?\.*/gm;
const BRACKET_SET_PATTERN = /\[[^\[\]]*\]/gm



export const parseStaveNotes = (input: string): StaveNote[] => {
    const notesStrings = Array.from(input.matchAll(NOTE_OR_REST_PATTERN)).map(match => match[0])
    let currentOctive = 4
    let atBeat = 0

    if (notesStrings.length === 0) {
        return [
            {
                beats: 0,
                atBeat: 0
            }
        ]
    }

    const notes = notesStrings.map<StaveNote>(noteString => {
        const chars = noteString.split('')
        const noteOrRestSymbol = (chars[1] === 'b' || chars[1] === '#' ? chars.splice(0, 2).join('') : chars.splice(0, 1).join('')) as Note;
        const nextCharAsNumber = Number(chars[0])

        if (isOctive(nextCharAsNumber)) {
            currentOctive = nextCharAsNumber
            chars.shift()
        }

        let nextChar = chars[0];
        while (nextChar === 'v' || nextChar === '^') {
            if (nextChar === '^') {
                currentOctive++;
                chars.shift()
                nextChar = chars[0]
                continue;
            }
            currentOctive--;
            chars.shift()
            nextChar = chars[0]
        }

        const beats = (1 + chars.length) * .25
        const pitch = isNote(noteOrRestSymbol) && isOctive(currentOctive) ? new PitchedNote(noteOrRestSymbol, currentOctive) : undefined;
        const staveNote: StaveNote = {
            note: pitch,
            beats,
            atBeat: atBeat,
        }

        atBeat += beats
        return staveNote
    })
    return notes
}


const parseNoteAndOctive = (noteString: string) => {
    const octive = Number(noteString.substring(noteString.length - 1))
    const note = noteString.substring(0, noteString.length - 1).trim()
    if (isOctive(octive) && isNote(note)) {
        return [{ octive, note }]
    }
    return []
}

const parseSet = (set: string[]): Chord[] => {
    const [timeString, ...noteStrings] = set;
    const beats = Number(timeString)
    if (isNaN(beats)) {
        return []
    }
    return [{
        beats,
        notesAndOctives: noteStrings.flatMap(parseNoteAndOctive)
    }]
}

export const parseStaveChords = (input: string): StaveNote[] => {

    const sets = Array.from(input.matchAll(BRACKET_SET_PATTERN)).map(match => match[0])

    const separatedSets = sets.map(set => set
        .replaceAll("[", '')
        .replaceAll("]", '')
        .split(",")
        .filter(member => member.length > 0)
    ).filter(set => set.length > 0)

    const noteSets = separatedSets.flatMap(parseSet);
    const staveNotes: StaveNote[] = []
    let beatAt = 1

    noteSets.forEach(noteSet => {
        noteSet.notesAndOctives.forEach(noteAndOctive => {
            const staveNote: StaveNote = {
                beats: noteSet.beats,
                atBeat: beatAt,
                note: new PitchedNote(noteAndOctive.note, noteAndOctive.octive)
            }
            staveNotes.push(staveNote)
        })

        beatAt += noteSet.beats;

    })

    return staveNotes
}