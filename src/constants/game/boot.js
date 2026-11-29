import { PILOT } from './pilot.js'

// The game's loader (components/game/BootChecks.vue), on the game's own cell (the pixel pass's): the sync bar's
// `cells`, the spinner's turn while a check runs, `spinS`, and a reading typed in a character per `charMs`.
export const GAME_BOOT_LOOK = { cell: PILOT.cellPx, cells: 14, spinS: 0.4, charMs: 28 }
