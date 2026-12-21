import { tpl, open, close, B } from './define'

// Migration: updates while a client’s old gallery is moved into Aftershoot Galleries.
const note = (id, name, art, subject, heading, text, tags, trigger, extra = []) =>
  tpl(id, 'migration', name, text.split('\n')[0], tags, subject, text.split('\n')[0],
    () => [...open(art), B.text(heading, `Hi {{client_name}},\n\n${text}`), ...extra.map((f) => f()), ...close()],
    trigger)

export default [
  note('request-received', 'Migration request received', 'gallery-delivered', 'We’ve received your migration request', 'We’re on it', 'Your request to move galleries has been received.\nWe’ll let you know as soon as it starts.', ['migration', 'request', 'received', 'move galleries'], 'When a migration request is submitted', [() => B.details('Your request', [['Galleries', '{{gallery_count}}'], ['From', '{{source_name}}'], ['Status', 'Received']])]),
  note('in-progress', 'Migration in progress', 'gallery-delivered', 'Your galleries are on the move', 'Migration in progress', 'We’ve started moving your galleries.\nYou don’t need to do anything.', ['migration', 'progress', 'moving', 'started'], 'When a migration starts', [() => B.details('Progress', [['Moved so far', '{{moved_count}} of {{gallery_count}}'], ['Estimated finish', '{{eta}}']])]),
  note('paused', 'Migration paused', 'gallery-delivered', 'Your migration is paused', 'Your migration is paused', 'We had to pause moving your galleries.\nThis is usually because we need something from you.', ['migration', 'paused', 'action needed', 'blocked'], 'When a migration is paused', [() => B.button('Review what’s needed', { url: '{{migration_url}}' })]),
  note('cancelled', 'Migration cancelled', 'gallery-delivered', 'Your migration was cancelled', 'Your migration was cancelled', 'Your migration has been cancelled.\nGalleries already moved are safe, and you can start again any time.', ['migration', 'cancelled', 'stopped'], 'When a migration is cancelled', [() => B.button('Start again', { url: '{{migration_url}}' })]),
  note('complete', 'Migration complete', 'gallery-delivered', 'Your galleries have moved', 'All done', 'Every gallery has been moved.\nThey’re ready to share.', ['migration', 'complete', 'finished', 'done'], 'When a migration finishes', [() => B.button('Open your galleries', { url: '{{galleries_url}}' })]),
]
