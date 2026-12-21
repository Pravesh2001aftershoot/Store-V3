import { tpl, open, close, B } from './define'

// Campaign: a seasonal send with a start date.
const sale = (id, name, tags, subject, heading, line, code, trigger, art = 'print-sale') =>
  tpl(id, 'campaign', name, line, tags, subject, line,
    () => [...open(art),
      B.text(heading, `Hi {{client_name}},\n\n${line}`),
      B.code('coupon', 'Your code', code, 'Valid until {{offer_end_date}}.'),
      B.button('Shop now', { url: '{{store_url}}' }),
      ...close()],
    trigger)

export default [
  sale('black-friday', 'Black Friday', ['black friday', 'sale', 'november', 'discount'], 'Black Friday: our biggest sale', 'Black Friday', 'Our biggest prints and albums sale of the year.', 'BF30', 'Send the Friday after Thanksgiving'),
  sale('holiday-deadline', 'Holiday order deadline', ['holiday', 'deadline', 'christmas', 'shipping', 'order by'], 'Order by {{deadline_date}} for the holidays', 'Order by {{deadline_date}}', 'Order before the deadline and your prints arrive in time for the holidays.', 'HOLIDAY15', 'Send in early December', 'gallery-expiring'),
  sale('valentines-day', 'Valentine’s Day', ['valentine', 'love', 'couples', 'february', 'gift'], 'A gift for the one you love', 'For the one you love', 'Turn a favourite photo of the two of you into a gift.', 'LOVE15', 'Send in early February', 'gift-card'),
  sale('mothers-day', 'Mother’s Day', ['mother', 'mothers day', 'mom', 'may', 'gift'], 'Give Mum a photo she’ll treasure', 'For Mother’s Day', 'A framed print or album is a gift that keeps on giving.', 'MUM15', 'Send two weeks before Mother’s Day', 'gift-card'),
  sale('fathers-day', 'Father’s Day', ['father', 'fathers day', 'dad', 'june', 'gift'], 'A gift for Dad', 'For Father’s Day', 'Give Dad a photo of the family to put on his desk.', 'DAD15', 'Send two weeks before Father’s Day', 'gift-card'),
]
