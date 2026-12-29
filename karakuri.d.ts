/** Browser globals for the classic script karakuri.js. Include this file in tsconfig. */
export type Finish = 'gold' | 'silver' | 'copper' | 'maple' | 'walnut'
export type SwitchType = 'rack' | 'walnut' | 'signal' | 'turn'
export type ContactScene = 'lever' | 'rocker' | 'rotary' | 'pull'
export type LoaderScene = 'factory' | 'spring' | 'railway' | 'watch' | 'mesh' | 'gauge'
export type StageScene = 'town' | 'train' | 'mill' | 'cuckoo' | 'wind' | 'port' | 'air' |
  'garden' | 'fair' | 'sky' | 'riding' | 'bamboo' | 'peach' | 'coach' |
  'turtle' | 'bear' | 'bloom' | 'kettle' | 'race' | 'bremen' | 'bean' | 'frog' |
  'cave' | 'bridge' | 'pegasus' | 'solar'
export type ButtonScene = 'camera' | 'letter' | 'press' | 'windup'
export type CheckScene = 'bolt' | 'flag'
export type ChoiceScene = 'bank' | 'selector'
export type SliderScene = 'fader' | 'dial'
export type StepperScene = 'drum' | 'vernier'
export type TabsScene = 'rail' | 'keybank'
export type PagerScene = 'roller' | 'folio'
export type RatingScene = 'wheels' | 'gems'
export type DisclosureScene = 'lock' | 'hinge'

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
declare global {
  interface HTMLElementTagNameMap {
    'karakuri-switch': KarakuriSwitchElement
    'karakuri-stage': KarakuriStageElement
    'karakuri-contact': KarakuriCheckElement
    'karakuri-loader': KarakuriLoaderElement
    'karakuri-button': KarakuriButtonElement
    'karakuri-check': KarakuriCheckElement
    'karakuri-choice': KarakuriChoiceElement
    'karakuri-slider': KarakuriRangeElement
    'karakuri-stepper': KarakuriRangeElement
    'karakuri-tabs': KarakuriChoiceElement
    'karakuri-pager': KarakuriPagerElement
    'karakuri-rating': KarakuriNumericElement
    'karakuri-disclosure': KarakuriDisclosureElement
  }
}
