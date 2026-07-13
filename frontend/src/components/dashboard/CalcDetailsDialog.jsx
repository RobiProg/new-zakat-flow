import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

/**
 * CalcDetailsDialog — modal showing the full assets / liabilities breakdown
 * for a single calculation snapshot. Reused by Overview (active obligation
 * card) and History (per-row View button).
 */
const CalcDetailsDialog = ({ open, onOpenChange, loading, calc }) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl border-stone-divider bg-white max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-[18px] font-semibold text-midnight-ink">
            Audit Snapshot Detail
          </DialogTitle>
          <DialogDescription className="text-[13px] text-slate-caption">
            Full wealth ledger values at calculation time
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-8 text-center text-ash-helper text-body-sm">
            Loading details...
          </div>
        ) : calc ? (
          <CalcDetailsBody calc={calc} />
        ) : (
          <div className="py-8 text-center text-ash-helper text-body-sm">
            Details could not be loaded.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

function CalcDetailsBody({ calc }) {
  const fmt = (n) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <div className="space-y-4 mt-2">
      <div className="bg-lavender-wash/40 p-4 rounded-xl border border-stone-divider flex justify-between items-center">
        <div>
          <span className="text-ash-helper text-[11px] uppercase tracking-wider font-bold">Audit Date</span>
          <p className="font-semibold text-graphite-body text-[14px]">{new Date(calc.calculationDate).toLocaleDateString()}</p>
        </div>
        <div className="text-right">
          <span className="text-ash-helper text-[11px] uppercase tracking-wider font-bold">Nisab Threshold Standard</span>
          <p className="font-semibold text-graphite-body text-[14px] capitalize">
            {calc.nisabMetalUsed} (${fmt(calc.nisabThreshold)})
          </p>
        </div>
      </div>

      <div>
        <h4 className="text-[12px] uppercase tracking-wider text-royal-signal font-semibold mb-2">Assets Breakdown</h4>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px] border-b border-stone-divider pb-3">
          <DetailRow label="Cash" value={calc.assets.cash} />
          <DetailRow label="Stocks/Crypto" value={calc.assets.investments} />
          <DetailRow label="Gold Value" value={calc.assets.gold} />
          <DetailRow label="Silver Value" value={calc.assets.silver} />
          <DetailRow label="Receivables" value={calc.assets.receivables} />
          <DetailRow label="Business Assets" value={calc.assets.businessAssets} />
        </div>
      </div>

      <div>
        <h4 className="text-[12px] uppercase tracking-wider text-coral-lost font-semibold mb-2">Liabilities Breakdown</h4>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px] border-b border-stone-divider pb-3">
          <DetailRow label="Debts" value={calc.liabilities.debts} />
          <DetailRow label="Bills" value={calc.liabilities.bills} />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-[14px] font-medium">
          <span className="text-slate-caption">Net Wealth:</span>
          <span className="font-mono text-graphite-body font-bold">${fmt(calc.netWealth)}</span>
        </div>
        <div className="flex justify-between text-[14px] font-medium">
          <span className="text-slate-caption">Nisab Threshold Required:</span>
          <span className="font-mono text-graphite-body font-medium">${fmt(calc.nisabThreshold)}</span>
        </div>
        <div className="flex justify-between text-[15px] font-semibold border-t border-stone-divider pt-2">
          <span className="text-midnight-ink">Total Zakat Obligation due (2.5%):</span>
          <span className="font-mono text-royal-signal text-[18px] font-bold">${fmt(calc.zakatDue)}</span>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-caption">{label}:</span>{' '}
      <span className="font-mono text-graphite-body">${(value || 0).toLocaleString()}</span>
    </div>
  );
}

export default CalcDetailsDialog;