import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Scale, CheckCircle2, AlertTriangle, Sliders, Save } from 'lucide-react';
import PriorityBadge from '@/components/beneficiary/PriorityBadge';

const EligibilityWeights = () => {
  const [weights, setWeights] = useState({
    income: 20,
    familySize: 20,
    employment: 15,
    housing: 15,
    medical: 10,
    disability: 10,
    vulnerability: 10,
  });

  const [initialWeights, setInitialWeights] = useState({
    income: 20,
    familySize: 20,
    employment: 15,
    housing: 15,
    medical: 10,
    disability: 10,
    vulnerability: 10,
  });

  const [sampleBeneficiary, setSampleBeneficiary] = useState({
    income: 15000,
    familySize: 4,
    employment: 'day-laborer',
    housing: 'rented',
    medicalCondition: 'severe asthma',
    disability: false,
    vulnerability: 'none',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Fetch settings from API
  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/settings');
      if (res.data?.eligibilityWeights) {
        const w = res.data.eligibilityWeights;
        setWeights(w);
        setInitialWeights(w);
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
      setError('Could not retrieve active settings configuration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleWeightChange = (key, value) => {
    setWeights((prev) => ({ ...prev, [key]: Number(value) }));
    setSuccess(false);
    setError('');
  };

  const handleSampleChange = (key, value) => {
    let coercedValue = value;
    if (key === 'income' || key === 'familySize') {
      coercedValue = Number(value);
    } else if (key === 'disability') {
      coercedValue = value === 'true';
    }
    setSampleBeneficiary((prev) => ({ ...prev, [key]: coercedValue }));
  };

  // Pure function to calculate score locally for the preview card
  const calculateScoreLocal = (b, w) => {
    const weightsSum =
      w.income +
      w.familySize +
      w.employment +
      w.housing +
      w.medical +
      w.disability +
      w.vulnerability;

    if (weightsSum === 0) {
      return { score: 0, priority: 'low' };
    }

    // A. Income (lower income = higher need)
    let sIncome = 0.0;
    if (b.income <= 10000) sIncome = 1.0;
    else if (b.income <= 15000) sIncome = 0.8;
    else if (b.income <= 25000) sIncome = 0.5;
    else if (b.income <= 40000) sIncome = 0.2;

    // B. Family Size (larger family = higher need)
    let sFamilySize = 0.0;
    if (b.familySize >= 7) sFamilySize = 1.0;
    else if (b.familySize >= 5) sFamilySize = 0.8;
    else if (b.familySize >= 3) sFamilySize = 0.5;
    else if (b.familySize >= 2) sFamilySize = 0.2;

    // C. Employment
    const emp = (b.employment || '').toLowerCase().trim();
    let sEmployment = 0.0;
    if (emp === 'unemployed') sEmployment = 1.0;
    else if (emp === 'day-laborer') sEmployment = 0.8;
    else if (emp === 'retired') sEmployment = 0.6;
    else if (emp === 'self-employed') sEmployment = 0.3;

    // D. Housing
    const hsg = (b.housing || '').toLowerCase().trim();
    let sHousing = 0.0;
    if (hsg === 'homeless') sHousing = 1.0;
    else if (hsg === 'temporary-shelter') sHousing = 0.8;
    else if (hsg === 'slum-dwelling') sHousing = 0.6;
    else if (hsg === 'rented') sHousing = 0.3;

    // E. Medical Condition
    const med = (b.medicalCondition || '').toLowerCase().trim();
    let sMedical = 0.0;
    if (med && med !== 'none' && med !== 'healthy' && med !== 'normal' && med !== 'n/a') {
      const isSevere = /chronic|severe|critical|cancer|kidney|heart|stroke|paralysis/i.test(med);
      sMedical = isSevere ? 1.0 : 0.5;
    }

    // F. Disability
    const sDisability = b.disability === true ? 1.0 : 0.0;

    // G. Vulnerability
    const vul = (b.vulnerability || '').toLowerCase().trim();
    let sVulnerability = 0.0;
    if (vul && vul !== 'none' && vul !== 'n/a') {
      const isHigh = /orphan|widow|elderly|disabled|abandoned/i.test(vul);
      sVulnerability = isHigh ? 1.0 : 0.5;
    }

    const weightedSum =
      w.income * sIncome +
      w.familySize * sFamilySize +
      w.employment * sEmployment +
      w.housing * sHousing +
      w.medical * sMedical +
      w.disability * sDisability +
      w.vulnerability * sVulnerability;

    const score = Math.round((weightedSum / weightsSum) * 100);

    let priority = 'low';
    if (score >= 80) priority = 'high';
    else if (score >= 60) priority = 'medium';

    return { score, priority };
  };

  const preview = calculateScoreLocal(sampleBeneficiary, weights);

  const isDirty = JSON.stringify(weights) !== JSON.stringify(initialWeights);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setSaving(true);

    try {
      const res = await api.put('/settings', {
        eligibilityWeights: weights,
      });
      if (res.data?.eligibilityWeights) {
        setWeights(res.data.eligibilityWeights);
        setInitialWeights(res.data.eligibilityWeights);
      }
      setSuccess(true);
    } catch (err) {
      console.error('Failed to update settings:', err);
      setError(err.response?.data?.message || 'Failed to save eligibility weights.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-snow-canvas">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-lavender-wash border-t-royal-signal rounded-full animate-spin"></div>
          <span className="font-sans text-[14px] text-ash-helper font-medium">Loading weights configuration...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-snow-canvas font-sans py-10 px-6">
      <div className="max-w-[1200px] mx-auto flex flex-col gap-6">
        
        {/* Title Block */}
        <div>
          <h1 className="text-[26px] font-semibold text-midnight-ink leading-tight tracking-tight flex items-center gap-2">
            <Scale className="w-6 h-6 text-royal-signal" /> Configurable Eligibility Weights
          </h1>
          <p className="text-[14px] text-slate-caption mt-1">
            Adjust the scoring coefficients for socio-economic criteria. Changes recalculate beneficiary scores automatically.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Sliders Form */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <Card className="border-stone-divider shadow-xl rounded-2xl bg-white overflow-hidden">
              <CardHeader className="py-6 px-8 border-b border-stone-divider bg-lavender-wash/20">
                <CardTitle className="text-[16px] font-semibold text-midnight-ink">Configuration Sliders</CardTitle>
                <CardDescription className="text-slate-caption text-[13px] mt-1">
                  Adjust importance factor (0-100) for each indicator.
                </CardDescription>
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
                      <CheckCircle2 className="w-4 h-4 shrink-0" /> Configuration weights updated successfully!
                    </div>
                  )}

                  {isDirty && !success && (
                    <div className="bg-amber-pending/10 border border-amber-pending/20 text-amber-pending text-[13px] rounded-xl p-3 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" /> You have unsaved changes.
                    </div>
                  )}

                  <div className="space-y-6">
                    {/* Income weight slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="weight-income" className="font-semibold text-midnight-ink text-[14px]">Income Weight</Label>
                        <span className="text-[13px] font-bold text-royal-signal font-mono bg-lavender-wash/40 px-2 py-0.5 rounded-lg">{weights.income}</span>
                      </div>
                      <input
                        id="weight-income"
                        type="range"
                        min="0"
                        max="100"
                        value={weights.income}
                        onChange={(e) => handleWeightChange('income', e.target.value)}
                        className="w-full accent-royal-signal cursor-pointer"
                      />
                      <p className="text-[11px] text-ash-helper">Influenced by household monthly income levels.</p>
                    </div>

                    {/* Family size weight slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="weight-familySize" className="font-semibold text-midnight-ink text-[14px]">Family Size Weight</Label>
                        <span className="text-[13px] font-bold text-royal-signal font-mono bg-lavender-wash/40 px-2 py-0.5 rounded-lg">{weights.familySize}</span>
                      </div>
                      <input
                        id="weight-familySize"
                        type="range"
                        min="0"
                        max="100"
                        value={weights.familySize}
                        onChange={(e) => handleWeightChange('familySize', e.target.value)}
                        className="w-full accent-royal-signal cursor-pointer"
                      />
                      <p className="text-[11px] text-ash-helper">Prioritizes larger households requiring more support.</p>
                    </div>

                    {/* Employment weight slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="weight-employment" className="font-semibold text-midnight-ink text-[14px]">Employment Weight</Label>
                        <span className="text-[13px] font-bold text-royal-signal font-mono bg-lavender-wash/40 px-2 py-0.5 rounded-lg">{weights.employment}</span>
                      </div>
                      <input
                        id="weight-employment"
                        type="range"
                        min="0"
                        max="100"
                        value={weights.employment}
                        onChange={(e) => handleWeightChange('employment', e.target.value)}
                        className="w-full accent-royal-signal cursor-pointer"
                      />
                      <p className="text-[11px] text-ash-helper">Prioritizes unemployed applicants and day laborers.</p>
                    </div>

                    {/* Housing weight slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="weight-housing" className="font-semibold text-midnight-ink text-[14px]">Housing Weight</Label>
                        <span className="text-[13px] font-bold text-royal-signal font-mono bg-lavender-wash/40 px-2 py-0.5 rounded-lg">{weights.housing}</span>
                      </div>
                      <input
                        id="weight-housing"
                        type="range"
                        min="0"
                        max="100"
                        value={weights.housing}
                        onChange={(e) => handleWeightChange('housing', e.target.value)}
                        className="w-full accent-royal-signal cursor-pointer"
                      />
                      <p className="text-[11px] text-ash-helper">Prioritizes homeless and temporary shelter dwellers.</p>
                    </div>

                    {/* Medical weight slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="weight-medical" className="font-semibold text-midnight-ink text-[14px]">Medical Condition Weight</Label>
                        <span className="text-[13px] font-bold text-royal-signal font-mono bg-lavender-wash/40 px-2 py-0.5 rounded-lg">{weights.medical}</span>
                      </div>
                      <input
                        id="weight-medical"
                        type="range"
                        min="0"
                        max="100"
                        value={weights.medical}
                        onChange={(e) => handleWeightChange('medical', e.target.value)}
                        className="w-full accent-royal-signal cursor-pointer"
                      />
                      <p className="text-[11px] text-ash-helper">Weights additional support for chronic illnesses.</p>
                    </div>

                    {/* Disability weight slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="weight-disability" className="font-semibold text-midnight-ink text-[14px]">Disability Status Weight</Label>
                        <span className="text-[13px] font-bold text-royal-signal font-mono bg-lavender-wash/40 px-2 py-0.5 rounded-lg">{weights.disability}</span>
                      </div>
                      <input
                        id="weight-disability"
                        type="range"
                        min="0"
                        max="100"
                        value={weights.disability}
                        onChange={(e) => handleWeightChange('disability', e.target.value)}
                        className="w-full accent-royal-signal cursor-pointer"
                      />
                      <p className="text-[11px] text-ash-helper">Weights priority for disabled applicants.</p>
                    </div>

                    {/* Vulnerability weight slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="weight-vulnerability" className="font-semibold text-midnight-ink text-[14px]">Vulnerability Weight</Label>
                        <span className="text-[13px] font-bold text-royal-signal font-mono bg-lavender-wash/40 px-2 py-0.5 rounded-lg">{weights.vulnerability}</span>
                      </div>
                      <input
                        id="weight-vulnerability"
                        type="range"
                        min="0"
                        max="100"
                        value={weights.vulnerability}
                        onChange={(e) => handleWeightChange('vulnerability', e.target.value)}
                        className="w-full accent-royal-signal cursor-pointer"
                      />
                      <p className="text-[11px] text-ash-helper">Prioritizes orphans, widows, and elderly applicants.</p>
                    </div>
                  </div>

                </CardContent>

                <CardFooter className="bg-fog-surface py-4 px-8 border-t border-stone-divider flex justify-end">
                  <Button
                    type="submit"
                    disabled={saving || !isDirty}
                    className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white font-medium text-[14px] px-6 py-2.5 h-auto flex items-center gap-1.5 border border-royal-signal"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Weights Configuration'}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </div>

          {/* Right Column: Live Preview & Sample Editor */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Live Calculated Output Card */}
            <Card className="border-stone-divider shadow-xl rounded-2xl bg-gradient-to-b from-royal-signal to-indigo-900 text-white overflow-hidden">
              <CardContent className="p-8 flex flex-col gap-4 items-center text-center">
                <span className="text-lavender-wash/70 uppercase tracking-widest text-[11px] font-bold">Live Scoring Preview</span>
                <div className="size-28 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 mt-2">
                  <span className="text-[40px] font-bold font-mono">{preview.score}</span>
                </div>
                <div className="mt-2">
                  <span className="text-[13px] text-lavender-wash/80">Priority Classification:</span>
                  <div className="mt-1.5">
                    <PriorityBadge level={preview.priority} className={preview.priority === 'high' ? 'animate-pulse' : ''} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sample Beneficiary Editor Card */}
            <Card className="border-stone-divider shadow-xl rounded-2xl bg-white overflow-hidden">
              <CardHeader className="py-5 px-6 border-b border-stone-divider bg-lavender-wash/10 flex flex-row items-center gap-2">
                <Sliders className="w-5 h-5 text-royal-signal" />
                <div>
                  <CardTitle className="text-[15px] font-semibold text-midnight-ink">Sample Beneficiary Profile</CardTitle>
                  <CardDescription className="text-slate-caption text-[12px] mt-0.5">
                    Modify parameters to see how they impact the score.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                
                {/* Income */}
                <div className="space-y-1">
                  <Label htmlFor="sample-income" className="text-[12px] text-slate-caption font-semibold">Monthly Income (BDT)</Label>
                  <Input
                    id="sample-income"
                    type="number"
                    value={sampleBeneficiary.income}
                    onChange={(e) => handleSampleChange('income', e.target.value)}
                    className="rounded-xl h-9 text-[13px]"
                  />
                </div>

                {/* Family Size */}
                <div className="space-y-1">
                  <Label htmlFor="sample-family" className="text-[12px] text-slate-caption font-semibold">Family Size</Label>
                  <Input
                    id="sample-family"
                    type="number"
                    value={sampleBeneficiary.familySize}
                    onChange={(e) => handleSampleChange('familySize', e.target.value)}
                    className="rounded-xl h-9 text-[13px]"
                  />
                </div>

                {/* Employment */}
                <div className="space-y-1">
                  <Label htmlFor="sample-employment" className="text-[12px] text-slate-caption font-semibold">Employment Status</Label>
                  <select
                    id="sample-employment"
                    value={sampleBeneficiary.employment}
                    onChange={(e) => handleSampleChange('employment', e.target.value)}
                    className="flex h-9 w-full rounded-xl border border-stone-divider bg-white px-3 py-1 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2"
                  >
                    <option value="employed">Employed (Full-Time)</option>
                    <option value="self-employed">Self Employed</option>
                    <option value="retired">Retired</option>
                    <option value="day-laborer">Day Laborer</option>
                    <option value="unemployed">Unemployed</option>
                  </select>
                </div>

                {/* Housing */}
                <div className="space-y-1">
                  <Label htmlFor="sample-housing" className="text-[12px] text-slate-caption font-semibold">Housing Status</Label>
                  <select
                    id="sample-housing"
                    value={sampleBeneficiary.housing}
                    onChange={(e) => handleSampleChange('housing', e.target.value)}
                    className="flex h-9 w-full rounded-xl border border-stone-divider bg-white px-3 py-1 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2"
                  >
                    <option value="owned">Owned</option>
                    <option value="rented">Rented</option>
                    <option value="slum-dwelling">Slum Dwelling</option>
                    <option value="temporary-shelter">Temporary Shelter</option>
                    <option value="homeless">Homeless</option>
                  </select>
                </div>

                {/* Medical Condition */}
                <div className="space-y-1">
                  <Label htmlFor="sample-medical" className="text-[12px] text-slate-caption font-semibold">Medical Condition</Label>
                  <Input
                    id="sample-medical"
                    type="text"
                    value={sampleBeneficiary.medicalCondition}
                    onChange={(e) => handleSampleChange('medicalCondition', e.target.value)}
                    className="rounded-xl h-9 text-[13px]"
                    placeholder="e.g. chronic, none"
                  />
                </div>

                {/* Disability */}
                <div className="space-y-1">
                  <Label htmlFor="sample-disability" className="text-[12px] text-slate-caption font-semibold">Disability Status</Label>
                  <select
                    id="sample-disability"
                    value={sampleBeneficiary.disability.toString()}
                    onChange={(e) => handleSampleChange('disability', e.target.value)}
                    className="flex h-9 w-full rounded-xl border border-stone-divider bg-white px-3 py-1 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2"
                  >
                    <option value="false">No Disability</option>
                    <option value="true">Has Disability</option>
                  </select>
                </div>

                {/* Vulnerability */}
                <div className="space-y-1">
                  <Label htmlFor="sample-vulnerability" className="text-[12px] text-slate-caption font-semibold">Specific Vulnerability</Label>
                  <Input
                    id="sample-vulnerability"
                    type="text"
                    value={sampleBeneficiary.vulnerability}
                    onChange={(e) => handleSampleChange('vulnerability', e.target.value)}
                    className="rounded-xl h-9 text-[13px]"
                    placeholder="e.g. widow, orphan, none"
                  />
                </div>

              </CardContent>
            </Card>

          </div>
        </div>

      </div>
    </div>
  );
};

export default EligibilityWeights;
