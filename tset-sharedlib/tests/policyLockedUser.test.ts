/**
 * Who is a child: the one rule the apps (`isPolicyLockedUser`, which keeps a child signed in and
 * restricted) and the server (`isChildSignIn`, a sign-in that never ends by time, SEC-7) both read.
 */
import { isPolicyLockedUser } from '../src/restrictions/restrictionState.utils'

describe('isPolicyLockedUser', () => {
  const thisYear = new Date().getFullYear()
  const born = (yearsAgo: number) => ({ y: thisYear - yearsAgo, m: 1, d: 1 })

  it('is true for a restricted account, whatever its age or birth date', () => {
    expect(isPolicyLockedUser({ type: 'restricted' })).toBe(true)
    expect(isPolicyLockedUser({ type: 'restricted', dob: born(40) })).toBe(true)
  })

  it('is true for anyone under 18 who is not an admin', () => {
    expect(isPolicyLockedUser({ dob: born(10) })).toBe(true)
    expect(isPolicyLockedUser({ type: null, dob: born(17) })).toBe(true)
  })

  it('is false for an admin under 18, an adult, and someone with no birth date', () => {
    expect(isPolicyLockedUser({ type: 'admin', dob: born(16) })).toBe(false)
    expect(isPolicyLockedUser({ dob: born(19) })).toBe(false)
    expect(isPolicyLockedUser({ type: 'admin' })).toBe(false)
    expect(isPolicyLockedUser({ dob: null })).toBe(false)
  })

  it('is false for no user', () => {
    expect(isPolicyLockedUser(null)).toBe(false)
    expect(isPolicyLockedUser(undefined)).toBe(false)
  })
})
