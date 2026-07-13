import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Sliders, AlertTriangle, RefreshCw } from 'lucide-react';

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    goldPricePerGram: 0,
    silverPricePerGram: 0,
    nisabGoldGrams: 87.48,
    nisabSilverGrams: 612.36,
  });

  const [formPrices, setFormPrices] = useState({
    goldPricePerGram: '',
    silverPricePerGram: '',
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/settings');
      setSettings(res.data || {});
      setFormPrices({
        goldPricePerGram: res.data?.goldPricePerGram?.toString() || '0',
        silverPricePerGram: res.data?.silverPricePerGram?.toString() || '0',
      });
    } catch (err) {
      console.error('Failed to load active settings:', err);
      setError('Could not retrieve active pricing settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSyncPrices = async () => {
    setError('');
    setSuccess(false);
    setSyncing(true);
    try {
      const res = await api.post('/settings/sync');
      setSettings(res.data || {});
      setFormPrices({
        goldPricePerGram: res.data?.goldPricePerGram?.toString() || '0',
        silverPricePerGram: res.data?.silverPricePerGram?.toString() || '0',
      });
      setSuccess(true);
    } catch (err) {
      console.error('Failed to sync settings:', err);
      setError(err.response?.data?.message || 'Failed to sync with live market rates');
    } finally {
      setSyncing(false);
    }
  };

  const handleChange = (e) => {
    setFormPrices((prev) => ({ ...prev, [e.target.id]: e.target.value }));
    setSuccess(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    const goldVal = Number(formPrices.goldPricePerGram);
    const silverVal = Number(formPrices.silverPricePerGram);

    if (isNaN(goldVal) || goldVal <= 0 || isNaN(silverVal) || silverVal <= 0) {
      setError('Prices must be valid positive numbers');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.put('/settings', {
        goldPricePerGram: goldVal,
        silverPricePerGram: silverVal,
      });
      setSettings(res.data);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update settings');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-snow-canvas">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-lavender-wash border-t-royal-signal rounded-full animate-spin"></div>
          <span className="font-sans text-[14px] text-ash-helper font-medium">Loading settings...</span>
        </div>
      </div>
    );
  }

  const currentGoldNisab = settings.goldPricePerGram * settings.nisabGoldGrams;
  const currentSilverNisab = settings.silverPricePerGram * settings.nisabSilverGrams;

  return (
    <div className="min-h-[85vh] bg-snow-canvas font-sans py-16 px-4">
      <div className="mx-auto max-w-[600px] flex flex-col gap-8">
        
        {/* Header Block */}
        <div>
          <h1 className="text-[28px] font-semibold text-midnight-ink leading-tight tracking-tight flex items-center gap-2">
            <Sliders className="w-6 h-6 text-royal-signal" /> Administrative Controls
          </h1>
          <p className="text-[14px] text-slate-caption mt-1">
            Update gold and silver market prices to adjust global Nisab calculation thresholds.
          </p>
        </div>

        {/* Current Info & Form Card */}
        <Card className="border-stone-divider shadow-xl rounded-2xl bg-white overflow-hidden">
          <CardHeader className="py-6 px-8 border-b border-stone-divider bg-lavender-wash/20 flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-[16px] font-semibold text-midnight-ink">Market Rates Override</CardTitle>
              <CardDescription className="text-slate-caption text-[13px] mt-1">
                Changes reflect instantly across all guest and user calculations.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleSyncPrices}
              disabled={syncing}
              className="rounded-full border-royal-signal text-royal-signal hover:bg-lavender-wash/50 px-4 py-1.5 h-auto text-[13px] font-medium flex items-center gap-1.5 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync Live Prices'}
            </Button>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="p-8 flex flex-col gap-6">
              
              {error && (
                <div className="bg-coral-lost/10 border border-coral-lost/25 text-coral-lost text-[13px] rounded-xl p-3 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="bg-mint-win/10 border border-mint-win/20 text-mint-win text-[13px] rounded-xl p-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Market prices updated successfully!
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="goldPricePerGram" className="text-slate-caption font-semibold">Gold Price (৳ per gram)</Label>
                  <Input
                    id="goldPricePerGram"
                    type="number"
                    step="0.001"
                    placeholder="0.00"
                    value={formPrices.goldPricePerGram}
                    onChange={handleChange}
                    className="rounded-xl border-stone-divider font-mono"
                    required
                  />
                  <span className="block text-[11px] text-ash-helper mt-1.5">
                    Gold Nisab: <strong>৳{currentGoldNisab.toLocaleString(undefined, {maximumFractionDigits: 2})}</strong>
                  </span>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="silverPricePerGram" className="text-slate-caption font-semibold">Silver Price (৳ per gram)</Label>
                  <Input
                    id="silverPricePerGram"
                    type="number"
                    step="0.001"
                    placeholder="0.00"
                    value={formPrices.silverPricePerGram}
                    onChange={handleChange}
                    className="rounded-xl border-stone-divider font-mono"
                    required
                  />
                  <span className="block text-[11px] text-ash-helper mt-1.5">
                    Silver Nisab: <strong>৳{currentSilverNisab.toLocaleString(undefined, {maximumFractionDigits: 2})}</strong>
                  </span>
                </div>
              </div>

              <hr className="border-stone-divider mt-2" />

              <div className="space-y-2.5 bg-lavender-wash/40 p-4 rounded-xl border border-stone-divider text-[13px] text-slate-caption">
                <p className="font-semibold text-midnight-ink mb-1">Calculation Guidelines:</p>
                <p>&bull; Gold standard is locked at **{settings.nisabGoldGrams} grams**.</p>
                <p>&bull; Silver standard is locked at **{settings.nisabSilverGrams} grams**.</p>
                <p>&bull; Global formula: Nisab = Price &times; Weight.</p>
              </div>

            </CardContent>

            <CardFooter className="bg-fog-surface py-4 px-8 border-t border-stone-divider flex justify-end">
              <Button
                type="submit"
                disabled={submitting || success}
                className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white font-medium text-[14px] px-6 py-2.5 h-auto border border-royal-signal"
              >
                {submitting ? 'Updating...' : 'Save Market Prices'}
              </Button>
            </CardFooter>
          </form>
        </Card>

      </div>
    </div>
  );
};

export default AdminSettings;
