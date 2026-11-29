import { useState, useEffect } from 'react';
import { Briefcase, Plus, Trash2, ExternalLink, CheckCircle2, X, Sparkles } from 'lucide-react';
import { REAL_GOI_OPPORTUNITIES, type Opportunity } from '../student/OpportunitiesPage';
import { getCustomSchemes, addCustomScheme, deleteCustomScheme } from '../../utils/adminStore';
import { api } from '../../services/apiClient';

export default function AdminSchemesPage() {
  const [customSchemes, setCustomSchemes] = useState<Opportunity[]>(() => getCustomSchemes());
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    api
      .getSchemes()
      .then((remote) => {
        if (Array.isArray(remote) && remote.length > 0) {
          setCustomSchemes(remote);
        }
      })
      .catch(() => {});
  }, []);

  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('DEPwD · Govt of India');
  const [ministry] = useState('Ministry of Social Justice & Empowerment');
  const [category, setCategory] = useState<Opportunity['category']>('scholarships');
  const [subsidyAmount, setSubsidyAmount] = useState('');
  const [officialPortal, setOfficialPortal] = useState('https://swavlambancard.gov.in');
  const [helpline, setHelpline] = useState('1800-599-0019');
  const [summary, setSummary] = useState('');
  const [eligibilityText, setEligibilityText] = useState('Indian citizen with ≥ 40% benchmark disability (UDID Card)');

  const handleAddScheme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    const newScheme: Opportunity = {
      id: `custom-scheme-${Date.now()}`,
      title: title.trim(),
      department: department.trim() || 'DEPwD',
      ministry: ministry.trim() || 'Government of India',
      category,
      badge: 'Admin Published Scheme',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      subsidyAmount: subsidyAmount.trim() || 'Full Benefit',
      subsidyNote: 'Verified by Beyond Limits Admin',
      heroImage: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=800&q=80',
      officialPortal: officialPortal.trim() || 'https://swavlambancard.gov.in',
      portalLabel: 'Visit Official Portal',
      eligibility: eligibilityText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      disabilityTypes: ['Blindness & Low Vision', 'Deaf & Hard of Hearing', 'Locomotor Disability', 'Autism & Neurodivergent'],
      keyBenefits: [subsidyAmount.trim() || 'Direct government support & fee waiver', 'Accessible application support'],
      documentsRequired: ['UDID Card or Valid Disability Certificate', 'Identity & Educational Proof'],
      deadlineOrFrequency: 'Open / Rolling Cycle',
      helpline: helpline.trim() || '1800-599-0019',
      summary: summary.trim(),
      howToApplySteps: [
        'Visit the official government portal linked above.',
        'Log in or register using your UDID number.',
        'Upload required documents and submit your application.',
      ],
    };

    addCustomScheme(newScheme);
    setCustomSchemes((prev) => [newScheme, ...prev]);
    api.createScheme(newScheme).catch(() => {});
    setTitle('');
    setSubsidyAmount('');
    setSummary('');
    setShowForm(false);
    setToast(`Government scheme "${newScheme.title}" published to Student Opportunities!`);
    setTimeout(() => setToast(null), 3500);
  };

  const handleDelete = (id: string) => {
    deleteCustomScheme(id);
    setCustomSchemes((prev) => prev.filter((s) => s.id !== id));
    api.deleteScheme(id).catch(() => {});
  };

  const allSchemes = [...customSchemes, ...REAL_GOI_OPPORTUNITIES];

  return (
    <div className="animate-fade-in space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1 className="text-2xl font-bold text-text">Government Schemes &amp; Jobs</h1>
            <span className="badge badge-teal font-mono text-xs">{allSchemes.length} Live Schemes</span>
          </div>
          <p className="text-sm text-text-light">
            Publish new Divyangjan scholarships, ADIP grants, loans, or reserved jobs — they appear immediately for students
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="btn btn-primary btn-sm self-start sm:self-center flex items-center gap-1.5"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Cancel' : 'Add Government Scheme'}</span>
        </button>
      </div>

      {toast && (
        <div className="p-3.5 rounded-2xl bg-emerald-100 border border-emerald-400 text-emerald-950 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleAddScheme} className="card border-2 border-purple-400 space-y-4">
          <h2 className="text-base font-extrabold text-text flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-purple-600" />
            <span>Add New Government Scheme / Opportunity</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Scheme Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. State Divyangjan Digital Laptop Grant 2026"
                className="input"
              />
            </div>

            <div>
              <label className="label">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Opportunity['category'])}
                className="input"
              >
                <option value="scholarships">Scholarships &amp; Education Grants</option>
                <option value="subsidies">ADIP &amp; Assistive Devices</option>
                <option value="jobs">4% Reserved Govt Jobs</option>
                <option value="loans">Concessional Loans (NDFDC)</option>
                <option value="corporate">Inclusive Corporate Hiring</option>
              </select>
            </div>

            <div>
              <label className="label">Department / Agency</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="input"
              />
            </div>

            <div>
              <label className="label">Benefit / Subsidy Highlight *</label>
              <input
                type="text"
                required
                value={subsidyAmount}
                onChange={(e) => setSubsidyAmount(e.target.value)}
                placeholder="e.g. ₹25,000 Annual Grant or 100% Free Aid"
                className="input"
              />
            </div>

            <div>
              <label className="label">Official Portal URL</label>
              <input
                type="url"
                value={officialPortal}
                onChange={(e) => setOfficialPortal(e.target.value)}
                className="input"
              />
            </div>

            <div>
              <label className="label">Helpline Number</label>
              <input
                type="text"
                value={helpline}
                onChange={(e) => setHelpline(e.target.value)}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="label">Summary / Description *</label>
            <textarea
              rows={3}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Explain who this scheme helps and what benefits students receive..."
              className="input resize-none"
            />
          </div>

          <div>
            <label className="label">Eligibility Criteria (one per line)</label>
            <textarea
              rows={2}
              value={eligibilityText}
              onChange={(e) => setEligibilityText(e.target.value)}
              className="input resize-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost btn-sm">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              <Sparkles className="w-4 h-4" />
              <span>Publish Scheme</span>
            </button>
          </div>
        </form>
      )}

      {/* Schemes List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allSchemes.map((scheme) => {
          const isCustom = scheme.id.startsWith('custom-scheme-');
          return (
            <div key={scheme.id} className="card space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap mb-1">
                    <span className="badge badge-teal uppercase text-[10px]">{scheme.category}</span>
                    <span className="badge badge-amber text-[10px]">{scheme.subsidyAmount}</span>
                    {isCustom && <span className="badge badge-lavender text-[10px]">Admin Added</span>}
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-text">{scheme.title}</h3>
                  <p className="text-[11px] text-text-light">{scheme.department}</p>
                </div>
                {isCustom && (
                  <button
                    type="button"
                    onClick={() => handleDelete(scheme.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-100 text-text-light hover:text-rose-700 cursor-pointer shrink-0"
                    title="Remove custom scheme"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-xs text-text-light line-clamp-2">{scheme.summary}</p>
              <div className="pt-1 flex items-center justify-between text-xs">
                <span className="text-text-light">Helpline: {scheme.helpline}</span>
                <a
                  href={scheme.officialPortal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-700 font-bold inline-flex items-center gap-1 hover:underline"
                >
                  <span>Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
