import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { getSettingsAPI, updateSettingsAPI } from '../services/api';

const Settings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await getSettingsAPI();
      setSettings(data.data);
    } catch {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await updateSettingsAPI(settings);
      setSettings(data.data);
      toast.success('Settings saved');
    } catch {
      toast.error('Save failed');
    } finally {
      setSaving(false);
    }
  };

  const update = (field, value) => setSettings((s) => ({ ...s, [field]: value }));

  if (loading) return <LoadingSpinner className="py-20" size="lg" />;
  if (!settings) return null;

  return (
    <div className="max-w-2xl">
      <form onSubmit={handleSubmit} className="card space-y-5">
        <h3 className="text-lg font-semibold border-b pb-3">School Information</h3>

        <div>
          <label className="text-sm font-medium">School Name</label>
          <input value={settings.schoolName || ''} onChange={(e) => update('schoolName', e.target.value)} className="input-field mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Address</label>
          <textarea value={settings.schoolAddress || ''} onChange={(e) => update('schoolAddress', e.target.value)} className="input-field mt-1" rows={2} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Phone</label>
            <input value={settings.schoolPhone || ''} onChange={(e) => update('schoolPhone', e.target.value)} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input type="email" value={settings.schoolEmail || ''} onChange={(e) => update('schoolEmail', e.target.value)} className="input-field mt-1" />
          </div>
        </div>

        <h3 className="text-lg font-semibold border-b pb-3 pt-4">Payroll Settings</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Working Days / Month</label>
            <input type="number" value={settings.workingDaysPerMonth || 26} onChange={(e) => update('workingDaysPerMonth', +e.target.value)} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Default PF %</label>
            <input type="number" value={settings.pfPercent || 12} onChange={(e) => update('pfPercent', +e.target.value)} className="input-field mt-1" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="taxEnabled"
            checked={settings.taxEnabled ?? true}
            onChange={(e) => update('taxEnabled', e.target.checked)}
            className="w-4 h-4 text-primary-600 rounded"
          />
          <label htmlFor="taxEnabled" className="text-sm font-medium">Enable Tax Deduction</label>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
};

export default Settings;
