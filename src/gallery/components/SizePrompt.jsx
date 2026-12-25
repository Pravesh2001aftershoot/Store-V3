import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button, ChoiceCard, ChoiceGroup, Dialog } from '../../components/ui'
import { cn } from '../../lib/utils'
import { usePortfolio } from '../../portfolio/data/config'
import { Allowance } from './DownloadPane'

const ease = [0.22, 1, 0.36, 1]
/** The extra choice in "Download size": no saved size, so each single download asks. */
const ASK = { id: 'ask', label: 'Ask every time', hint: 'Choose a size each time you download a photo.' }

/**
 * Two modes, a centred dialog on tablet and desktop and a bottom sheet on phones:
 * - "Download photo" (`mode: 'download'`): asks which size one photo downloads in (web size or high res),
 *   with "Remember my choice" so the next single downloads skip the question. With a download limit the
 *   allowance card says whether this photo uses one or is a free re-download.
 * - "Download size" (`mode: 'change'`, from the toast's Change): changes the saved size without
 *   downloading anything. Web size / High res / Ask every time, and an unticked "Also download this
 *   photo again" for the photo just saved.
 *
 * When the photographer turns on "Personal use only" and the visitor hasn't agreed once in this gallery yet
 * (`termsAgreed` false, saved by the page), "Download photo" also
 * shows an unticked "I’ll use these photos for personal, non-commercial use only" box, with a line to email
 * the photographer for commercial use. Download stays disabled until it's ticked; after that it's not shown again.
 *
 * Downloads are free: each size card shows the resolution the photographer picked (its hint).
 *
 * `prompt`: { mode, photo, size, remember? } while open, else null. `sizes`: the sizes the photographer
 * offers ([{ id, label, hint }]). `onDone(sizeId, flag)`: download mode → (size, remember); change
 * mode → (size, or null for Ask every time; alsoDownload). `dl` (useDownloads) and `photographer` for the
 * allowance.
 */
export default function SizePrompt({ prompt, sizes, dl, photographer, termsAgreed = true, onClose, onDone }) {
  const open = !!prompt
  const title = prompt?.mode === 'change' ? 'Download size' : 'Download photo'
  const body = prompt && (
    <Body
      key={`${prompt.mode}:${prompt.photo.id}`}
      prompt={prompt}
      sizes={sizes}
      dl={dl}
      photographer={photographer}
      termsAgreed={termsAgreed}
      onClose={onClose}
      onDone={onDone}
    />
  )

  // A centred dialog; on phones the Dialog becomes a sheet from the bottom by itself.
  return (
    <Dialog open={open} onClose={onClose} size="sm" title={title} initialFocus={false}>
      {body}
    </Dialog>
  )
}

function Body({ prompt, sizes, dl, photographer, termsAgreed, onClose, onDone }) {
  const { photo, mode } = prompt
  const changing = mode === 'change'
  const options = changing ? [...sizes, ASK] : sizes
  const limited = dl?.rules.limit != null
  const isNew = dl ? dl.isNew(photo) : true
  const [size, setSize] = useState(() => (options.find((z) => z.id === prompt.size) ?? options[0])?.id)
  const [remember, setRemember] = useState(!!prompt.remember)
  const [again, setAgain] = useState(false)
  // Asked until agreed once; read when the prompt opens so it doesn't vanish the moment it's saved.
  const [askTerms] = useState(() => !changing && !termsAgreed)
  const [agree, setAgree] = useState(false)
  const email = usePortfolio().profile?.email
  const sizeLabel = sizes.find((z) => z.id === size)?.label
  const needsAgree = askTerms && !agree

  return (
    <Step key="size">
      {changing ? (
        <p className="text-13-r text-type-2">For photos you download one at a time, from the gallery or a full-screen photo. Nothing downloads until you choose to.</p>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <img
              src={photo.thumb}
              alt=""
              draggable={false}
              className="h-11 w-auto max-w-[88px] shrink-0 bg-surface-2 object-cover"
              style={{ aspectRatio: `${photo.w || 3} / ${photo.h || 2}` }}
            />
            <p className="min-w-0 truncate text-14-m text-type-0">{photo.name}</p>
          </div>
          {limited && (
            <div className="mt-4">
              <Allowance
                limit={dl.rules.limit}
                used={dl.used}
                left={dl.left}
                photographer={photographer}
                note={isNew
                  ? `This photo uses 1 download, leaving ${(dl.left - 1).toLocaleString()}.`
                  : 'You’ve downloaded this photo before, so it’s free.'}
              />
            </div>
          )}
        </>
      )}

      <p className={cn('mb-2 text-11-sb uppercase text-type-2', changing ? 'mt-4' : 'mt-5')}>Size</p>
      <ChoiceGroup label="Size">
        {options.map((z) => (
          <SizeCard key={z.id} size={z} on={size === z.id} onPick={() => setSize(z.id)} />
        ))}
      </ChoiceGroup>
      {changing ? (
        size !== ASK.id && (
          <CheckRow
            on={again}
            onToggle={() => setAgain((a) => !a)}
            label={`Also download this photo again in ${sizeLabel}`}
            hint={limited ? (isNew ? 'Uses 1 download' : 'Free · you’ve downloaded it before') : photo.name}
            thumb={photo.thumb}
          />
        )
      ) : (
        <CheckRow
          on={remember}
          onToggle={() => setRemember((r) => !r)}
          label="Remember my choice"
          hint="Don’t ask again in this gallery. You can change it any time."
        />
      )}
      {askTerms && (
        <>
          <CheckRow
            on={agree}
            onToggle={() => setAgree((a) => !a)}
            label="I’ll use these photos for personal, non-commercial use only"
            hint="We’ll remember this for your next downloads."
          />
          <p className="mt-1 pl-8 text-12-r text-type-2">
            Need them for commercial use?{' '}
            {email ? (
              <a href={`mailto:${email}`} className="text-type-0 underline underline-offset-2">Contact {photographer}</a>
            ) : (
              <>Contact {photographer}.</>
            )}
          </p>
        </>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" size="xl" onClick={onClose} className="max-sm:flex-1">Cancel</Button>
        {changing ? (
          <Button size="xl" onClick={() => onDone(size === ASK.id ? null : size, size !== ASK.id && again)} className="max-sm:flex-1">
            {again && size !== ASK.id ? 'Save and download' : 'Save'}
          </Button>
        ) : (
          <Button size="xl" disabled={needsAgree} onClick={() => onDone(size, remember)} className="max-sm:flex-1">Download</Button>
        )}
      </div>
    </Step>
  )
}

/** One step of the prompt: slides in sideways when the step changes. */
function Step({ children }) {
  return (
    <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, ease }}>
      {children}
    </motion.div>
  )
}

function SizeCard({ size, on, onPick }) {
  return <ChoiceCard selected={on} onClick={onPick} title={size.label} description={size.hint} />
}

function CheckRow({ on, onToggle, label, hint, thumb }) {
  return (
    <ChoiceCard
      control="checkbox"
      variant="row"
      indicator="start"
      selected={on}
      onClick={onToggle}
      title={label}
      description={<span className="block truncate">{hint}</span>}
      aside={thumb && <img src={thumb} alt="" draggable={false} className="h-9 w-9 rounded-md bg-surface-2 object-cover" />}
      className="-mx-3.5 mt-3 w-[calc(100%+28px)]"
    />
  )
}
