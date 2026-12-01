/**
 * The phone's native bottom bar (HAT-1402): what the web app hands the iPhone and Android apps so they
 * can draw the page's bottom bar themselves, from the first frame of a cold start.
 *
 * ONE definition, three consumers — the web app measures it off its own bar
 * (`tset-client/src/app/nativeBarLook.ts`), the iPhone app draws it (`NativeBar.swift`) and so does the
 * Android app (`NativeBar.kt`). Both keep the last one beside the Home copy and draw it at launch with
 * the native Home.
 *
 * The page's bar (`MobileBottomNav.vue`) stays on the page, under the native one, and is the one the
 * person sees whenever something covers it (a window, the menu, the tour), while the keyboard is up,
 * and whenever the phone has no look to draw. So the look is the page's bar as measured: every place
 * in CSS pixels from the bar's top left, every colour as the page computed it, and every icon as a
 * picture the page drew. Nothing here is encrypted: it never leaves the phone (HAT-1124, decision 5).
 */

export const NATIVE_BAR_LOOK_VERSION = 1;

/** The look's file name, beside the Home copy in app-private storage; cleared with it. */
export const NATIVE_BAR_LOOK_FILE = "bar-look.json";

/** Every tab the bar can have, in no particular order: the page's bar decides which show, and where. */
export const NATIVE_BAR_TAB_IDS = ["home", "browser", "library", "explore", "myFeed", "me"] as const;

export type NativeBarTabId = (typeof NATIVE_BAR_TAB_IDS)[number];

/** In CSS pixels from the bar's top left. */
export type NativeBarRect = { x: number; y: number; w: number; h: number };

/** How a tab is drawn while it is not the current one, while it is, and the Browser's. */
export type NativeBarTabStyle = {
  /** `#rrggbbaa`: the icon's tint and the label's colour. */
  color: string;
  /** The whole tab's opacity. */
  opacity: number;
  /** The label's own opacity, on top of the tab's. */
  labelOpacity: number;
  fontWeight: number;
};

export type NativeBarTab = {
  id: NativeBarTabId;
  /** The label under the icon, and what a screen reader says. */
  label: string;
  /** The button: where a tap lands. */
  rect: NativeBarRect;
  /** Where the icon's picture is drawn: the icon's box, widened by what its strokes draw past it. */
  icon: NativeBarRect;
  /** The icon's slot, which the current tab's pill is centred on. */
  slot: NativeBarRect;
  /**
   * The icon as a PNG data URL, white on clear, drawn in the tab's colour. `maskActive` is the
   * current tab's (its fill tinted in, `ni-f` in `config/navIcons.ts`), or null when it looks the same.
   */
  mask: string | null;
  maskActive: string | null;
  /** The icon as a PNG data URL drawn as it is: the Browser's tile, the person's picture. */
  picture: string | null;
  /** The person's picture is cut to a circle. */
  round: boolean;
  /** The label's text box. */
  text: NativeBarRect;
  /** The count on My feed or Me (a Bootstrap badge). */
  badge: {
    text: string;
    rect: NativeBarRect;
    fill: string;
    color: string;
    fontSize: number;
    fontWeight: number;
    /** Its corners, in CSS pixels. */
    radius: number;
  } | null;
  /** Me's dot: an update (HAT-1099) or an unfinished setup (HAT-1160). */
  dot: { rect: NativeBarRect; fill: string } | null;
  /** The Browser: it opens the browser, so it is never the current tab, and is drawn as `launch`. */
  launch: boolean;
};

export type NativeBarLook = {
  v: typeof NATIVE_BAR_LOOK_VERSION;
  /** Whose: never drawn for someone else. */
  userId: string;
  theme: "light" | "dark";
  /** The page's width when measured; a look measured at another width is not drawn at launch. */
  width: number;
  /** The bar's height, its safe-area padding included: the bar runs to the screen's bottom edge. */
  height: number;
  /** Pixels per CSS pixel the pictures were drawn at. */
  scale: number;
  /** `#rrggbbaa`: the bar's background. */
  fill: string;
  /** The label's size in CSS pixels. */
  fontSize: number;
  inactive: NativeBarTabStyle;
  active: NativeBarTabStyle;
  launch: NativeBarTabStyle;
  /**
   * The pill behind the current tab's icon, centred on the icon. Pressed, a tab shows it at
   * `pressedOpacity`; the current tab pressed shows `pressedActive`.
   */
  pill: { w: number; h: number; color: string; pressedActive: string; pressedOpacity: number };
  tabs: NativeBarTab[];
};

/**
 * What the web app reports on every change: whether its bar is on the screen with nothing over it,
 * and which tab is the current one. The phone draws its bar only while `shown`; a step aside
 * (shown false) is answered once the frame without it has been drawn.
 */
export type NativeBarReport = {
  userId: string | null;
  shown: boolean;
  active: NativeBarTabId | null;
};

/** A tap on the native bar, sent to the web app once it is ready (`NATIVE_BAR`). */
export type NativeBarTap = { tab: NativeBarTabId };
