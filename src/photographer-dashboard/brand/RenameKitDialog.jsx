import { useEffect, useState } from 'react'
import { Button, Dialog } from '../../components/ui'
import { LIMITS } from '../../data/brandKits'
import { TextField } from '../../gallery/templates/cover/controls'

/** Rename a brand kit: one name field, saved with Save or Enter. */
export default function RenameKitDialog({ open, onClose, kit, onSave }) {
  const [name, setName] = useState(kit?.name ?? '')
  useEffect(() => { if (open) setName(kit?.name ?? '') }, [open, kit?.name])
  const valid = name.trim().length > 0
  const save = () => { if (!valid) return; onSave(name.trim()); onClose() }
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="Rename brand kit"
      footer={
        <>
          <Button variant="ghost" size="md" onClick={onClose}>Cancel</Button>
          <Button size="md" onClick={save} disabled={!valid}>Save</Button>
        </>
      }
    >
      <form onSubmit={(e) => { e.preventDefault(); save() }}>
        <TextField label="Name" value={name} onChange={setName} limit={LIMITS.name} required />
        <button type="submit" hidden />
      </form>
    </Dialog>
  )
}
