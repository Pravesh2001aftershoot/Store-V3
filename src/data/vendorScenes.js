// Lab product photos that a client's own photo is painted into (components/ProductScene.jsx).
//
// A lab's product shots (here WHCC's) come with a sample photo inside the frame. The files in
// public/vendor/<lab>/ are "clean plates": the sample photo is painted out with the mat around it, so
// the client's photo can be drawn in its place at whatever size and crop the variant needs.
//
// Each scene is an image `w` × `h` px with `slots`, one per photo it holds, all in that image's pixels:
//   mat   — [x0, y0, x1, y1], the area inside the frame (the mat board, or the photo with no mat)
//   photo — [x0, y0, x1, y1], the opening the sample photo had: its margins to `mat` are how wide the
//           mat shows, and the opening is re-cut to the variant's ratio inside them
//   clip  — [x0, y0, x1, y1], optional: the part of the slot that shows (something stands in front)
//   print — true: a bare print, the photo fills `mat` edge to edge whatever the mat (no cut edge)
// A scene with no slots is a plain product shot (a detail or the back). A scene can also have:
//   over  — { src, box: [x0, y0, x1, y1] }: a transparent image drawn over the photos (a thumb on the print)
//   turn  — true: for a landscape print the whole shot turns 90° so the print is landscape too
//
// A product's set: `by` is the option whose choice picks the main scene (`main[choiceId]`), `more` are
// the extra shots on the product page, and `sizes[sizeId]` is the print held in a hand at that size
// (WHCC's size pictures: the sheet and the hand are to scale). A choice with no scene (e.g. one the
// photographer added) falls back to the CSS mockup; a size with no picture has no size slide.

const WHCC = '/vendor/whcc'

/** A WHCC size picture: a print held in a hand (1024 × 1024), the client's photo on the sheet, the thumb over it. */
const handShot = (id, label, sheet, hand) => ({
  id: `size-${id}`,
  label,
  src: `${WHCC}/sizes/${id}.jpg`,
  w: 1024,
  h: 1024,
  turn: true,
  slots: [{ mat: sheet, photo: sheet, print: true }],
  over: { src: `${WHCC}/sizes/${id}-hand.png`, box: hand },
})

export const VENDOR_SCENES = {
  'framed-print': {
    lab: 'whcc',
    by: 'frame',
    main: {
      'natural-oak': {
        id: 'natural',
        label: 'Natural frame',
        src: `${WHCC}/wooden-frames/natural.jpg`,
        w: 870,
        h: 870,
        slots: [{ mat: [215, 181, 648, 728], photo: [279, 255, 587, 644] }],
      },
      walnut: {
        id: 'walnut',
        label: 'Walnut frame',
        src: `${WHCC}/wooden-frames/walnut.jpg`,
        w: 870,
        h: 870,
        slots: [{ mat: [185, 243, 671, 719], photo: [251, 297, 608, 655] }],
      },
    },
    more: [
      {
        id: 'pair',
        label: 'Walnut and Natural frames',
        src: `${WHCC}/wooden-frames/pair.jpg`,
        w: 870,
        h: 870,
        slots: [
          { mat: [135, 268, 566, 704], photo: [194, 319, 509, 644] },
          // The Natural frame stands behind the Walnut one: only the part right of it shows.
          { mat: [424, 177, 794, 657], photo: [480, 238, 738, 588], clip: [595, 177, 794, 657] },
        ],
      },
      { id: 'corner', label: 'Frame corners up close', src: `${WHCC}/wooden-frames/corner.jpg`, w: 1000, h: 1000, slots: [] },
      { id: 'back', label: 'The back, with hanging wire', src: `${WHCC}/wooden-frames/back.jpg`, w: 1000, h: 1000, slots: [] },
    ],
    // The print on its own at each size: sheet and hand boxes measured from WHCC's size pictures.
    sizes: {
      '8x10': handShot('8x10', '8 × 10" print in a hand', [282, 272, 743, 848], [655, 751, 747, 852]),
      '11x14': handShot('11x14', '11 × 14" print in a hand', [266, 363, 748, 976], [679, 870, 752, 980]),
      '16x20': handShot('16x20', '16 × 20" print in a hand', [154, 96, 865, 984], [796, 878, 869, 988]),
      '20x30': handShot('20x30', '20 × 30" print in a hand', [232, 157, 799, 1005], [758, 937, 803, 1009]),
    },
  },
}

/**
 * The lab scenes for `product` in `variant`: `{ main, more, size }`, or null when the product has none or
 * the chosen value of its scene option has no photo (the CSS mockup draws it instead). `size` is the
 * print in a hand at the chosen size, or null when that size has no picture.
 */
export function vendorScenes(product, variant) {
  const set = product && !product.digital && VENDOR_SCENES[product.id]
  const main = set && set.main[variant?.[set.by]]
  return main ? { main, more: set.more, size: set.sizes?.[variant?.size] ?? null } : null
}
