// Shared by Button and IconButton. A caller that sets a colour through `className` (a bg, text-colour or
// border-colour class, in any state) takes that property over in every state: the component's token classes
// for it are dropped, so its hover, pressed, focus and disabled colours can't fight the override (on-photo
// outline buttons, red-text Delete buttons, an icon button kept grey while its menu is open).
const COLOUR = {
  bg: /^(?:[\w-]+:)*bg-(?!clip|cover|contain|center|none|fixed|local|scroll|repeat|no-repeat|origin|blend|gradient)/,
  text: /^(?:[\w-]+:)*text-(?!\d|left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)/,
  border: /^(?:[\w-]+:)*border-(?!\d|[trblxyse]\b|[trblxyse]-\d|solid|dashed|dotted|double|none|hidden|collapse|separate|spacing)/,
}

/** `classes` minus the colour properties the caller's `className` sets. */
export function withoutOverridden(classes, className) {
  const own = (className ?? '').split(/\s+/).filter(Boolean)
  const taken = Object.keys(COLOUR).filter((k) => own.some((c) => COLOUR[k].test(c)))
  return taken.length ? classes.split(' ').filter((c) => !taken.some((k) => COLOUR[k].test(c))).join(' ') : classes
}
