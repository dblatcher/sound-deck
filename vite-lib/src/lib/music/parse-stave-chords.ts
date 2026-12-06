import { isNote, isOctive, Note, Octive, PitchedNote } from "../notes";
import { StaveNote } from "./types";

type Chord = {
    beats: number;
    notesAndOctives: {
        octive: Octive;
        note: Note;
    }[];
}



// const parsedChord = parseStaveChords('[3,A4][1][3,B4][1][4,C5,E5,Bb4]')


const BRACKET_SET_PATTERN = /\[[^\[\]]*\]/gm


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