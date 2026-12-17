import * as React from 'react'
import { CalendarRange } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { DateField } from '@/components/DateField'
import { formatDate, type IsoDate } from '@/lib/date'
import { PERIOD_LABEL, usePeriod, type PeriodPreset } from './period'

const PRESETS: PeriodPreset[] = [
  'today',
  'yesterday',
  'last7',
  'last30',
  'last90',
  'thisMonth',
  'lastMonth',
  'thisYear',
]

/** Filtro de período global — comanda todas as telas de uma vez. */
export function PeriodPicker() {
  const { preset, range, setPreset, setCustomRange, comparisonMode, setComparisonMode } =
    usePeriod()
  const [customOpen, setCustomOpen] = React.useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <CalendarRange />
            <span className="hidden sm:inline">{PERIOD_LABEL[preset]}</span>
            <span className="hidden text-xs text-muted-foreground md:inline">
              {formatDate(range.from)} – {formatDate(range.to)}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Período</DropdownMenuLabel>
          {PRESETS.map((option) => (
            <DropdownMenuItem key={option} onSelect={() => setPreset(option)}>
              <span className="flex-1">{PERIOD_LABEL[option]}</span>
              {preset === option && <span className="text-xs text-muted-foreground">atual</span>}
            </DropdownMenuItem>
          ))}
          {/* Abre um diálogo em vez de campos dentro do menu: o menu fecha a
              cada clique e o calendário do DateField é outro popover. */}
          <DropdownMenuItem onSelect={() => setCustomOpen(true)}>
            <span className="flex-1">Personalizado…</span>
            {preset === 'custom' && <span className="text-xs text-muted-foreground">atual</span>}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Comparar com</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => setComparisonMode('previous')}>
            <span className="flex-1">Período anterior</span>
            {comparisonMode === 'previous' && (
              <span className="text-xs text-muted-foreground">atual</span>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setComparisonMode('lastYear')}>
            <span className="flex-1">Mesmo período no ano anterior</span>
            {comparisonMode === 'lastYear' && (
              <span className="text-xs text-muted-foreground">atual</span>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <CustomRangeDialog
        open={customOpen}
        onOpenChange={setCustomOpen}
        initialFrom={range.from}
        initialTo={range.to}
        onApply={(from, to) => setCustomRange({ from, to })}
      />
    </>
  )
}

interface CustomRangeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialFrom: IsoDate
  initialTo: IsoDate
  onApply: (from: IsoDate, to: IsoDate) => void
}

function CustomRangeDialog({
  open,
  onOpenChange,
  initialFrom,
  initialTo,
  onApply,
}: CustomRangeDialogProps) {
  const [from, setFrom] = React.useState<IsoDate>(initialFrom)
  const [to, setTo] = React.useState<IsoDate>(initialTo)

  // Cada abertura parte do período que está na tela.
  React.useEffect(() => {
    if (open) {
      setFrom(initialFrom)
      setTo(initialTo)
    }
  }, [open, initialFrom, initialTo])

  const invalid = from > to

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Período personalizado</DialogTitle>
          <DialogDescription>
            Vale para todas as telas, como os outros períodos. As duas datas entram no filtro.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (invalid) return
            onApply(from, to)
            onOpenChange(false)
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="period-from">De</Label>
              <DateField id="period-from" value={from} onChange={setFrom} max={to} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="period-to">Até</Label>
              <DateField id="period-to" value={to} onChange={setTo} min={from} />
            </div>
          </div>
          {invalid && (
            <p className="mt-2 text-sm text-destructive">
              A data inicial precisa ser anterior ou igual à final.
            </p>
          )}
          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={invalid}>
              Aplicar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
