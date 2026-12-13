import ch01 from '../content/chapters/01.md?raw';
import ch02 from '../content/chapters/02.md?raw';
import ch03 from '../content/chapters/03.md?raw';
import ch04 from '../content/chapters/04.md?raw';
import ch05 from '../content/chapters/05.md?raw';
import ch06 from '../content/chapters/06.md?raw';
import ch07 from '../content/chapters/07.md?raw';
import ch08 from '../content/chapters/08.md?raw';
import ch09 from '../content/chapters/09.md?raw';
import ch10 from '../content/chapters/10.md?raw';
import ch11 from '../content/chapters/11.md?raw';
import ch12 from '../content/chapters/12.md?raw';
import ch13 from '../content/chapters/13.md?raw';
import ch14 from '../content/chapters/14.md?raw';
import ch15 from '../content/chapters/15.md?raw';
import ch16 from '../content/chapters/16.md?raw';
import ch17 from '../content/chapters/17.md?raw';
import ch18 from '../content/chapters/18.md?raw';
import ch19 from '../content/chapters/19.md?raw';
import ch20 from '../content/chapters/20.md?raw';
import ch21 from '../content/chapters/21.md?raw';
import ch22 from '../content/chapters/22.md?raw';

export interface ChapterItem {
  number: number;
  partNumber: number;
  title: string;
  fullHeading: string;
  content: string;
  body: string;
  wordCount: number;
  readingMinutes: number;
}

export interface BookPart {
  number: number;
  roman: string;
  title: string;
  epigraph: string;
  chapters: ChapterItem[];
  totalWords: number;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function parseChapter(number: number, partNumber: number, raw: string): ChapterItem {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  const lines = normalized.split('\n');
  const firstHeadingLine = lines[0]?.replace(/^###\s+/, '').trim() || `Chapter ${number}`;
  const colonIdx = firstHeadingLine.indexOf(':');
  const title = colonIdx >= 0 ? firstHeadingLine.slice(colonIdx + 1).trim() : firstHeadingLine;

  let bodyStartIdx = 1;
  while (bodyStartIdx < lines.length && (lines[bodyStartIdx].trim() === '' || lines[bodyStartIdx].trim() === '---')) {
    bodyStartIdx++;
  }

  const body = lines.slice(bodyStartIdx).join('\n').trim();
  const wordCount = countWords(body);

  return {
    number,
    partNumber,
    title,
    fullHeading: firstHeadingLine,
    content: normalized,
    body,
    wordCount,
    readingMinutes: Math.max(1, Math.round(wordCount / 235)),
  };
}

export const CHAPTERS: ChapterItem[] = [
  parseChapter(1, 1, ch01),
  parseChapter(2, 1, ch02),
  parseChapter(3, 1, ch03),
  parseChapter(4, 1, ch04),
  parseChapter(5, 1, ch05),
  parseChapter(6, 2, ch06),
  parseChapter(7, 2, ch07),
  parseChapter(8, 2, ch08),
  parseChapter(9, 2, ch09),
  parseChapter(10, 2, ch10),
  parseChapter(11, 3, ch11),
  parseChapter(12, 3, ch12),
  parseChapter(13, 3, ch13),
  parseChapter(14, 3, ch14),
  parseChapter(15, 3, ch15),
  parseChapter(16, 3, ch16),
  parseChapter(17, 4, ch17),
  parseChapter(18, 4, ch18),
  parseChapter(19, 4, ch19),
  parseChapter(20, 4, ch20),
  parseChapter(21, 4, ch21),
  parseChapter(22, 4, ch22),
];

const PART_DEFINITIONS = [
  {
    number: 1,
    roman: 'I',
    title: 'Formation and Early Discipline',
    epigraph: 'Postwar Leningrad stairwells, Anatoly Rakhlin\'s training mat, law classrooms, Dresden, and the crucible of St. Petersburg.',
  },
  {
    number: 2,
    roman: 'II',
    title: 'Restoration and State Consolidation',
    epigraph: 'Stabilizing shattered institutions, confronting security trials, rebuilding fiscal foundations, and governing sustained authority.',
  },
  {
    number: 3,
    roman: 'III',
    title: 'Sovereignty, Infrastructure, and Global Pivot',
    epigraph: 'Weathering global financial shocks, Sochi and Moscow pageantry, agricultural self-reliance, and Arctic-Eurasian corridors.',
  },
  {
    number: 4,
    roman: 'IV',
    title: 'Resilience, Transformation, and Assessment',
    epigraph: 'Real-time digital taxation, industrial pivoting, everyday social endurance, the limits of centralization, and closing reflections.',
  }
];

export const PARTS: BookPart[] = PART_DEFINITIONS.map((def) => {
  const partChapters = CHAPTERS.filter((c) => c.partNumber === def.number);
  return {
    ...def,
    chapters: partChapters,
    totalWords: partChapters.reduce((acc, c) => acc + c.wordCount, 0),
  };
});

export const AUTHORS_NOTE = `From a fifth-floor communal stairwell on Baskov Lane in 1952 to St. Petersburg, Moscow, Arctic shipping corridors, and over two decades at the Kremlin, this biography traces character forged under scarcity and sustained across profound historical contention.

Thank you for reading The Life of Vladimir Vladimirovich Putin by Walusimbi Leon.`;

export const TOTAL_WORDS =
  CHAPTERS.reduce((acc, c) => acc + c.wordCount, 0) + countWords(AUTHORS_NOTE);
