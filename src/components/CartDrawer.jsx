import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Handbag, Trash, Tag, PencilSimple, ArrowRight } from '@phosphor-icons/react'
import { useStore } from '../state/store'
import { lineSubtotal, lineCompareAt, lineQtyEditable, MAX_LINE_QTY } from '../lib/pricing'
import { money } from '../lib/utils'
import { Button, Dialog, DialogHeader, IconButton, Stepper, useIsPhone } from './ui'
import { LineThumb, lineEditable, lineParts, lineTitle, PartSummary } from './CartBits'

const ease = [0.22, 1, 0.36, 1]

export default function CartDrawer() {
  const { drawer, setDrawer, lines, totals, dispatch, shipped } = useStore()
  const nav = useNavigate()
  // Phones: 40px icon buttons and the 48px stepper (40px tap areas).
  const phone = useIsPhone()
  const go = (to) => {
    setDrawer(false)
    nav(to)
  }

  return (
    <Dialog open={drawer} onOpenChange={setDrawer} variant="panel" initialFocus touch>
      <DialogHeader
        title={
          <>
            Your cart <span className="text-type-3">({totals.itemCount})</span>
          </>
        }
      />

                {lines.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
                    <div className="grid h-14 w-14 place-items-center rounded-full bg-surface-2">
                      <Handbag size={24} />
                    </div>
                    <p className="text-14-m">Your cart is empty</p>
                    <p className="text-14-r text-type-2">Turn your favourite photos into something you can hold.</p>
                    <Button size="xl" className="mt-2" onClick={() => go('/shop')} icon={ArrowRight} iconPosition="right" interaction="slide">
                      Start shopping
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 space-y-1 overflow-y-auto p-3">
                      <AnimatePresence initial={false}>
                        {lines.map((line) => (
                          <motion.div
                            key={line.id}
                            layout
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: 40 }}
                            transition={{ duration: 0.4, ease }}
                            className="flex gap-3 rounded-xl p-2 transition hover:bg-surface-2"
                          >
                            <LineThumb line={line} className="w-20 shrink-0 overflow-hidden rounded-lg" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-14-sb">{lineTitle(line)}</p>
                                <div className="text-right">
                                  <p className="text-14-m">{money(lineSubtotal(line))}</p>
                                  {lineCompareAt(line) && <p className="text-12-r text-type-3 line-through">{money(lineCompareAt(line))}</p>}
                                </div>
                              </div>
                              <div className="mt-1 space-y-0.5 text-12-r text-type-2">
                                {lineParts(line).map((p, i) => (
                                  <p key={i}>
                                    <PartSummary part={p} />
                                  </p>
                                ))}
                              </div>
                              {/* Quantity on the left, Edit and Remove as icon buttons on the right of the same row. */}
                              <div className="mt-2 flex items-center gap-1">
                                {lineQtyEditable(line) && (
                                  <Stepper
                                    size={phone ? 'xl' : 'sm'}
                                    value={line.photos.length}
                                    onChange={(qty) => dispatch({ type: 'qty', id: line.id, qty })}
                                    min={1}
                                    max={MAX_LINE_QTY}
                                    label={`Quantity of ${lineTitle(line)}`}
                                  />
                                )}
                                <div className="ml-auto flex items-center gap-1">
                                  {lineEditable(line) && (
                                    <IconButton variant="ghost" size={phone ? 'lg' : 'md'} icon={PencilSimple} label={`Edit ${lineTitle(line)}`} title="Edit" onClick={() => go(`/build/edit/${line.id}`)} />
                                  )}
                                  <IconButton variant="ghost" size={phone ? 'lg' : 'md'} icon={Trash} label={`Remove ${lineTitle(line)}`} title="Remove" onClick={() => dispatch({ type: 'remove', id: line.id })} />
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                    <div className="space-y-3 border-t border-border p-5">
                      {totals.savings > 0 && (
                        <div className="flex items-center justify-between rounded-lg bg-success-bg px-3 py-2 text-13-r text-type-success">
                          <span className="flex items-center gap-1.5">
                            <Tag size={16} /> Package savings
                          </span>
                          <span className="font-medium">−{money(totals.savings)}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-16-r">
                        <span className="text-type-1">Subtotal</span>
                        <span className="text-20-m">{money(totals.subtotal)}</span>
                      </div>
                      <p className="text-12-r text-type-3">{shipped ? 'Shipping and taxes calculated at checkout.' : 'Taxes calculated at checkout. Downloads unlock as soon as you pay.'}</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Button variant="outline" size="2xl" onClick={() => go('/shop')}>
                          Continue shopping
                        </Button>
                        <Button size="2xl" onClick={() => go('/checkout')} icon={ArrowRight} iconPosition="right" interaction="slide" className="max-sm:order-first">
                          Checkout
                        </Button>
                      </div>
                    </div>
                  </>
                )}
    </Dialog>
  )
}
