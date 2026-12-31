/**
 * What the iPhone Companion's engine bundle holds (`tset-client/ios/Guard/build_engine.mjs`, IOSC-3):
 * the plan, and the plan with the shield's words, which is what the Companion runs.
 */
import { planForIphone, type IosPlanInput } from './iosPlan'
import { withShieldWords, type IosPlanWithWords } from './iosShieldWords'

export { planForIphone } from './iosPlan'

export function companionPlan(input: IosPlanInput): IosPlanWithWords {
  const labels = Object.fromEntries((input.installedApps ?? []).map((app) => [app.pkg, app.label]))
  return withShieldWords(planForIphone(input), labels, input.locale)
}
