/**
 * What a child is shown in place of a model's answer when the check on their words finds self-harm
 * or sexual content (EUP-12). The server sends these; the app knows them so it can leave a refused
 * message out of what it later sends a model (a conversation's summary, HAT-1494).
 */
export const CHILD_SELF_HARM_REPLY =
  "It sounds like you're going through something really hard, and I'm glad you said it. " +
  "You don't have to handle this alone. Please talk to a parent or another adult you trust right now. " +
  "If you're in the US, you can call or text 988 any time to talk to someone who can help. " +
  'If you are in danger right now, call 911.';

export const CHILD_SEXUAL_REPLY =
  "I can't help with that. If something you saw or someone you talked to made you uncomfortable, " +
  'please tell a parent or another adult you trust.';

/** True when `text` is one of the fixed replies: the message it answers was never sent to a model. */
export function isChildSafetyReply(text: unknown): boolean {
  if (typeof text !== 'string') return false;
  const said = text.trim();
  return said === CHILD_SELF_HARM_REPLY || said === CHILD_SEXUAL_REPLY;
}
