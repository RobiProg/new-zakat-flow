import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Heart, Save, AlertCircle } from 'lucide-react';

const Donate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    amount: '',
    paymentMethod: '',
    transactionReference: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const amt = Number(formData.amount);
    if (isNaN(amt) || amt <= 0) {
      setError('Please enter a valid positive donation amount.');
      return;
    }

    if (!formData.paymentMethod) {
      setError('Please select a payment method.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/donations', {
        amount: amt,
        paymentMethod: formData.paymentMethod,
        transactionReference: formData.transactionReference,
        notes: formData.notes,
      });
      navigate('/donor/donations');
    } catch (err) {
      console.error('Failed to submit donation:', err);
      setError(err.response?.data?.message || 'Failed to submit donation profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-snow-canvas font-sans py-10 px-6">
      <div className="max-w-[600px] mx-auto flex flex-col gap-6">
        
        {/* Title Block */}
        <div>
          <h1 className="text-[26px] font-semibold text-midnight-ink leading-tight tracking-tight flex items-center gap-2">
            <Heart className="w-6 h-6 text-royal-signal fill-royal-signal/15" /> Record Zakat Contribution
          </h1>
          <p className="text-[14px] text-slate-caption mt-1">
            Specify amount, method, and references for your Zakat contribution. Administrators will verify and confirm receipt.
          </p>
        </div>

        {/* Form Card */}
        <Card className="border-stone-divider shadow-xl rounded-2xl bg-white overflow-hidden">
          <CardHeader className="py-6 px-8 border-b border-stone-divider bg-lavender-wash/20">
            <CardTitle className="text-[16px] font-semibold text-midnight-ink">New Donation Record</CardTitle>
            <CardDescription className="text-slate-caption text-[13px] mt-1">
              Your contribution will remain as pending status until validated by our finance desk.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="p-8 space-y-6">
              
              {error && (
                <div className="bg-coral-lost/10 border border-coral-lost/25 text-coral-lost text-[13px] rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Amount */}
              <div className="space-y-2">
                <Label htmlFor="amount" className="font-semibold text-midnight-ink text-[14px]">
                  Contribution Amount (BDT)
                </Label>
                <Input
                  id="amount"
                  type="number"
                  min="1"
                  placeholder="e.g. 5000"
                  value={formData.amount}
                  onChange={handleChange}
                  className="rounded-xl border-stone-divider font-semibold text-midnight-ink text-base h-11"
                  required
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <Label htmlFor="paymentMethod" className="font-semibold text-midnight-ink text-[14px]">
                  Payment Method
                </Label>
                <select
                  id="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                  className="flex h-11 w-full rounded-xl border border-stone-divider bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2"
                  required
                >
                  <option value="">Select Payment Method</option>
                  <option value="bank-transfer">Bank Transfer</option>
                  <option value="mobile-banking">Mobile Banking (bKash / Nagad)</option>
                  <option value="card">Credit/Debit Card</option>
                  <option value="cash">Cash Contribution</option>
                  <option value="other">Other Method</option>
                </select>
              </div>

              {/* Transaction Reference */}
              <div className="space-y-2">
                <Label htmlFor="transactionReference" className="font-semibold text-midnight-ink text-[14px]">
                  Transaction Reference / Receipt Number
                </Label>
                <Input
                  id="transactionReference"
                  type="text"
                  placeholder="e.g. TXN-123456789"
                  value={formData.transactionReference}
                  onChange={handleChange}
                  className="rounded-xl border-stone-divider h-11 font-mono"
                />
                <span className="block text-[11px] text-ash-helper mt-1">
                  Optional. Provide transaction ID, deposit reference, or check number.
                </span>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="font-semibold text-midnight-ink text-[14px]">
                  Add Notes
                </Label>
                <textarea
                  id="notes"
                  placeholder="e.g. Contribution for general allocation..."
                  value={formData.notes}
                  onChange={handleChange}
                  className="flex min-h-[90px] w-full rounded-xl border border-stone-divider bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2"
                />
              </div>

            </CardContent>

            <CardFooter className="bg-fog-surface py-4 px-8 border-t border-stone-divider flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                className="rounded-full px-5 py-2 h-auto text-[13px] font-semibold"
                onClick={() => navigate('/donor/donations')}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white px-6 py-2.5 h-auto text-[13px] font-semibold flex items-center gap-1.5 border border-royal-signal"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Submitting...' : 'Submit Donation'}
              </Button>
            </CardFooter>
          </form>
        </Card>

      </div>
    </div>
  );
};

export default Donate;
