import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import StatusTimeline from '@/components/beneficiary/StatusTimeline';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertCircle,
  Eye,
  Check,
  X,
  Search,
  CheckCircle,
  User,
  Activity,
} from 'lucide-react';

const AdminVerifications = () => {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Dialog States
  const [selectedBeneficiary, setSelectedBeneficiary] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/beneficiaries', {
        params: {
          limit: 100, // Fetch a larger batch for administrative queues
        },
      });
      // Filter list to pending or verified profiles for the action queue
      const queueList = (res.data.docs || []).filter(
        (b) => b.status === 'pending' || b.status === 'verified'
      );
      setBeneficiaries(queueList);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch verifications queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleVerify = async (id, name) => {
    if (!window.confirm(`Verify beneficiary profile for "${name}"?`)) return;
    setLoading(true);
    try {
      await api.post(`/beneficiaries/${id}/verify`);
      fetchQueue();
    } catch (err) {
      setError(err.response?.data?.message || 'Verification transition failed');
      setLoading(false);
    }
  };

  const handleApprove = async (id, name) => {
    if (!window.confirm(`Approve beneficiary profile for "${name}"? This will enable fund allocations.`)) return;
    setLoading(true);
    try {
      await api.post(`/beneficiaries/${id}/approve`);
      fetchQueue();
    } catch (err) {
      setError(err.response?.data?.message || 'Approval transition failed');
      setLoading(false);
    }
  };

  const handleOpenReject = (beneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setRejectReason('');
    setRejectOpen(true);
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return;

    setSubmitting(true);
    try {
      await api.post(`/beneficiaries/${selectedBeneficiary._id}/reject`, {
        reason: rejectReason,
      });
      setRejectOpen(false);
      fetchQueue();
    } catch (err) {
      alert(err.response?.data?.message || 'Rejection transition failed');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredQueue = beneficiaries.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.nid.includes(search) ||
      b.phone.includes(search);
    const matchesStatus = statusFilter === 'all' ? true : b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="container mx-auto px-4 py-8 font-sans max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-midnight-ink">Verification Queue</h1>
        <p className="text-slate-caption text-[14px] mt-1">
          Review socioeconomic records, execute evaluation checks, and approve/reject profiles.
        </p>
      </div>

      {error && (
        <div className="bg-coral-lost/10 border border-coral-lost/25 text-coral-lost rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 w-4 h-4 text-ash-helper" />
          <Input
            placeholder="Search queue by Name, NID, or Phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 rounded-xl border-stone-divider"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-stone-divider bg-white px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2"
        >
          <option value="all">All Pending Actions</option>
          <option value="pending">Pending Verification Only</option>
          <option value="verified">Pending Approval Only</option>
        </select>
      </div>

      {/* Main Table */}
      <Card className="border-stone-divider shadow-md rounded-2xl bg-white overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-lavender-wash/20 border-b border-stone-divider text-[13px] text-slate-caption font-semibold">
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-4">National ID</th>
                  <th className="py-4 px-4 text-center">Score</th>
                  <th className="py-4 px-4 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-divider text-[14px]">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center">
                      <div className="w-8 h-8 border-4 border-lavender-wash border-t-royal-signal rounded-full animate-spin mx-auto mb-2" />
                      <span className="text-ash-helper text-[13px]">Loading queue...</span>
                    </td>
                  </tr>
                ) : filteredQueue.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-ash-helper">
                      <div className="text-center max-w-[280px] mx-auto">
                        <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto mb-3 opacity-60" />
                        <p className="font-semibold text-midnight-ink text-[15px]">All caught up!</p>
                        <p className="text-[13px] text-slate-caption mt-1">
                          No profiles are awaiting verification or approval actions.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredQueue.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6 font-medium text-midnight-ink">{b.name}</td>
                      <td className="py-4 px-4 font-mono text-[13px] text-graphite-body">{b.nid}</td>
                      <td className="py-4 px-4 text-center font-bold text-midnight-ink">{b.eligibilityScore}/100</td>
                      <td className="py-4 px-4 text-center">
                        <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                          b.status === 'verified'
                            ? 'bg-royal-signal/10 text-royal-signal border-royal-signal/20'
                            : 'bg-slate-400/10 text-slate-500 border-slate-400/20'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end items-center gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              setSelectedBeneficiary(b);
                              setDetailsOpen(true);
                            }}
                            title="Inspect Profile"
                            className="size-8 rounded-full text-slate-caption hover:text-royal-signal hover:bg-royal-signal/5"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          
                          {b.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => handleVerify(b._id, b.name)}
                              className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white gap-1 px-3 py-1 h-auto text-[12px]"
                            >
                              <Check className="w-3.5 h-3.5" /> Verify
                            </Button>
                          )}
                          
                          {b.status === 'verified' && (
                            <Button
                              size="sm"
                              onClick={() => handleApprove(b._id, b.name)}
                              className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white gap-1 px-3 py-1 h-auto text-[12px]"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenReject(b)}
                            className="rounded-full border-coral-lost text-coral-lost hover:bg-coral-lost/5 gap-1 px-3 py-1 h-auto text-[12px]"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Rejection Dialog */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="rounded-2xl border-stone-divider bg-white max-w-[440px] font-sans">
          <form onSubmit={handleRejectSubmit}>
            <DialogHeader>
              <DialogTitle className="text-[17px] font-semibold text-midnight-ink">
                Reject Beneficiary Profile
              </DialogTitle>
              <DialogDescription className="text-[13px] text-slate-caption">
                Please specify a reason or details for rejecting this profile.
              </DialogDescription>
            </DialogHeader>

            <div className="py-4">
              <Label htmlFor="reason" className="text-[12px] font-medium text-slate-caption mb-1.5 block">
                Rejection Reason
              </Label>
              <textarea
                id="reason"
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Specify reasons (e.g. Income exceeds threshold limits, Invalid NID record, etc.)"
                className="flex min-h-[100px] w-full rounded-xl border border-stone-divider bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setRejectOpen(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button type="submit" className="rounded-full bg-coral-lost hover:bg-coral-lost/90 text-white" disabled={submitting}>
                {submitting ? 'Rejecting...' : 'Reject Profile'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="rounded-2xl border-stone-divider bg-white max-w-[580px] font-sans">
          <DialogHeader>
            <DialogTitle className="text-[17px] font-semibold text-midnight-ink flex items-center gap-2">
              <User className="w-5 h-5 text-royal-signal" /> Profile Details Checklist
            </DialogTitle>
            <DialogDescription className="text-[13px] text-slate-caption">
              Verify attributes before taking workflow actions
            </DialogDescription>
          </DialogHeader>

          {selectedBeneficiary && (
            <div className="space-y-4 mt-2 overflow-y-auto max-h-[60vh] pr-1">
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px]">
                <DialogRow label="Name" value={selectedBeneficiary.name} />
                <DialogRow label="NID" value={selectedBeneficiary.nid} />
                <DialogRow label="Phone" value={selectedBeneficiary.phone} />
                <DialogRow label="Income" value={`${(selectedBeneficiary.income || 0).toLocaleString()} BDT`} />
                <DialogRow label="Family Size" value={selectedBeneficiary.familySize} />
                <DialogRow label="Employment" value={selectedBeneficiary.employment} className="capitalize" />
                <DialogRow label="Housing" value={selectedBeneficiary.housing} className="capitalize" />
                <DialogRow label="Disability" value={selectedBeneficiary.disability ? 'Yes' : 'No'} />
                <DialogRow label="Medical" value={selectedBeneficiary.medicalCondition || 'none'} />
                <DialogRow label="Vulnerability" value={selectedBeneficiary.vulnerability || 'none'} />
                <DialogRow label="Location" value={selectedBeneficiary.location} className="capitalize" />
              </div>

              <div className="border-t border-stone-divider pt-3">
                <span className="text-[11px] uppercase tracking-wider font-bold text-slate-caption block mb-1">Full Address Details</span>
                <p className="text-[13px] bg-slate-50 p-2.5 rounded-lg border border-stone-divider text-graphite-body italic">
                  {selectedBeneficiary.address}
                </p>
              </div>

              {/* Status Timeline */}
              <div className="border-t border-stone-divider pt-4">
                <StatusTimeline beneficiary={selectedBeneficiary} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

function DialogRow({ label, value, className = '' }) {
  return (
    <div className="flex justify-between py-0.5 border-b border-slate-50">
      <span className="text-slate-caption">{label}:</span>
      <span className={`text-midnight-ink font-semibold ${className}`}>{value}</span>
    </div>
  );
}

export default AdminVerifications;
