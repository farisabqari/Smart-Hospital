import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, RotateCcw, Mail, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { settingsService } from '../services/settingsService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      settingsService.getAll().catch(() => ({ data: [] })),
      settingsService.getEmailTemplates().catch(() => ({ data: [] })),
    ]).then(([sRes, tRes]) => {
      setSettings(Array.isArray(sRes.data) ? sRes.data : []);
      setTemplates(Array.isArray(tRes.data) ? tRes.data : []);
    }).catch(() => toast.error('Failed to load settings'))
    .finally(() => setLoading(false));
  }, []);

  const handleUpdateSetting = async (id, value) => {
    try {
      await settingsService.update(id, { value });
      toast.success('Setting updated');
    } catch (err) {
      toast.error('Failed to update setting');
    }
  };

  const handleUpdateTemplate = async (id, data) => {
    try {
      await settingsService.updateEmailTemplate(id, data);
      toast.success('Template updated');
    } catch (err) {
      toast.error('Failed to update template');
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'email', label: 'Email Templates', icon: Mail },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-[#f2f2f2] rounded animate-pulse" />
        <div className="bg-white rounded-[6px] border border-gray-100 p-6">
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-12 bg-[#f2f2f2] rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Settings</h1>
        <p className="text-[#7e7e7e] text-sm mt-1">Manage hospital configuration and email templates</p>
      </div>

      <div className="flex gap-2 border-b border-gray-100 pb-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-[6px] transition-colors ${
              activeTab === id
                ? 'text-[#e60000] border-b-2 border-[#e60000]'
                : 'text-[#7e7e7e] hover:text-[#25282b]'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'general' && (
        <Card>
          <div className="space-y-5">
            {settings.length === 0 && (
              <p className="text-[#7e7e7e] text-sm text-center py-8">No settings configured yet</p>
            )}
            {settings.map((s) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between gap-6 py-2"
              >
                <div className="flex-1">
                  <label className="text-sm font-medium text-[#25282b]">{s.key}</label>
                  {s.description && (
                    <p className="text-xs text-[#7e7e7e] mt-0.5">{s.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    className="input-voda w-64"
                    defaultValue={s.value}
                    onBlur={(e) => {
                      if (e.target.value !== s.value) handleUpdateSetting(s.id, e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.target.blur();
                    }}
                  />
                  <button
                    onClick={() => handleUpdateSetting(s.id, s.value)}
                    className="p-2 text-[#7e7e7e] hover:text-[#e60000] transition-colors"
                    title="Reset"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'email' && (
        <div className="space-y-4">
          {templates.length === 0 && (
            <Card>
              <p className="text-[#7e7e7e] text-sm text-center py-8">No email templates configured</p>
            </Card>
          )}
          {templates.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <EmailTemplateCard template={t} onSave={handleUpdateTemplate} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function EmailTemplateCard({ template, onSave }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    subject: template.subject || '',
    body: template.body || '',
  });

  const handleSave = async () => {
    await onSave(template.id, form);
    setEditing(false);
  };

  return (
    <Card>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#25282b]">{template.key || template.name}</h3>
            {template.description && (
              <p className="text-xs text-[#7e7e7e]">{template.description}</p>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => setEditing(!editing)}>
            {editing ? 'Cancel' : 'Edit'}
          </Button>
        </div>

        {editing ? (
          <div className="space-y-3">
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Subject</label>
              <input
                className="input-voda"
                value={form.subject}
                onChange={(e) => setForm({...form, subject: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Body</label>
              <textarea
                className="input-voda"
                rows={6}
                value={form.body}
                onChange={(e) => setForm({...form, body: e.target.value})}
              />
            </div>
            <div className="flex justify-end">
              <Button onClick={handleSave}><Save size={16} /> Save Template</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-[#7e7e7e]">Subject: </span>
              <span className="text-[#25282b]">{template.subject || '-'}</span>
            </div>
            <div>
              <span className="text-[#7e7e7e]">Body: </span>
              <p className="text-[#25282b] mt-1 bg-[#f2f2f2] p-3 rounded-[6px] whitespace-pre-wrap text-xs">
                {(template.body || '').slice(0, 200)}
                {(template.body || '').length > 200 ? '...' : ''}
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
