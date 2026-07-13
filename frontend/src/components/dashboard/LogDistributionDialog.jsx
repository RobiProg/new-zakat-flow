import React, { useState } from 'react';
import { CheckCircle2, PlusCircle } from 'lucide-react';

import api from '@/lib/api';
import { ASNAF_CATEGORIES } from '@/lib/asnaf';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

/**
 * LogDistributionDialog — the "Log Zakat Distribution" form. Lives in the
 * dashboard shell so every child route page (Overview, History, Distributions)
 * can open it via the same topbar button.
 *
 * Props:
 *   history         array of past calculations (used to populate the "Linked
 *                   Audit Reference" picker). Pass from useAuditData().history.
 *   onSuccess()     optional callback fired after a successful submit (the
 *                   shell uses this to refetch audit data).
 */
const LogDistributionDialog = ({ history = [], onSuccess }) => {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    calculationId: '',
    amount: '',
    category: '',
    recipientDetails: '',
    notes: '',
  });

  const resetForm = () =>
    setForm({
      calculationId: '',
      amount: '',
      category: '',
      recipientDetails: '',
      notes: '',
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!form.amount || Number(form.amount) <= 0) {
      setError('Please specify an amount greater than zero');
      return;
    }
    if (!form.category) {
      setError('Please select a valid Asnaf category');
      return;
    }
    if (!form.recipientDetails) {
      setError('Please fill in recipient details');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        amount: Number(form.amount),
        category: form.category,
        recipientDetails: form.recipientDetails,
        notes: form.notes,
        calculationId: form.calculationId && form.calculationId !== 'none' ? form.calculationId : undefined,
      };
      await api.post('/payments', payload);
      setSuccess(true);
      resetForm();
      onSuccess?.();

      setTimeout(() => {
        setOpen(false);
        setSuccess(false);
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log distribution payment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white font-medium px-5 py-2.5 h-auto text-[14px] gap-2 shadow-sm-3 border border-royal-signal">
          <PlusCircle className="w-4 h-4" />
          Log Distribution
        </Button>
      </DialogTrigger>

      <DialogContent className="rounded-2xl border-stone-divider bg-white max-w-[460px]">
        <DialogHeader>
          <DialogTitle className="text-[18px] font-semibold text-midnight-ink">
            Log Zakat Distribution
          </DialogTitle>
          <DialogDescription className="text-slate-caption text-[14px]">
            Document details of your charity flow to verifying channels.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {error && (
            <div className="bg-coral-lost/10 border border-coral-lost/25 text-coral-lost text-[13px] rounded-xl p-3">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-mint-win/10 border border-mint-win/20 text-mint-win text-[13px] rounded-xl p-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Distribution payment logged successfully!
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="amount" className="text-slate-caption font-medium">
              Distribution Amount ($)
            </Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
              className="rounded-xl border-stone-divider font-mono"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category" className="text-slate-caption font-medium">
              Quranic Asnaf Category
            </Label>
            <Select
              value={form.category}
              onValueChange={(val) => setForm((p) => ({ ...p, category: val }))}
            >
              <SelectTrigger className="rounded-xl border-stone-divider">
                <SelectValue placeholder="Select Asnaf Channel" />
              </SelectTrigger>
              <SelectContent className="bg-white border-stone-divider rounded-xl">
                {ASNAF_CATEGORIES.map((c) => (
                  <SelectItem
                    key={c.value}
                    value={c.value}
                    className="hover:bg-lavender-wash rounded-lg py-2"
                  >
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="recipientDetails" className="text-slate-caption font-medium">
              Recipient / Charity Name
            </Label>
            <Input
              id="recipientDetails"
              placeholder="e.g. Red Cross or Individual Name"
              value={form.recipientDetails}
              onChange={(e) => setForm((p) => ({ ...p, recipientDetails: e.target.value }))}
              className="rounded-xl border-stone-divider"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="calculationId" className="text-slate-caption font-medium">
              Linked Audit Reference (Optional)
            </Label>
            <Select
              value={form.calculationId}
              onValueChange={(val) => setForm((p) => ({ ...p, calculationId: val }))}
            >
              <SelectTrigger className="rounded-xl border-stone-divider">
                <SelectValue placeholder="Link past calculation" />
              </SelectTrigger>
              <SelectContent className="bg-white border-stone-divider rounded-xl">
                <SelectItem value="none" className="hover:bg-lavender-wash rounded-lg py-2">
                  None (Standalone Payment)
                </SelectItem>
                {history.filter((h) => h.isEligible).map((h) => (
                  <SelectItem
                    key={h._id}
                    value={h._id}
                    className="hover:bg-lavender-wash rounded-lg py-2 font-mono text-xs"
                  >
                    {new Date(h.calculationDate).toLocaleDateString()} - Due: $
                    {h.zakatDue.toFixed(2)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes" className="text-slate-caption font-medium">
              Notes (Optional)
            </Label>
            <Input
              id="notes"
              placeholder="Transaction references, receipt details..."
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              className="rounded-xl border-stone-divider"
            />
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              disabled={submitting || success}
              className="w-full rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white font-medium text-[14px] py-3 h-auto"
            >
              {submitting ? 'Logging...' : 'Submit Log'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default LogDistributionDialog;