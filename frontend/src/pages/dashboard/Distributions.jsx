import React from 'react';

import { useAuditData } from '@/hooks/useAuditData';
import { getAsnafLabel } from '@/lib/asnaf';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Landmark } from 'lucide-react';
import PageHeader from '@/components/dashboard/PageHeader';

/**
 * Distributions — /dashboard/distributions.
 * Shows the full charity distribution log table.
 */
const Distributions = () => {
  const { payments, paymentsLoading } = useAuditData();

  return (
    <>
      <PageHeader
        title="Distribution Log"
        description="Logs of Zakat funds sent to Asnaf channels. Use Log Distribution in the topbar to record a new entry."
      />

      <Card className="border-stone-divider shadow-sm bg-white rounded-2xl overflow-hidden">
        <CardHeader className="py-5 px-6 border-b border-stone-divider flex flex-row items-center gap-3">
          <Landmark className="w-5 h-5 text-mint-win shrink-0" />
          <div>
            <CardTitle className="text-[16px] font-semibold text-midnight-ink">Charity Distribution Log</CardTitle>
            <p className="text-[13px] text-slate-caption">Logs of Zakat funds sent to Asnaf channels</p>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {paymentsLoading ? (
            <div className="p-12 text-center text-ash-helper text-body-sm">Loading distributions logs...</div>
          ) : payments.length === 0 ? (
            <div className="p-12 text-center text-ash-helper text-body-sm">
              No distributions logged yet. Click &quot;Log Distribution&quot; to record one.
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-lavender-wash/20">
                <TableRow className="border-stone-divider">
                  <TableHead className="font-semibold text-slate-caption">Date</TableHead>
                  <TableHead className="font-semibold text-slate-caption">Recipient</TableHead>
                  <TableHead className="font-semibold text-slate-caption">Category (Asnaf)</TableHead>
                  <TableHead className="font-semibold text-slate-caption">Notes</TableHead>
                  <TableHead className="font-semibold text-slate-caption text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p._id} className="border-stone-divider hover:bg-lavender-wash/20">
                    <TableCell className="text-graphite-body text-[13px]">
                      {new Date(p.paymentDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-medium text-graphite-body text-[14px]">
                      {p.recipientDetails}
                    </TableCell>
                    <TableCell className="text-[13px] text-slate-caption">
                      {getAsnafLabel(p.category)}
                    </TableCell>
                    <TableCell className="text-[12px] text-ash-helper max-w-[200px] truncate">
                      {p.notes || '-'}
                    </TableCell>
                    <TableCell className="font-mono text-[14px] font-bold text-mint-win text-right">
                      ${p.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
};

export default Distributions;