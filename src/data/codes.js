import {
  EssentialServicesIcon,
  RapidResponseIcon,
  StrokeIcon,
  TraumaIcon,
} from '../components/icons/CodeIcons.jsx';

/**
 * The 14 wheel segments, in clockwise order starting at 12 o'clock.
 * Icon codes are spread around the wheel (indices 2, 5, 9, 12) so the light
 * slices never touch, and the two darkest colours (Black, Brown) are apart.
 *
 * kind: 'color' → the wheel shows the colour only; player says what it MEANS
 *       'icon'  → the wheel shows the pictogram only; player NAMES the code
 *
 * clue:   what the player sees, for screen readers (never gives the answer).
 */
export const CODES = [
  {
    id: 'red',
    kind: 'color',
    name: 'Code Red',
    label: 'RED',
    meaning: 'Fire',
    color: '#D7372B',
    text: '#FFFFFF',
  },
  {
    id: 'yellow',
    kind: 'color',
    name: 'Code Yellow',
    label: 'YELLOW',
    meaning: 'Mass Casualties',
    color: '#F6C21C',
    text: '#1C1A12',
  },
  {
    id: 'white',
    kind: 'icon',
    name: 'Code White',
    label: 'WHITE',
    meaning: 'Loss of Essential Services',
    detail: 'Power, water, IT/network or medical records unavailable.',
    icon: EssentialServicesIcon,
    clue: 'Pictogram of a globe, a lightning bolt, a document and a water drop',
    color: '#FFFFFF',
    text: '#0B2545',
  },
  {
    id: 'blue',
    kind: 'color',
    name: 'Code Blue',
    label: 'BLUE',
    meaning: 'Cardiac Arrest / Medical Emergency',
    color: '#1E6FC8',
    text: '#FFFFFF',
  },
  {
    id: 'orange',
    kind: 'color',
    name: 'Code Orange',
    label: 'ORANGE',
    meaning: 'Obstetric Emergency',
    color: '#E25A1C',
    text: '#FFFFFF',
  },
  {
    id: 'stroke',
    kind: 'icon',
    name: 'Code Stroke',
    label: 'STROKE',
    meaning: 'Stroke Patient',
    detail: 'Suspected acute stroke — activate the stroke team immediately.',
    icon: StrokeIcon,
    clue: 'Pictogram of a head in profile with a brain',
    color: '#F1F4F8',
    text: '#0B2545',
  },
  {
    id: 'green',
    kind: 'color',
    name: 'Code Green',
    label: 'GREEN',
    meaning: 'Medical Evacuation',
    color: '#1C8A4C',
    text: '#FFFFFF',
  },
  {
    id: 'pink',
    kind: 'color',
    name: 'Code Pink',
    label: 'PINK',
    meaning: 'Child Abduction',
    color: '#F5B3C8',
    text: '#4A1430',
  },
  {
    id: 'black',
    kind: 'color',
    name: 'Code Black',
    label: 'BLACK',
    meaning: 'Bomb Threat / Suspicious Object',
    color: '#1D1F24',
    text: '#FFFFFF',
  },
  {
    id: 'rrt',
    kind: 'icon',
    name: 'Code RRT',
    label: 'RRT',
    meaning: 'Rapid Response Team',
    detail: 'Deteriorating patient — call the rapid response team to the bedside.',
    icon: RapidResponseIcon,
    clue: 'Pictogram of a team of three people inside a circular arrow',
    color: '#FFFFFF',
    text: '#0B2545',
  },
  {
    id: 'purple',
    kind: 'color',
    name: 'Code Purple',
    label: 'PURPLE',
    meaning: 'Missing Adult',
    color: '#6B3FA0',
    text: '#FFFFFF',
  },
  {
    id: 'silver',
    kind: 'color',
    name: 'Code Silver',
    label: 'SILVER',
    meaning: 'Aggressive Person',
    color: '#AEB5BE',
    text: '#151B24',
  },
  {
    id: 'trauma',
    kind: 'icon',
    name: 'Code Trauma',
    label: 'TRAUMA',
    meaning: 'Emergency Trauma Patient',
    detail: 'Major trauma arrival — trauma team to the emergency department.',
    icon: TraumaIcon,
    clue: 'Pictogram of an injured person with an arm sling and a crutch',
    color: '#F1F4F8',
    text: '#0B2545',
  },
  {
    id: 'brown',
    kind: 'color',
    name: 'Code Brown',
    label: 'BROWN',
    meaning: 'Hazardous Contamination',
    color: '#6E3B20',
    text: '#FFFFFF',
  },
];

export const SEGMENT_COUNT = CODES.length; // 14
export const CODES_BY_ID = Object.fromEntries(CODES.map((c) => [c.id, c]));

/** The question the player is asked for a given code. */
export const promptFor = (code) =>
  code.kind === 'icon' ? 'Which emergency code is this?' : 'What does this colour code mean?';
