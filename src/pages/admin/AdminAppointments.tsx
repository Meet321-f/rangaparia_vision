import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Appointment } from '../../types/database';
import { Calendar, CheckCircle2, Clock, XCircle, RefreshCw } from 'lucide-react';

export const AdminAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [remarksDraft, setRemarksDraft] = useState<{ [id: number]: string }>({});
  const [flash, setFlash] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const fetchAppointments = async () => {
    setLoading(true);
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('appointments')
          .select('*')
          .order('appointment_date', { ascending: false });

        if (error) throw error;
        if (data) {
          setAppointments(data);
          const rem: { [id: number]: string } = {};
          data.forEach((a) => {
            rem[a.id] = (a as any).admin_remarks || '';
          });
          setRemarksDraft(rem);
        }
      } catch (err: any) {
        console.warn('Appointments error:', err);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleStatusChange = async (id: number, newStatus: Appointment['status']) => {
    setUpdatingId(id);
    const remark = remarksDraft[id] || '';

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase
          .from('appointments')
          .update({ status: newStatus, admin_remarks: remark })
          .eq('id', id);

        if (error) throw error;
        setFlash({ type: 'success', text: `Appointment status updated to ${newStatus.toUpperCase()}.` });
        setAppointments((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: newStatus, admin_remarks: remark } as any : a))
        );
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Failed to update status: ${err.message}` });
      }
    } else {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: newStatus, admin_remarks: remark } as any : a))
      );
      setFlash({ type: 'success', text: `Simulated update to ${newStatus.toUpperCase()}.` });
    }
    setUpdatingId(null);
  };

  const filteredAppointments = appointments.filter((a) => {
    if (filter === 'all') return true;
    return a.status === filter;
  });

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Eye Check-up Clinic Appointments</h1>
          <p>Review examination requests, schedule consultations, and log optometrist notes</p>
        </div>
        <div>
          <button
            type="button"
            onClick={fetchAppointments}
            className="btn-admin btn-admin-secondary"
            title="Refresh database records"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      <div className="admin-content-body">
        {flash && (
          <div className={`admin-alert admin-alert-${flash.type}`}>
            {flash.text}
          </div>
        )}

        <div className="card-box">
          <div className="card-box-header" style={{ flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`btn-admin ${filter === tab ? 'btn-admin-primary' : 'btn-admin-secondary'}`}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.72rem', textTransform: 'uppercase' }}
                >
                  {tab}
                </button>
              ))}
            </div>

            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Showing: <strong>{filteredAppointments.length}</strong> consults
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patient Details</th>
                  <th>Date & Timing</th>
                  <th>Clinical Notes / Reason</th>
                  <th>Current Status</th>
                  <th>Update Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.length > 0 ? (
                  filteredAppointments.map((apt) => (
                    <tr key={apt.id}>
                      <td>
                        <strong>{apt.full_name}</strong>
                        <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)' }}>
                          📞 {apt.phone} {apt.email ? `• ${apt.email}` : ''}
                        </div>
                      </td>
                      <td>
                        <div>{formatDate(apt.appointment_date)}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--gold-light)' }}>
                          ⏰ {apt.preferred_time || '10:00 AM - 12:00 PM'}
                        </div>
                      </td>
                      <td style={{ maxWidth: 260 }}>
                        <div style={{ fontSize: '0.75rem' }}>{apt.notes || 'General Vision Acuity Test'}</div>
                        <input
                          type="text"
                          placeholder="Optometrist remarks..."
                          value={remarksDraft[apt.id] || ''}
                          onChange={(e) => setRemarksDraft({ ...remarksDraft, [apt.id]: e.target.value })}
                          className="form-control pf-sm"
                          style={{ marginTop: '0.35rem', fontSize: '0.72rem' }}
                        />
                      </td>
                      <td>
                        <span className={`status-pill status-${apt.status}`}>
                          {apt.status?.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(apt.id, 'confirmed')}
                            className="btn-admin btn-admin-primary"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.68rem' }}
                            title="Confirm Patient Slot"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(apt.id, 'completed')}
                            className="btn-admin btn-admin-secondary"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.68rem' }}
                            title="Mark Exam Finished"
                          >
                            Done
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(apt.id, 'cancelled')}
                            className="btn-admin btn-admin-danger"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.68rem' }}
                            title="Cancel Booking"
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--admin-text-muted)' }}>
                      {loading ? 'Retrieving appointments...' : 'No appointments matching selected status.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};
