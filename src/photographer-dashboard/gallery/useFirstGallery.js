import { DEFAULT_GALLERY, useGalleries } from '../../data/galleries'
import { accountCreated, useSession } from '../auth/auth'

/**
 * The signed-in account's first gallery id (or null): the oldest of its own galleries (not the bundled
 * sample) made since the account was created; the demo account counts from the beginning. Galleries
 * aren't owned by an account in the prototype, so this is how "first" is told apart. Used by the gallery
 * tour (always starts there) and FirstPhotos (offers Use sample photos there).
 */
export function useFirstGallery() {
  const email = useSession()?.email ?? ''
  const { galleries } = useGalleries()
  const since = accountCreated(email)
  return galleries
    .filter((g) => g.id !== DEFAULT_GALLERY && (g.created ?? 0) >= since)
    .sort((a, b) => a.created - b.created)[0]?.id ?? null
}
