import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, Calculator, CheckCircle2, AlertTriangle } from 'lucide-react';

const Home = () => {
  const { isAuthenticated } = useAuth();
  
  // Prices settings
  const [settings, setSettings] = useState({
    goldPricePerGram: 0,
    silverPricePerGram: 0,
    nisabGoldGrams: 87.48,
    nisabSilverGrams: 612.36,
  });
  
  // Inputs
  const [assets, setAssets] = useState({
    cash: '',
    gold: '',
    silver: '',
    investments: '',
    receivables: '',
    businessAssets: '',
  });

  const [liabilities, setLiabilities] = useState({
    debts: '',
    bills: '',
  });

  const [nisabMetal, setNisabMetal] = useState('silver');

  // Outputs from calculate API
  const [result, setResult] = useState(null);
  const [calculating, setCalculating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Fetch settings on mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        setSettings(res.data);
      } catch (err) {
        console.error('Failed to fetch metal settings:', err);
      }
    };
    fetchSettings();
  }, []);

  // Recalculate when input files change
  useEffect(() => {
    // Perform dynamic calculation
    const delayDebounceFn = setTimeout(() => {
      handleCalculate();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [assets, liabilities, nisabMetal]);

  const handleInputChange = (section, field, value) => {
    setSaveSuccess(false);
    if (section === 'assets') {
      setAssets((prev) => ({ ...prev, [field]: value }));
    } else {
      setLiabilities((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleCalculate = async () => {
    setCalculating(true);
    try {
      // Coerce empty strings to 0
      const payloadAssets = Object.keys(assets).reduce((acc, key) => {
        acc[key] = assets[key] === '' ? 0 : Number(assets[key]);
        return acc;
      }, {});

      const payloadLiabilities = Object.keys(liabilities).reduce((acc, key) => {
        acc[key] = liabilities[key] === '' ? 0 : Number(liabilities[key]);
        return acc;
      }, {});

      const res = await api.post('/zakat/calculate', {
        assets: payloadAssets,
        liabilities: payloadLiabilities,
        nisabMetal,
      });

      setResult(res.data);
    } catch (err) {
      console.error('Calculation error:', err);
    } finally {
      setCalculating(false);
    }
  };

  const handleSaveCalculation = async () => {
    if (!isAuthenticated) return;
    setSaving(true);
    setSaveSuccess(false);
    try {
      const payloadAssets = Object.keys(assets).reduce((acc, key) => {
        acc[key] = assets[key] === '' ? 0 : Number(assets[key]);
        return acc;
      }, {});

      const payloadLiabilities = Object.keys(liabilities).reduce((acc, key) => {
        acc[key] = liabilities[key] === '' ? 0 : Number(liabilities[key]);
        return acc;
      }, {});

      await api.post('/zakat/history', {
        assets: payloadAssets,
        liabilities: payloadLiabilities,
        nisabMetal,
      });
      setSaveSuccess(true);
    } catch (err) {
      console.error('Failed to save calculation:', err);
    } finally {
      setSaving(false);
    }
  };

  // Math references
  const goldNisabValue = settings.goldPricePerGram * settings.nisabGoldGrams;
  const silverNisabValue = settings.silverPricePerGram * settings.nisabSilverGrams;
  const activeNisabThreshold = nisabMetal === 'gold' ? goldNisabValue : silverNisabValue;

  const currentAssetsSum = Object.values(assets).reduce((acc, val) => acc + (val === '' ? 0 : Number(val)), 0);
  const currentLiabilitiesSum = Object.values(liabilities).reduce((acc, val) => acc + (val === '' ? 0 : Number(val)), 0);
  const currentNetWealth = currentAssetsSum - currentLiabilitiesSum;
  
  // Progress computation
  const eligibilityPercentage = activeNisabThreshold > 0 
    ? Math.min(100, Math.max(0, (currentNetWealth / activeNisabThreshold) * 100))
    : 0;

  return (
    <div className="min-h-screen bg-snow-canvas font-sans pb-16">
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-lavender-wash/80 to-transparent pt-16 pb-12 text-center px-4">
        {/* Headline */}
        <h1 className="mx-auto max-w-4xl text-[44px] sm:text-[56px] font-semibold text-midnight-ink leading-[1.1] tracking-[-1.51px] mb-6">
          Calculate, track, and distribute your <span className="text-royal-signal">Zakat</span> in minutes.
        </h1>

        {/* Subtext */}
        <p className="mx-auto max-w-[560px] text-[16px] sm:text-[18px] text-slate-caption leading-relaxed mb-8">
          The modern sales-style CRM built for purifying your wealth. Accurately audit business assets, investments, and cash holdings against dynamic Nisab rates.
        </p>

        {/* CTA */}
        <div className="flex justify-center gap-4">
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white font-medium px-8 py-3 text-[15px] shadow-xl-2 border border-royal-signal gap-2 h-auto">
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          ) : (
            <Link to="/register">
              <Button className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white font-medium px-8 py-3 text-[15px] shadow-xl-2 border border-royal-signal gap-2 h-auto">
                Get started free <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mx-auto max-w-[1200px] px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
        
        {/* Left Side: Pricing Info & Inputs Form */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Metal Prices Banner */}
          <Card className="border-stone-divider shadow-sm rounded-2xl bg-white overflow-hidden">
            <CardHeader className="py-4 px-6 border-b border-stone-divider bg-lavender-wash/30">
              <div className="flex justify-between items-center">
                <CardTitle className="text-[16px] font-semibold text-midnight-ink">Active Nisab Market Rates</CardTitle>
                <span className="text-[11px] font-mono font-medium bg-royal-signal/10 text-royal-signal px-2 py-0.5 rounded">DYNAMIC</span>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 py-4 px-6">
              <div className="border-r border-stone-divider pr-4">
                <p className="text-[12px] text-ash-helper uppercase tracking-wider font-semibold mb-1">Gold Rate (1g)</p>
                <p className="text-[20px] font-mono font-bold text-graphite-body">৳{settings.goldPricePerGram.toFixed(2)}</p>
                <p className="text-[11px] text-slate-caption mt-1">Nisab ({settings.nisabGoldGrams}g): <strong className="text-midnight-ink font-semibold">৳{goldNisabValue.toLocaleString(undefined, {maximumFractionDigits: 2})}</strong></p>
              </div>
              <div className="pl-4">
                <p className="text-[12px] text-ash-helper uppercase tracking-wider font-semibold mb-1">Silver Rate (1g)</p>
                <p className="text-[20px] font-mono font-bold text-graphite-body">৳{settings.silverPricePerGram.toFixed(2)}</p>
                <p className="text-[11px] text-slate-caption mt-1">Nisab ({settings.nisabSilverGrams}g): <strong className="text-midnight-ink font-semibold">৳{silverNisabValue.toLocaleString(undefined, {maximumFractionDigits: 2})}</strong></p>
              </div>
            </CardContent>
          </Card>

          {/* Calculator Inputs Card */}
          <Card className="border-stone-divider shadow-sm rounded-2xl bg-white">
            <CardHeader className="py-5 px-6 border-b border-stone-divider">
              <CardTitle className="text-[18px] font-semibold text-midnight-ink">Wealth Ledger Audit</CardTitle>
              <CardDescription className="text-slate-caption text-[14px]">
                Input your current holdings. All numbers are processed live.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6 flex flex-col gap-6">
              {/* Assets Section */}
              <div>
                <h3 className="text-[14px] uppercase tracking-wider text-royal-signal font-semibold mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-royal-signal" /> Assets & Cash Equivalents
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cash" className="text-slate-caption font-medium">Cash in Hand / Banks</Label>
                    <Input
                      id="cash"
                      type="number"
                      placeholder="0.00"
                      value={assets.cash}
                      onChange={(e) => handleInputChange('assets', 'cash', e.target.value)}
                      className="rounded-xl border-stone-divider font-mono focus:border-royal-signal"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="investments" className="text-slate-caption font-medium">Stocks / Crypto / Mutual Funds</Label>
                    <Input
                      id="investments"
                      type="number"
                      placeholder="0.00"
                      value={assets.investments}
                      onChange={(e) => handleInputChange('assets', 'investments', e.target.value)}
                      className="rounded-xl border-stone-divider font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gold" className="text-slate-caption font-medium">Gold Asset Value (in currency)</Label>
                    <Input
                      id="gold"
                      type="number"
                      placeholder="0.00"
                      value={assets.gold}
                      onChange={(e) => handleInputChange('assets', 'gold', e.target.value)}
                      className="rounded-xl border-stone-divider font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="silver" className="text-slate-caption font-medium">Silver Asset Value (in currency)</Label>
                    <Input
                      id="silver"
                      type="number"
                      placeholder="0.00"
                      value={assets.silver}
                      onChange={(e) => handleInputChange('assets', 'silver', e.target.value)}
                      className="rounded-xl border-stone-divider font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="receivables" className="text-slate-caption font-medium">Receivables (Money owed to you)</Label>
                    <Input
                      id="receivables"
                      type="number"
                      placeholder="0.00"
                      value={assets.receivables}
                      onChange={(e) => handleInputChange('assets', 'receivables', e.target.value)}
                      className="rounded-xl border-stone-divider font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="businessAssets" className="text-slate-caption font-medium">Business Inventories & Liquid Cash</Label>
                    <Input
                      id="businessAssets"
                      type="number"
                      placeholder="0.00"
                      value={assets.businessAssets}
                      onChange={(e) => handleInputChange('assets', 'businessAssets', e.target.value)}
                      className="rounded-xl border-stone-divider font-mono"
                    />
                  </div>
                </div>
              </div>

              <hr className="border-stone-divider" />

              {/* Liabilities Section */}
              <div>
                <h3 className="text-[14px] uppercase tracking-wider text-coral-lost font-semibold mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral-lost" /> Liabilities & Immediate Debts
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="debts" className="text-slate-caption font-medium">Outstanding Debts / Loans</Label>
                    <Input
                      id="debts"
                      type="number"
                      placeholder="0.00"
                      value={liabilities.debts}
                      onChange={(e) => handleInputChange('liabilities', 'debts', e.target.value)}
                      className="rounded-xl border-stone-divider"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bills" className="text-slate-caption font-medium">Unpaid Bills / Business Expenses Due</Label>
                    <Input
                      id="bills"
                      type="number"
                      placeholder="0.00"
                      value={liabilities.bills}
                      onChange={(e) => handleInputChange('liabilities', 'bills', e.target.value)}
                      className="rounded-xl border-stone-divider"
                    />
                  </div>
                </div>
              </div>

              <hr className="border-stone-divider" />

              {/* Threshold Selection */}
              <div>
                <Label className="text-slate-caption font-semibold block mb-3">Nisab Threshold Standard</Label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setNisabMetal('silver')}
                    className={`flex-1 py-3.5 px-4 rounded-xl border text-center font-sans font-medium transition-all ${
                      nisabMetal === 'silver'
                        ? 'border-royal-signal bg-lavender-wash text-royal-signal'
                        : 'border-stone-divider bg-white text-graphite-body hover:border-slate-caption'
                    }`}
                  >
                    Silver Standard ({settings.nisabSilverGrams}g)
                    <span className="block text-[11px] text-ash-helper font-normal mt-0.5">Recommended (Standard Practice)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNisabMetal('gold')}
                    className={`flex-1 py-3.5 px-4 rounded-xl border text-center font-sans font-medium transition-all ${
                      nisabMetal === 'gold'
                        ? 'border-royal-signal bg-lavender-wash text-royal-signal'
                        : 'border-stone-divider bg-white text-graphite-body hover:border-slate-caption'
                    }`}
                  >
                    Gold Standard ({settings.nisabGoldGrams}g)
                    <span className="block text-[11px] text-ash-helper font-normal mt-0.5">Alternative Standard</span>
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Calculation Results Display */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <Card className="border-stone-divider shadow-xl rounded-2xl bg-white sticky top-24 overflow-hidden">
            <CardHeader className="bg-midnight-ink text-white py-6 px-8">
              <CardTitle className="text-[20px] font-semibold flex items-center gap-2">
                <Calculator className="w-5 h-5 text-cobalt-glow" /> Calculation Summary
              </CardTitle>
              <CardDescription className="text-ash-helper text-[14px]">
                Purification statement for your wealth
              </CardDescription>
            </CardHeader>

            <CardContent className="p-8 flex flex-col gap-6">
              
              {/* Numeric values */}
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-baseline border-b border-stone-divider pb-2.5">
                  <span className="text-slate-caption font-medium text-[14px]">Total Asset Ledger:</span>
                  <span className="font-mono text-graphite-body font-bold text-[16px]">৳{currentAssetsSum.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between items-baseline border-b border-stone-divider pb-2.5">
                  <span className="text-slate-caption font-medium text-[14px]">Total Debt & Liabilities:</span>
                  <span className="font-mono text-coral-lost font-bold text-[16px]">৳{currentLiabilitiesSum.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between items-baseline border-b border-stone-divider pb-2.5">
                  <span className="text-slate-caption font-medium text-[14px]">Net Zakat-eligible Wealth:</span>
                  <span className={`font-mono font-bold text-[20px] ${currentNetWealth < 0 ? 'text-coral-lost' : 'text-graphite-body'}`}>
                    ৳{currentNetWealth.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                  </span>
                </div>
                <div className="flex justify-between items-baseline border-b border-stone-divider pb-2.5">
                  <span className="text-slate-caption font-medium text-[14px]">Nisab Threshold Required:</span>
                  <span className="font-mono text-graphite-body font-medium text-[15px]">৳{activeNisabThreshold.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                </div>
              </div>

              {/* Progress to Nisab */}
              {currentNetWealth > 0 && (
                <div className="space-y-2 mt-2">
                  <div className="flex justify-between text-[12px] font-medium">
                    <span className="text-slate-caption">Nisab Threshold Reached:</span>
                    <span className="font-mono text-royal-signal">{Math.round(eligibilityPercentage)}%</span>
                  </div>
                  <Progress value={eligibilityPercentage} className="h-2.5 bg-lavender-wash [&>div]:bg-royal-signal" />
                </div>
              )}

              {/* Status Box */}
              {result && (
                <div className={`p-4 rounded-xl flex items-start gap-3 mt-2 ${
                  result.isEligible 
                    ? 'bg-mint-win/10 border border-mint-win/20 text-graphite-body' 
                    : 'bg-amber-pending/10 border border-amber-pending/20 text-graphite-body'
                }`}>
                  {result.isEligible ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-mint-win mt-0.5 shrink-0" />
                      <div>
                        <p className="font-semibold text-graphite-body text-[14px]">Nisab Threshold Met</p>
                        <p className="text-[12px] text-slate-caption leading-relaxed mt-0.5">
                          Your net wealth exceeds the selected Nisab threshold. Zakat is due at 2.5% on your total net wealth.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-5 h-5 text-amber-pending mt-0.5 shrink-0" />
                      <div>
                        <p className="font-semibold text-graphite-body text-[14px]">Nisab Not Met</p>
                        <p className="text-[12px] text-slate-caption leading-relaxed mt-0.5">
                          Your net wealth is currently below the required Nisab threshold. No Zakat obligation is due at this time.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Obligation Display */}
              {result && result.isEligible && (
                <div className="text-center bg-lavender-wash/50 p-6 rounded-2xl border border-stone-divider mt-4">
                  <span className="text-ash-helper text-[12px] uppercase tracking-wider font-semibold block mb-1">TOTAL ZAKAT DUE</span>
                  <span className="text-[36px] font-mono font-bold text-royal-signal block">
                    ৳{result.zakatDue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                  </span>
                </div>
              )}
            </CardContent>

            {/* Actions Footer */}
            {isAuthenticated && (
              <CardFooter className="bg-fog-surface py-4 px-8 border-t border-stone-divider flex justify-between items-center gap-4">
                {saveSuccess ? (
                  <div className="flex items-center gap-2 text-mint-win text-[14px] font-medium font-sans">
                    <CheckCircle2 className="w-4 h-4" /> Obligation snapshot saved!
                  </div>
                ) : (
                  <p className="text-[12px] text-ash-helper leading-tight">
                    Save this audit directly to your profile database history.
                  </p>
                )}
                
                <Button
                  onClick={handleSaveCalculation}
                  disabled={saving || saveSuccess || currentNetWealth <= 0}
                  className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white font-medium text-[13px] px-5 py-2.5 h-auto self-end shrink-0"
                >
                  {saving ? 'Saving...' : 'Save Audit'}
                </Button>
              </CardFooter>
            )}
          </Card>
        </div>

      </div>

    </div>
  );
};

export default Home;
