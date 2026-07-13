import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { AlertCircle, Save, ArrowLeft, Heart, User, DollarSign, MapPin } from 'lucide-react';

const BeneficiaryForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    name: '',
    nid: '',
    phone: '',
    income: '',
    familySize: '1',
    employment: '',
    address: '',
    location: '',
    housing: '',
    medicalCondition: 'none',
    disability: 'false',
    vulnerability: 'none',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [isArchived, setIsArchived] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      const fetchBeneficiary = async () => {
        try {
          const res = await api.get(`/beneficiaries/${id}`);
          const data = res.data;
          setFormData({
            name: data.name || '',
            nid: data.nid || '',
            phone: data.phone || '',
            income: data.income !== undefined ? String(data.income) : '',
            familySize: data.familySize !== undefined ? String(data.familySize) : '1',
            employment: data.employment || '',
            address: data.address || '',
            location: data.location || '',
            housing: data.housing || '',
            medicalCondition: data.medicalCondition || 'none',
            disability: String(data.disability),
            vulnerability: data.vulnerability || 'none',
          });
          setIsArchived(data.status === 'archived');
        } catch (err) {
          setError(err.response?.data?.message || 'Failed to load beneficiary details');
        } fill: {
          // fallback finally block
        }
        setFetching(false);
      };
      fetchBeneficiary();
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isArchived) return;

    setLoading(true);
    setError('');

    const payload = {
      ...formData,
      income: Number(formData.income) || 0,
      familySize: Number(formData.familySize) || 1,
      disability: formData.disability === 'true',
    };

    try {
      if (isEditMode) {
        await api.put(`/beneficiaries/${id}`, payload);
      } else {
        await api.post('/beneficiaries', payload);
      }
      navigate('/dashboard/beneficiaries');
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred during submission');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-lavender-wash border-t-royal-signal rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 font-sans max-w-4xl">
      <div className="flex justify-between items-center mb-6">
        <Button variant="ghost" className="rounded-full gap-2" onClick={() => navigate('/dashboard/beneficiaries')}>
          <ArrowLeft className="w-4 h-4" /> Back to list
        </Button>
        <h1 className="text-xl font-bold text-midnight-ink">
          {isEditMode ? 'Edit Beneficiary Profile' : 'Register New Beneficiary'}
        </h1>
      </div>

      {isArchived && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Profile Archived:</span> This beneficiary profile is archived (soft-deleted) and cannot be updated.
          </div>
        </div>
      )}

      {error && (
        <div className="bg-coral-lost/10 border border-coral-lost/25 text-coral-lost rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Section 1: Personal Details */}
          <Card className="border-stone-divider shadow-md rounded-2xl bg-white">
            <CardHeader className="bg-gradient-to-b from-lavender-wash/20 to-transparent pb-4">
              <div className="flex items-center gap-2 text-royal-signal">
                <User className="w-5 h-5" />
                <CardTitle className="text-[16px] font-semibold">Identity & Contact</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={formData.name} onChange={handleChange} disabled={isArchived} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nid">National ID (NID)</Label>
                <Input id="nid" value={formData.nid} onChange={handleChange} disabled={isArchived} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Contact Phone</Label>
                <Input id="phone" value={formData.phone} onChange={handleChange} disabled={isArchived} required />
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Socio-Economic details */}
          <Card className="border-stone-divider shadow-md rounded-2xl bg-white">
            <CardHeader className="bg-gradient-to-b from-lavender-wash/20 to-transparent pb-4">
              <div className="flex items-center gap-2 text-royal-signal">
                <DollarSign className="w-5 h-5" />
                <CardTitle className="text-[16px] font-semibold">Socio-Economic Factors</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="income">Monthly Income (BDT)</Label>
                <Input id="income" type="number" min="0" value={formData.income} onChange={handleChange} disabled={isArchived} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="familySize">Family Size</Label>
                <Input id="familySize" type="number" min="1" value={formData.familySize} onChange={handleChange} disabled={isArchived} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employment">Employment Status</Label>
                <select id="employment" value={formData.employment} onChange={handleChange} disabled={isArchived} className="flex h-10 w-full rounded-xl border border-stone-divider bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2" required>
                  <option value="">Select Employment</option>
                  <option value="unemployed">Unemployed</option>
                  <option value="employed">Employed</option>
                  <option value="day-laborer">Day Laborer</option>
                  <option value="self-employed">Self Employed</option>
                  <option value="retired">Retired</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Health & Vulnerability */}
          <Card className="border-stone-divider shadow-md rounded-2xl bg-white">
            <CardHeader className="bg-gradient-to-b from-lavender-wash/20 to-transparent pb-4">
              <div className="flex items-center gap-2 text-royal-signal">
                <Heart className="w-5 h-5" />
                <CardTitle className="text-[16px] font-semibold">Vulnerabilities & Health</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="disability">Disability Status</Label>
                <select id="disability" value={formData.disability} onChange={handleChange} disabled={isArchived} className="flex h-10 w-full rounded-xl border border-stone-divider bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2" required>
                  <option value="false">No Disability</option>
                  <option value="true">Has Disability</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="medicalCondition">Medical Condition</Label>
                <Input id="medicalCondition" value={formData.medicalCondition} onChange={handleChange} disabled={isArchived} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vulnerability">Specific Vulnerability</Label>
                <Input id="vulnerability" value={formData.vulnerability} onChange={handleChange} disabled={isArchived} placeholder="e.g. widow, orphan, elderly" />
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Geographic Info */}
          <Card className="border-stone-divider shadow-md rounded-2xl bg-white">
            <CardHeader className="bg-gradient-to-b from-lavender-wash/20 to-transparent pb-4">
              <div className="flex items-center gap-2 text-royal-signal">
                <MapPin className="w-5 h-5" />
                <CardTitle className="text-[16px] font-semibold">Geographic Details</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="location">District / Area Location</Label>
                <Input id="location" value={formData.location} onChange={handleChange} disabled={isArchived} placeholder="e.g. Dhaka, Rangpur" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="housing">Housing Status</Label>
                <select id="housing" value={formData.housing} onChange={handleChange} disabled={isArchived} className="flex h-10 w-full rounded-xl border border-stone-divider bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2" required>
                  <option value="">Select Housing</option>
                  <option value="rented">Rented</option>
                  <option value="owned">Owned</option>
                  <option value="slum-dwelling">Slum Dwelling</option>
                  <option value="temporary-shelter">Temporary Shelter</option>
                  <option value="homeless">Homeless</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Full Address Details</Label>
                <textarea id="address" value={formData.address} onChange={handleChange} disabled={isArchived} className="flex min-h-[80px] w-full rounded-xl border border-stone-divider bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2" required />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-4 mt-6">
          <Button type="button" variant="outline" className="rounded-full" onClick={() => navigate('/dashboard/beneficiaries')} disabled={loading}>
            Cancel
          </Button>
          {!isArchived && (
            <Button type="submit" disabled={loading} className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white gap-2 px-6">
              <Save className="w-4 h-4" /> {loading ? 'Saving...' : 'Save Profile'}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
};

export default BeneficiaryForm;
