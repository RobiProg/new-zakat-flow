import React from 'react';
import { Calendar, User, CheckCircle, ShieldAlert, Clock, AlertTriangle } from 'lucide-react';

const StatusTimeline = ({ beneficiary }) => {
  if (!beneficiary) return null;

  // Build the list of status events starting with creation
  const milestones = [
    {
      status: 'pending',
      title: 'Profile Registered',
      timestamp: beneficiary.createdAt,
      actor: beneficiary.createdBy,
      note: 'Profile entered pending queue.',
    },
  ];

  // Map subsequent transition history
  if (beneficiary.verificationHistory && beneficiary.verificationHistory.length > 0) {
    beneficiary.verificationHistory.forEach((h) => {
      let title = `Status changed to ${h.to}`;
      if (h.to === 'verified') title = 'Profile Verified';
      if (h.to === 'approved') title = 'Profile Approved';
      if (h.to === 'rejected') title = 'Profile Rejected';
      if (h.to === 'archived') title = 'Profile Archived';

      milestones.push({
        status: h.to,
        title,
        timestamp: h.timestamp,
        actor: h.actor,
        note: h.note,
      });
    });
  }

  // Sort milestones chronologically (oldest to newest)
  milestones.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  const getStatusStyle = (s) => {
    switch (s) {
      case 'approved':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600',
          dot: 'bg-emerald-500',
          icon: CheckCircle,
        };
      case 'verified':
        return {
          bg: 'bg-royal-signal/10 border-royal-signal/20 text-royal-signal',
          dot: 'bg-royal-signal',
          icon: Clock,
        };
      case 'rejected':
        return {
          bg: 'bg-coral-lost/10 border-coral-lost/20 text-coral-lost',
          dot: 'bg-coral-lost',
          icon: ShieldAlert,
        };
      case 'archived':
        return {
          bg: 'bg-amber-500/10 border-amber-500/20 text-amber-600',
          dot: 'bg-amber-500',
          icon: AlertTriangle,
        };
      case 'pending':
      default:
        return {
          bg: 'bg-slate-500/10 border-slate-500/20 text-slate-500',
          dot: 'bg-slate-400',
          icon: User,
        };
    }
  };

  return (
    <div className="space-y-4">
      <h4 className="text-[12px] uppercase tracking-wider text-slate-caption font-bold border-b border-stone-divider pb-1">
        Workflow Verification History
      </h4>

      <div className="relative pl-6 border-l-2 border-stone-divider/60 ml-3 space-y-6 pt-1">
        {milestones.map((m, idx) => {
          const style = getStatusStyle(m.status);
          const Icon = style.icon;
          const formattedDate = new Date(m.timestamp).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
          });

          return (
            <div key={idx} className="relative group">
              {/* Bullet Node */}
              <div className={`absolute -left-[31px] top-0.5 size-4 rounded-full border-2 border-white flex items-center justify-center ${style.dot} shadow-sm`} />

              {/* Content Panel */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-midnight-ink text-[13px]">{m.title}</span>
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full border capitalize ${style.bg}`}>
                    {m.status}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ash-helper">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {formattedDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" /> By: {m.actor?.name || m.actor?.email || 'System / Officer'}
                  </span>
                </div>

                {m.note && (
                  <p className="text-[12px] bg-slate-50 p-2.5 rounded-lg border border-stone-divider text-graphite-body italic mt-1.5 leading-relaxed">
                    &ldquo;{m.note}&rdquo;
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatusTimeline;
