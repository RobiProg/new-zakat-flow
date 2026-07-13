import React, { useState } from 'react';

import api from '@/lib/api';
import { useAuditData } from '@/hooks/useAuditData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { History as HistoryIcon } from 'lucide-react';
import PageHeader from '@/components/dashboard/PageHeader';
import CalcDetailsDialog from '@/components/dashboard/CalcDetailsDialog';

/**
 * History — /dashboard/history.
 * Shows the full audit snapshot history table. Each row's "View" button
 * opens the same CalcDetailsDialog used on the Overview.
 */
const History = () => {
  const { history, historyLoading } = useAuditData();

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedCalc, setSelectedCalc] = useState(null);
  const [calcDetailsLoading, setCalcDetailsLoading] = useState(false);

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
        title="Audit History"
        description="Past Zakat obligations computations. Click View on any row to inspect its full ledger."
      />

      <Card className="border-stone-divider shadow-sm bg-white rounded-2xl overflow-hidden">
        <CardHeader className="py-5 px-6 border-b border-stone-divider flex flex-row items-center gap-3">
          <HistoryIcon className="w-5 h-5 text-royal-signal shrink-0" />
          <div>
            <CardTitle className="text-[16px] font-semibold text-midnight-ink">Audit Snapshot History</CardTitle>
            <p className="text-[13px] text-slate-caption">Past Zakat obligations computations</p>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {historyLoading ? (
            <div className="p-12 text-center text-ash-helper text-body-sm">Loading calculations history...</div>
          ) : history.length === 0 ? (
            <div className="p-12 text-center text-ash-helper text-body-sm">
              No calculations found. Save a calculation from the Home Page.
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-lavender-wash/20">
                <TableRow className="border-stone-divider">
                  <TableHead className="font-semibold text-slate-caption">Audit Date</TableHead>
                  <TableHead className="font-semibold text-slate-caption">Nisab Used</TableHead>
                  <TableHead className="font-semibold text-slate-caption">Net Wealth</TableHead>
                  <TableHead className="font-semibold text-slate-caption">Zakat Due</TableHead>
                  <TableHead className="font-semibold text-slate-caption text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((h) => (
                  <TableRow key={h._id} className="border-stone-divider hover:bg-lavender-wash/20">
                    <TableCell className="font-medium text-graphite-body text-[14px]">
                      {new Date(h.calculationDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="capitalize text-[13px] text-slate-caption">
                      <span className="inline-flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${h.nisabMetalUsed === 'gold' ? 'bg-amber-pending' : 'bg-cobalt-glow'}`} />
                        {h.nisabMetalUsed}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-graphite-body text-[13px]">
                      ${h.netWealth.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell className="font-mono text-[14px] font-bold text-royal-signal">
                      ${h.zakatDue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetails(h._id)}
                        className="text-royal-signal hover:text-royal-signal hover:bg-royal-signal/5 font-semibold text-[13px] rounded-lg px-3 py-1 h-auto"
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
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

export default History;