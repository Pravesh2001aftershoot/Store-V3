import { useId } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getPhoto } from '../data/gallery'
import { DEFAULT_CROP, clampCrop, coverBase } from '../lib/crop'
import { cn } from '../lib/utils'

const ease = [0.22, 1, 0.36, 1]
const move = { duration: 0.6, ease }

/**
 * Where the photo goes in a slot (data/vendorScenes.js), in scene pixels: `{ x, y, w, h }`.
 * A bare print (`slot.print`) always fills `mat`. With a mat, the opening is re-cut to `aspect` (the print's width / height) inside the margins the
 * sample photo had: as large as fits, keeping its offset from the mat's centre. With no mat the photo
 * fills the whole area inside the frame.
 */
export function slotWindow(slot, aspect, mat = true) {
  const [mx0, my0, mx1, my1] = slot.mat
  if (!mat || slot.print) return { x: mx0, y: my0, w: mx1 - mx0, h: my1 - my0 }
  const [px0, py0, px1, py1] = slot.photo
  const m = Math.min(px0 - mx0, mx1 - px1, py0 - my0, my1 - py1)
  const aw = mx1 - mx0 - 2 * m
  const ah = my1 - my0 - 2 * m
  const w = Math.min(aw, ah * aspect)
  const h = w / aspect
  // The sample photo sat a little above centre (mats are cut with a heavier bottom): keep that.
  const cx = (mx0 + mx1) / 2 + Math.max(-(aw - w) / 2, Math.min((aw - w) / 2, (px0 + px1) / 2 - (mx0 + mx1) / 2))
  const cy = (my0 + my1) / 2 + Math.max(-(ah - h) / 2, Math.min((ah - h) / 2, (py0 + py1) / 2 - (my0 + my1) / 2))
  return { x: cx - w / 2, y: cy - h / 2, w, h }
}

/** The photo for a window `win`, in scene pixels, placed by its stored crop (the same maths as CroppedImage). */
function photoBox(photo, crop, win) {
  const a = win.w / win.h
  const c = clampCrop(crop || DEFAULT_CROP, photo, a)
  const base = coverBase(photo.w / photo.h, a)
  const w = base.w * c.zoom * win.w
  const h = base.h * c.zoom * win.h
  // attrX / attrY: framer-motion animates the x / y attributes (plain x / y would be transforms).
  return { attrX: win.x + win.w * (0.5 + c.ox) - w / 2, attrY: win.y + win.h * (0.5 + c.oy) - h / 2, width: w, height: h }
}

/**
 * A lab's product photo with the client's photos painted into it (data/vendorScenes.js). The scene
 * covers the box it's given (cropping its sides or top and bottom), so it fits any aspect ratio.
 *
 * `photos` are `{ photoId, crop? }`, one per slot (a slot with no photo of its own takes the first).
 * `aspect` is the print's width / height; `mat` false fills the frame edge to edge. `filter` is a CSS
 * filter for the photos (a tone option). Changing the scene cross-fades it, and the openings move and
 * re-cut with the app curve. A scene with `over` draws that image over the photos (a thumb holding the
 * print); one with `turn` turns 90° for a landscape print (`aspect` > 1), the photo staying upright.
 */
export default function ProductScene({ scene, photos = [], aspect = 0.8, mat = true, filter, className }) {
  const uid = useId().replace(/:/g, '')
  const turned = scene.turn && aspect > 1
  return (
    <svg
      viewBox={`0 0 ${scene.w} ${scene.h}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={scene.label}
      className={cn('absolute inset-0 block h-full w-full', className)}
    >
      <g transform={turned ? `rotate(90 ${scene.w / 2} ${scene.h / 2})` : undefined}>
        <AnimatePresence initial={false}>
          <motion.image
            key={scene.src}
            href={scene.src}
            preserveAspectRatio="none"
            width={scene.w}
            height={scene.h}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />
        </AnimatePresence>
        {scene.slots.map((slot, i) => {
          const item = photos[i] || photos[0]
          const photo = item && getPhoto(item.photoId)
          if (!photo) return null
          let win = slotWindow(slot, aspect, mat)
          // In a turned shot the print is drawn turned back, so the photo stays upright and landscape.
          let upright
          if (turned && slot.print) {
            const cx = win.x + win.w / 2
            const cy = win.y + win.h / 2
            upright = `rotate(-90 ${cx} ${cy})`
            win = { x: cx - win.h / 2, y: cy - win.w / 2, w: win.h, h: win.w }
          }
          const box = photoBox(photo, item.crop, win)
          const clip = slot.clip && `${uid}-clip-${i}`
          const cut = `${uid}-win-${i}`
          const at = { attrX: win.x, attrY: win.y, width: win.w, height: win.h }
          return (
            <g key={i} clipPath={clip ? `url(#${clip})` : undefined} transform={upright}>
              {clip && (
                <clipPath id={clip}>
                  <rect x={slot.clip[0]} y={slot.clip[1]} width={slot.clip[2] - slot.clip[0]} height={slot.clip[3] - slot.clip[1]} />
                </clipPath>
              )}
              {/* The opening: the photo is clipped to it. */}
              <clipPath id={cut}>
                <motion.rect initial={false} animate={at} transition={move} />
              </clipPath>
              <g clipPath={`url(#${cut})`}>
                <motion.image
                  href={photo.src}
                  preserveAspectRatio="none"
                  initial={false}
                  animate={box}
                  transition={move}
                  style={filter ? { filter } : undefined}
                />
                {slot.print ? (
                  // A bare print: just a hairline paper edge.
                  <motion.rect initial={false} animate={at} transition={move} fill="none" stroke="rgba(0,0,0,.08)" strokeWidth={2} />
                ) : (
                  <>
                    {/* The mat's cut edge (or the frame's lip with no mat): a soft shadow falling onto the print. */}
                    <motion.rect initial={false} animate={at} transition={move} fill="none" stroke="rgba(0,0,0,.16)" strokeWidth={mat ? 3 : 6} />
                    <motion.rect initial={false} animate={{ ...at, height: mat ? 4 : 10 }} transition={move} fill="rgba(0,0,0,.10)" />
                  </>
                )}
              </g>
            </g>
          )
        })}
        {scene.over && (
          <image
            href={scene.over.src}
            x={scene.over.box[0]}
            y={scene.over.box[1]}
            width={scene.over.box[2] - scene.over.box[0]}
            height={scene.over.box[3] - scene.over.box[1]}
            preserveAspectRatio="none"
          />
        )}
      </g>
    </svg>
  )
}
