/** Types for pages that load karakuri.js as a classic browser script. */
export type Finish = 'gold' | 'silver' | 'copper' | 'maple' | 'walnut'
export type LoaderScene = 'factory' | 'spring' | 'railway' | 'watch'
export type StageScene = 'town' | 'train' | 'mill' | 'cuckoo' | 'wind' | 'port' | 'air' | 'garden' | 'fair' | 'sky'
export type ButtonScene = 'camera' | 'letter'
export interface KarakuriLoaderElement extends HTMLElement {
  /** Null means that the amount of work is unknown. */
  value: number | null
  max: number
  paused: boolean
}
export interface KarakuriSwitchElement extends HTMLElement {
  checked: boolean
  disabled: boolean
}
export interface KarakuriButtonElement extends HTMLElement {
  disabled: boolean
}
declare global {
  interface HTMLElementTagNameMap {
    'karakuri-switch': KarakuriSwitchElement
    'karakuri-stage': HTMLElement
    'karakuri-loader': KarakuriLoaderElement
    'karakuri-button': KarakuriButtonElement
  }
}
