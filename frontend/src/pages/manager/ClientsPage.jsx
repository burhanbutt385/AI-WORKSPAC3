import { useCallback, useEffect, useState } from 'react';
import { PasswordInput } from '../../components/common/PasswordInput.jsx';
import { Plus } from 'lucide-react';
import { teamService } from '../../services/teamService.js';
import { DataTable } from '../../components/common/DataTable.jsx';
import { SearchFilter } from '../../components/common/SearchFilter.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { usePagination } from '../../hooks/usePagination.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { Toast } from '../../components/common/Toast.jsx';

export function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    clientName: '',
    companyName: '',
    email: '',
    contactNumber: '',
    companyDetails: '',
    password: '',
  });

  const debouncedSearch = useDebounce(search);
  const { page, limit, setPage } = usePagination();

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const res = await teamService.listClients({
        page,
        limit,
        search: debouncedSearch || undefined,
      });
      setClients(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await teamService.createClient({
        ...form,
        password: form.password || undefined,
      });
      setModalOpen(false);
      setForm({ clientName: '', companyName: '', email: '', contactNumber: '', companyDetails: '', password: '' });
      fetchClients();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const columns = [
    { key: 'client_name', label: 'Client Name' },
    { key: 'company_name', label: 'Company' },
    { key: 'email', label: 'Email' },
    { key: 'contact_number', label: 'Contact' },
    { key: 'status', label: 'Status', render: (r) => <Badge value={r.status} /> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Client Management</h1>
          <p className="text-sm text-slate-500">Manage software-house clients and portal accounts</p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Client
        </button>
      </div>

      {error && <Toast type="error">{error}</Toast>}

      <SearchFilter
        search={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        placeholder="Search clients or companies..."
      />

      <DataTable columns={columns} rows={clients} loading={loading} meta={meta} onPageChange={setPage} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Client Account">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700">Client Name</label>
              <input
                required
                className="input-field mt-1"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Company Name</label>
              <input
                required
                className="input-field mt-1"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700">Email</label>
              <input
                type="email"
                required
                className="input-field mt-1"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700">Contact Number</label>
              <input
                className="input-field mt-1"
                value={form.contactNumber}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Portal Password (optional — creates Client login)</label>
            <div className="mt-1">
              <PasswordInput
                minLength={8}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Company Details</label>
            <textarea
              rows={2}
              className="input-field mt-1"
              value={form.companyDetails}
              onChange={(e) => setForm({ ...form, companyDetails: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create Client
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
