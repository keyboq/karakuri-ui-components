/** Browser globals for the classic script karakuri.js. Include this file in tsconfig. */
export type Finish = 'gold' | 'silver' | 'copper' | 'maple' | 'walnut'
export type SwitchType = 'rack' | 'walnut' | 'signal' | 'turn'
export type ContactScene = 'lever' | 'rocker' | 'rotary' | 'pull'
export type LoaderScene = 'factory' | 'spring' | 'railway' | 'watch' | 'mesh' | 'gauge' | 'planet' | 'parade' | 'postage' | 'yoke' |
  'ferris' | 'regatta' | 'filmstrip' | 'chimes' | 'freight' | 'roastery' |
  'silkgauge' | 'fishdance' | 'watermill' | 'snowfall'
export type StageScene = 'town' | 'train' | 'mill' | 'cuckoo' | 'wind' | 'port' | 'air' |
  'garden' | 'fair' | 'sky' | 'riding' | 'bamboo' | 'peach' | 'coach' |
  'turtle' | 'bear' | 'bloom' | 'kettle' | 'race' | 'bremen' | 'bean' | 'frog' |
  'cave' | 'bridge' | 'pegasus' | 'solar' |
  'abyss' | 'luna' | 'ballet' | 'airfield' | 'belfry' | 'water' | 'koi' | 'matsuri' | 'forge' | 'acorn' |
  'loom' | 'bowl' | 'grapes' | 'singer' | 'petal' | 'soldier' | 'icarus' | 'jade' | 'tea' |
  'cat' | 'hats' | 'steam' | 'treasure' | 'ink' | 'alpine' | 'coffee' | 'north' | 'ice' |
  'roundabout' | 'axes' | 'blimp' | 'woodpecker' | 'hoist' | 'cinema' |
  'blossom' | 'sukui' | 'sozu' | 'snowman'
export type ButtonScene = 'camera' | 'letter' | 'press' | 'windup' |
  'seal' | 'call' | 'turbine' | 'explore' | 'rewind' | 'light' | 'gift' | 'imprint' | 'pounce' |
  'sunrise' | 'screening' | 'liftbox' |
  'flourish' | 'jump' | 'dewdrop' | 'bound'
export type CheckScene = 'bolt' | 'flag' | 'shutters' | 'semaphore' | 'clasp' | 'porthole'
export type ChoiceScene = 'bank' | 'selector' | 'signalbox' | 'belt' | 'compass' | 'pistons'
export type RangeScene = 'calipers' | 'bobbin' | 'brackets' | 'thermoscale'
export type CompareScene = 'alloy' | 'foliage' | 'enamel' | 'nocturne'
export type SliderScene = 'fader' | 'dial' | 'aperture' | 'jack' | 'crank' | 'telescope'
export type StepperScene = 'drum' | 'vernier' | 'maltese' | 'abacus' | 'ratchet' | 'stack'
export type TabsScene = 'rail' | 'keybank' | 'gantry' | 'folders'
export type PagerScene = 'roller' | 'folio' | 'splice' | 'waypoint'
export type RatingScene = 'wheels' | 'gems' | 'filament' | 'rosette' | 'stars' | 'pearls'
export type MeterScene = 'boiler' | 'fulcrum' | 'column' | 'altitude' | 'pulley'
export type CounterScene = 'miles' | 'flaps' | 'punch' | 'needles' | 'studs'
export type SelectScene = 'telegraph' | 'shuttle' | 'sign' | 'junction' | 'liftgate'
export type SearchScene = 'keys' | 'loupe' | 'radar' | 'typebar'
export type PlaybackScene = 'reels' | 'record' | 'cylinder' | 'flywheel' | 'metronome'
export type ColorScene = 'prism' | 'bulb' | 'vial' | 'kaleido'
export type DateScene = 'calendar' | 'stampdate' | 'weekday' | 'months'
export type TimeScene = 'regulator' | 'fliptime' | 'dayarc' | 'timebars'
export type DisclosureScene = 'lock' | 'hinge' | 'scrollwork' | 'doors'
 | 'fan' | 'drawer'
export interface KarakuriLoaderElement extends HTMLElement {
  /** Null means that the amount of work is unknown. */
  value: number | null
  max: number
  paused: boolean
  /** Omit the surrounding plate or sky and inherit the host page text color. */
  transparent: boolean
}
export interface KarakuriButtonElement extends HTMLElement {
  disabled: boolean
}
export interface KarakuriCheckElement extends KarakuriButtonElement {
  checked: boolean
  value: string
}
export interface KarakuriStageElement extends HTMLElement {
  /** Omit the painted scenery, vignette and ambient particles. */
  transparent: boolean
}
export interface KarakuriSwitchElement extends KarakuriCheckElement {
  /** Full travel in milliseconds, 100 to 10000. Defaults to the scene timing. */
  duration: number
}
export interface KarakuriNumericElement extends KarakuriButtonElement {
  value: number
}
export interface KarakuriRangeElement extends KarakuriNumericElement {
  min: number
  max: number
  step: number
}
export interface KarakuriIntervalElement extends KarakuriRangeElement {
  /** Inclusive upper value. The lower value is read from value. */
  end: number
}
export interface KarakuriChoiceElement extends KarakuriNumericElement {
  /** Three labels. Set them via the options attribute, separated by |. */
  readonly options: string[]
}
export interface KarakuriPagerElement extends KarakuriNumericElement {
  max: number
}
export interface KarakuriDisclosureElement extends KarakuriButtonElement {
  open: boolean
}
export interface KarakuriSelectElement extends KarakuriNumericElement {
  readonly choices: string[]
}
export interface KarakuriFieldElement extends KarakuriButtonElement {
  value: string
}
declare global {
  interface HTMLElementTagNameMap {
    'karakuri-meter': KarakuriRangeElement
    'karakuri-counter': KarakuriRangeElement
    'karakuri-select': KarakuriSelectElement
    'karakuri-search': KarakuriFieldElement
    'karakuri-playback': KarakuriCheckElement
    'karakuri-color': KarakuriFieldElement
    'karakuri-date': KarakuriFieldElement
    'karakuri-time': KarakuriFieldElement
    'karakuri-switch': KarakuriSwitchElement
    'karakuri-stage': KarakuriStageElement
    'karakuri-contact': KarakuriCheckElement
    'karakuri-loader': KarakuriLoaderElement
    'karakuri-button': KarakuriButtonElement
    'karakuri-check': KarakuriCheckElement
    'karakuri-choice': KarakuriChoiceElement
    'karakuri-compare': KarakuriRangeElement
    'karakuri-range': KarakuriIntervalElement
    'karakuri-slider': KarakuriRangeElement
    'karakuri-stepper': KarakuriRangeElement
    'karakuri-tabs': KarakuriChoiceElement
    'karakuri-pager': KarakuriPagerElement
    'karakuri-rating': KarakuriNumericElement
    'karakuri-disclosure': KarakuriDisclosureElement
  }
}
