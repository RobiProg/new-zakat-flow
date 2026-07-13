import React, { useState } from 'react';

import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { useAuditData } from '@/hooks/useAuditData';
import { ASNAF_CATEGORIES } from '@/lib/asnaf';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Landmark, CheckCircle2, Info, PieChart } from 'lucide-react';
import PageHeader from '@/components/dashboard/PageHeader';
import CalcDetailsDialog from '@/components/dashboard/CalcDetailsDialog';

const fmtMoney = (n, d = 2) => n.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });

/**
 * Overview — the default /dashboard route.
 * Renders three obligation snapshot cards + the Asnaf allocation breakdown,
 * plus the calc-details dialog opened from the active obligation card.
 */
const Overview = () => {
  const { user } = useAuth();
  const { payments, paymentsLoading, totals, asnafTotals } = useAuditData();

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedCalc, setSelectedCalc] = useState(null);
  const [calcDetailsLoading, setCalcDetailsLoading] = useState(false);

  const { activeCalculation, totalZakatObligation, totalDistributed, remainingObligation, progressPercent } = totals;

  const handleViewDetails = async (id) => {
    setDetailsOpen(true);
    setCalcDetailsLoading(true);
    try {
      const res = await api.get(`/zakat/history/${id}`);
      setSelectedCalc(res.data);
    } catch (err) {
      console.error('Failed to fetch calculation details:', err);
      setDetailsOpen(false);
    } finally {
      setCalcDetailsLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Audit Dashboard"
        description={
          <>
            Account: <strong className="text-graphite-body font-medium">{user?.email}</strong>{' '}
            &bull; Role:{' '}
            <strong className="text-royal-signal capitalize font-semibold">{user?.role}</strong>
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-stone-divider shadow-sm bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-4 px-6 border-b border-stone-divider bg-lavender-wash/20">
            <CardTitle className="text-[14px] font-semibold text-slate-caption uppercase tracking-wider flex items-center gap-2">
              <Landmark className="w-4 h-4 text-royal-signal" /> Obligation Snapshot
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <span className="text-[12px] text-ash-helper">
              Active Zakat Due ({activeCalculation ? new Date(activeCalculation.calculationDate).toLocaleDateString() : 'N/A'})
            </span>
            <p className="text-[32px] font-mono font-bold text-midnight-ink mt-1">${fmtMoney(totalZakatObligation)}</p>
            {activeCalculation && (
              <button
                onClick={() => handleViewDetails(activeCalculation._id)}
                className="text-[12px] text-royal-signal hover:underline font-semibold mt-2 block"
              >
                View Details &rarr;
              </button>
            )}
          </CardContent>
        </Card>

        <Card className="border-stone-divider shadow-sm bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-4 px-6 border-b border-stone-divider bg-mint-win/5">
            <CardTitle className="text-[14px] font-semibold text-slate-caption uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-mint-win" /> Total Purified
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <span className="text-[12px] text-ash-helper">Documented Distributions</span>
            <p className="text-[32px] font-mono font-bold text-mint-win mt-1">${fmtMoney(totalDistributed)}</p>
            <div className="space-y-1.5 mt-3">
              <div className="flex justify-between text-[11px] font-medium text-slate-caption">
                <span>Purification Rate</span>
                <span className="font-mono">{Math.round(progressPercent)}%</span>
              </div>
              <Progress value={progressPercent} className="h-2 bg-lavender-wash [&>div]:bg-mint-win" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-stone-divider shadow-sm bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-4 px-6 border-b border-stone-divider bg-amber-pending/5">
            <CardTitle className="text-[14px] font-semibold text-slate-caption uppercase tracking-wider flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-pending" /> Remaining Balance
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <span className="text-[12px] text-ash-helper">Outstanding Obligation</span>
            <p className={`text-[32px] font-mono font-bold mt-1 ${remainingObligation > 0 ? 'text-amber-pending' : 'text-slate-caption'}`}>
              ${fmtMoney(remainingObligation)}
            </p>
            <span className="text-[11px] text-slate-caption block mt-3">
              {remainingObligation > 0 ? 'Allocate remaining balance to Asnaf categories below.' : 'Obligation fully fulfilled. Alhamdulillah!'}
            </span>
          </CardContent>
        </Card>
      </div>

      <Card className="border-stone-divider shadow-sm bg-white rounded-2xl overflow-hidden">
        <CardHeader className="py-5 px-6 border-b border-stone-divider flex flex-row items-center gap-3">
          <PieChart className="w-5 h-5 text-royal-signal shrink-0" />
          <div>
            <CardTitle className="text-[16px] font-semibold text-midnight-ink">Asnaf Allocations</CardTitle>
            <p className="text-[13px] text-slate-caption">Breakdown across 8 Quranic categories</p>
          </div>
        </CardHeader>
        <CardContent className="p-6 flex flex-col gap-5">
          {paymentsLoading || payments.length === 0 ? (
            <div className="text-center py-8 text-ash-helper text-[13px]">
              No allocations recorded to generate metric graphs.
            </div>
          ) : (
            ASNAF_CATEGORIES.map((cat) => {
              const amount = asnafTotals[cat.value] || 0;
              const percent = totalDistributed > 0 ? (amount / totalDistributed) * 100 : 0;
              return (
                <div key={cat.value} className="space-y-1">
                  <div className="flex justify-between text-[12px] font-medium">
                    <span className="text-graphite-body truncate max-w-[70%]">{cat.label}</span>
                    <span className="font-mono text-slate-caption">
                      ${amount.toFixed(0)} ({Math.round(percent)}%)
                    </span>
                  </div>
                  <Progress value={percent} className="h-1.5 bg-lavender-wash [&>div]:bg-royal-signal" />
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <CalcDetailsDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        loading={calcDetailsLoading}
        calc={selectedCalc}
      />
    </>
  );
};

export default Overview;