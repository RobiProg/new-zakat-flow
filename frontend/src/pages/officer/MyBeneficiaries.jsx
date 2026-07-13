import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertCircle, Eye, Edit2, Search, User, ClipboardCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import StatusTimeline from '@/components/beneficiary/StatusTimeline';

const MyBeneficiaries = () => {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const [selectedBeneficiary, setSelectedBeneficiary] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const fetchMySubmissions = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/beneficiaries', {
        params: {
          page,
          limit: 10,
          mine: 'true',
          search,
        },
      });
      setBeneficiaries(res.data.docs || []);
      setTotalPages(res.data.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch submissions list');
    } fill: {
      // fallback block
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMySubmissions();
  }, [page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchMySubmissions();
  };

  const getStatusBadge = (s) => {
    switch (s) {
      case 'approved':
        return 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20';
      case 'verified':
        return 'bg-royal-signal/10 text-royal-signal border border-royal-signal/20';
      case 'rejected':
        return 'bg-coral-lost/10 text-coral-lost border border-coral-lost/20';
      case 'pending':
      default:
        return 'bg-slate-400/10 text-slate-500 border border-slate-400/20';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 font-sans max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-midnight-ink">My Registered Beneficiaries</h1>
        <p className="text-slate-caption text-[14px] mt-1">
          Review and monitor the status of beneficiary applications you have registered.
        </p>
      </div>

      {error && (
        <div className="bg-coral-lost/10 border border-coral-lost/25 text-coral-lost rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 w-4 h-4 text-ash-helper" />
          <Input
            placeholder="Search my submissions by Name, NID, or Phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 rounded-xl border-stone-divider"
          />
        </div>
        <Button type="submit" className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white px-6">
          Search
        </Button>
      </form>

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
                      <span className="text-ash-helper text-[13px]">Loading submissions...</span>
                    </td>
                  </tr>
                ) : beneficiaries.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-ash-helper">
                      <div className="text-center max-w-[280px] mx-auto">
                        <ClipboardCheck className="w-8 h-8 text-ash-helper mx-auto mb-3 opacity-60" />
                        <p className="font-semibold text-midnight-ink text-[15px]">No profiles registered</p>
                        <p className="text-[13px] text-slate-caption mt-1">
                          You haven't registered any beneficiary profiles yet.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  beneficiaries.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6 font-medium text-midnight-ink">{b.name}</td>
                      <td className="py-4 px-4 font-mono text-[13px] text-graphite-body">{b.nid}</td>
                      <td className="py-4 px-4 text-center font-bold text-midnight-ink">{b.eligibilityScore}/100</td>
                      <td className="py-4 px-4 text-center">
                        <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border capitalize ${getStatusBadge(b.status)}`}>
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
                            <Link to={`/dashboard/beneficiaries/edit/${b._id}`}>
                              <Button
                                size="icon"
                                variant="ghost"
                                title="Edit Profile"
                                className="size-8 rounded-full text-slate-caption hover:text-royal-signal hover:bg-royal-signal/5"
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && beneficiaries.length > 0 && (
            <div className="flex justify-between items-center px-6 py-4 border-t border-stone-divider text-[13px] text-slate-caption">
              <div>
                Showing page <span className="font-semibold text-midnight-ink">{page}</span> of{' '}
                <span className="font-semibold text-midnight-ink">{totalPages}</span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="size-8 rounded-xl border-stone-divider"
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-8 rounded-xl border-stone-divider"
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="rounded-2xl border-stone-divider bg-white max-w-[580px] font-sans">
          <DialogHeader>
            <DialogTitle className="text-[17px] font-semibold text-midnight-ink flex items-center gap-2">
              <User className="w-5 h-5 text-royal-signal" /> Profile Details Checklist
            </DialogTitle>
            <DialogDescription className="text-[13px] text-slate-caption">
              Review registered information and history logs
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

export default MyBeneficiaries;
