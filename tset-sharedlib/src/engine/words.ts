/**
 * What a block says first, by the step that decided (HAT-737, ENG-1e). Decided 2026-12-06: the web's
 * block page, a computer's block window, Android's shield and the iPhone's say the same sentence for
 * the same step. Block all keeps a line per surface, as a page and an app are different things; time
 * limits and allowed hours are the usage rows' own words (`usageRowWords`, HAT-979), alike already.
 *
 * The sentences are the device words (`deviceShieldStrings.ts`), which Android's strings are written
 * from, so a phone cannot say other words either.
 */
import { shieldString } from '../restrictions/deviceShieldStrings'

export type HeadlineStep = 'family-downtime' | 'checkin' | 'earn-access'

/**
 * "Family Downtime", "Daily Check-in first", "Roblox is locked", "Games and YouTube are locked".
 * Earn access names what is locked when it is known, and with nothing named, "Finish what comes first".
 */
export function blockHeadline(step: HeadlineStep, locked?: { what: string; plural?: boolean } | null): string {
  switch (step) {
    case 'family-downtime':
      return shieldString('shield_family_downtime')
    case 'checkin':
      return shieldString('shield_checkin')
    case 'earn-access':
      if (!locked?.what) return shieldString('shield_earn_access')
      return shieldString(locked.plural ? 'shield_earn_access_locked_plural' : 'shield_earn_access_locked', locked.what)
  }
}
