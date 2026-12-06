import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { Tabs } from '../components/ui/Tabs';
import { FormField, FormSection } from '../components/ui/FormField';
import { TextField, TextArea, Toggle } from '../components/ui/Inputs';
import { Select } from '../components/ui/Select';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/Toast';
import { useAdminStore } from '../store/AdminStore';
import { useAdminAuth } from '../auth/AdminAuth';
import { can } from '../rbac';
import { loginActivity } from '../data/mockData';
import { formatDateTime } from '../utils/helpers';
import type { GeneralSettings, Locale, SecuritySettings } from '../types';

const localeOptions = [
  { value: 'en', label: 'English' },
  { value: 'fa', label: 'Persian' },
  { value: 'ar', label: 'Arabic' },
];

export default function SettingsPage() {
  const store = useAdminStore();
  const { session } = useAdminAuth();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'security' ? 'security' : 'general';
  const [confirmReset, setConfirmReset] = useState(false);

  const canEdit = session && can(session.roleId, 'settings', 'edit');
  const [general, setGeneral] = useState<GeneralSettings>(store.general);
  const [security, setSecurity] = useState<SecuritySettings>(store.security);
  const [dirty, setDirty] = useState(false);

  const setG = <K extends keyof GeneralSettings>(k: K, v: GeneralSettings[K]) => { setGeneral((p) => ({ ...p, [k]: v })); setDirty(true); };
  const setS = <K extends keyof SecuritySettings>(k: K, v: SecuritySettings[K]) => { setSecurity((p) => ({ ...p, [k]: v })); setDirty(true); };

  const save = () => {
    store.setGeneral(() => general);
    store.setSecurity(() => security);
    store.addLog({ adminId: session!.adminId, action: 'update', module: 'settings', targetType: 'settings', targetId: tab, targetLabel: titleCaseTab(tab), result: 'success' });
    setDirty(false);
    toast('Settings saved to mock state.', 'success');
  };

  const toggleLanguage = (loc: Locale) => {
    const has = general.enabledLanguages.includes(loc);
    if (loc === general.defaultLanguage && has) return toast('Default language cannot be disabled.', 'warning');
    setG('enabledLanguages', has ? general.enabledLanguages.filter((l) => l !== loc) : [...general.enabledLanguages, loc]);
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        description="General and security settings persist in mock state for this session."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Settings' }]}
        actions={
          <>
            {dirty && <StatusBadge tone="warning">Unsaved changes</StatusBadge>}
            <button onClick={() => { setGeneral(store.general); setSecurity(store.security); setDirty(false); }} disabled={!dirty} className="btn-secondary disabled:opacity-40">Cancel</button>
            <button onClick={save} disabled={!canEdit || !dirty} className="btn-primary disabled:opacity-40">Save</button>
          </>
        }
      />

      <div className="mb-4"><Tabs tabs={[{ id: 'general', label: 'General' }, { id: 'security', label: 'Security' }]} active={tab} onChange={(id) => setParams(id === 'security' ? { tab: 'security' } : {})} /></div>

      <fieldset disabled={!canEdit} className="space-y-4">
        {tab === 'general' ? (
          <>
            <FormSection title="Website Details">
              <FormField label="Website Name"><TextField value={general.websiteName} onChange={(e) => setG('websiteName', e.target.value)} /></FormField>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Contact Email"><TextField value={general.contactEmail} onChange={(e) => setG('contactEmail', e.target.value)} /></FormField>
                <FormField label="Contact Phone"><TextField value={general.contactPhone} onChange={(e) => setG('contactPhone', e.target.value)} /></FormField>
              </div>
              <FormField label="Address"><TextField value={general.address} onChange={(e) => setG('address', e.target.value)} /></FormField>
            </FormSection>

            <FormSection title="Social Links">
              {general.socialLinks.map((s, i) => (
                <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <TextField value={s.label} placeholder="Label" onChange={(e) => setG('socialLinks', general.socialLinks.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)))} />
                  <TextField className="sm:col-span-2" value={s.url} placeholder="URL" onChange={(e) => setG('socialLinks', general.socialLinks.map((x, idx) => (idx === i ? { ...x, url: e.target.value } : x)))} />
                  <button type="button" onClick={() => setG('socialLinks', general.socialLinks.filter((_, idx) => idx !== i))} className="text-left text-xs text-red-500">Remove</button>
                </div>
              ))}
              <button type="button" onClick={() => setG('socialLinks', [...general.socialLinks, { label: '', url: '' }])} className="btn-secondary text-xs">+ Add Social Link</button>
            </FormSection>

            <FormSection title="Localization">
              <FormField label="Default Public Language"><Select value={general.defaultLanguage} onChange={(v) => setG('defaultLanguage', v as Locale)} options={localeOptions} /></FormField>
              <FormField label="Enabled Public Languages">
                <div className="flex gap-2">{localeOptions.map((l) => <label key={l.value} className="flex items-center gap-1.5 text-sm text-navy-deep"><input type="checkbox" checked={general.enabledLanguages.includes(l.value as Locale)} onChange={() => toggleLanguage(l.value as Locale)} className="h-4 w-4 rounded border-border-blue text-navy-deep" />{l.label}</label>)}</div>
              </FormField>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Time Zone"><TextField value={general.timeZone} onChange={(e) => setG('timeZone', e.target.value)} /></FormField>
                <FormField label="Date Format"><TextField value={general.dateFormat} onChange={(e) => setG('dateFormat', e.target.value)} /></FormField>
              </div>
            </FormSection>

            <FormSection title="Default SEO Metadata">
              <FormField label="Default Meta Title"><TextField value={general.defaultMetaTitle} onChange={(e) => setG('defaultMetaTitle', e.target.value)} /></FormField>
              <FormField label="Default Meta Description"><TextArea value={general.defaultMetaDescription} onChange={(e) => setG('defaultMetaDescription', e.target.value)} /></FormField>
            </FormSection>
          </>
        ) : (
          <>
            <FormSection title="Session & Password Policy">
              <FormField label="Session Timeout (minutes)"><TextField type="number" value={String(security.sessionTimeoutMinutes)} onChange={(e) => setS('sessionTimeoutMinutes', Number(e.target.value))} /></FormField>
              <FormField label="Minimum Password Length"><TextField type="number" value={String(security.passwordMinLength)} onChange={(e) => setS('passwordMinLength', Number(e.target.value))} /></FormField>
              <Toggle checked={security.passwordRequireNumber} onChange={(v) => setS('passwordRequireNumber', v)} label="Require numbers in passwords" />
              <Toggle checked={security.passwordRequireSymbol} onChange={(v) => setS('passwordRequireSymbol', v)} label="Require symbols in passwords" />
              <div className="rounded-button border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-800">These settings are not enforced without backend support.</div>
            </FormSection>

            <FormSection title="Two-Factor Authentication">
              <Toggle checked={security.twoFactorEnabled} onChange={(v) => { setS('twoFactorEnabled', v); if (v) toast('2FA is a placeholder. Backend integration required.', 'info'); }} label="Two-factor authentication (placeholder)" description="Status only. Enforcement requires backend." />
            </FormSection>

            <FormSection title="Login Activity">
              <ul className="space-y-1">
                {loginActivity.map((a) => (
                  <li key={a.id} className="flex items-center justify-between rounded-button border border-border-blue px-3 py-1.5 text-xs">
                    <span className="text-navy-deep">{store.admins.find((x) => x.id === a.adminId)?.fullName ?? a.adminId}</span>
                    <span className="font-mono text-navy-sub">{a.ip}</span>
                    <span className="text-slate-gray">{formatDateTime(a.at)}</span>
                    <StatusBadge tone={a.result === 'success' ? 'success' : 'danger'}>{a.result}</StatusBadge>
                  </li>
                ))}
              </ul>
            </FormSection>

            <div className="flex justify-end">
              <button type="button" onClick={() => setConfirmReset(true)} className="text-sm font-semibold text-red-600 hover:underline">Reset demo data</button>
            </div>
          </>
        )}
      </fieldset>

      <ConfirmDialog open={confirmReset} title="Reset Demo Data" destructive confirmLabel="Reset" requireText="RESET" message="Reset all mock data to the original seed? Local changes will be lost." onConfirm={() => { store.resetDemo(); setGeneral(store.general); setSecurity(store.security); setDirty(false); setConfirmReset(false); toast('Demo data reset.', 'success'); }} onCancel={() => setConfirmReset(false)} />
    </div>
  );
}

function titleCaseTab(tab: string): string {
  return tab === 'security' ? 'Security' : 'General';
}