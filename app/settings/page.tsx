"use client";

import { useState, useEffect } from "react";
import { Save, Eye, EyeOff, Plus, X } from "lucide-react";
import { useStore } from "@/lib/context";
import { getApiKey, setApiKey } from "@/lib/utils";
import type { UserProfile } from "@/lib/types";

export default function SettingsPage() {
  const { profile, saveProfile } = useStore();
  const [apiKey, setApiKeyLocal] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState<UserProfile>(profile);
  const [newRole, setNewRole] = useState("");
  const [newSkill, setNewSkill] = useState("");
  const [newExclude, setNewExclude] = useState("");

  useEffect(() => { setApiKeyLocal(getApiKey()); setForm(profile); }, [profile]);

  const handleSave = () => { setApiKey(apiKey); saveProfile(form); setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const addToArray = (field: keyof typeof form.criteria, value: string, clear: () => void) => {
    if (!value.trim()) return;
    setForm((prev) => ({ ...prev, criteria: { ...prev.criteria, [field]: [...(prev.criteria[field] as string[]), value.trim()] } }));
    clear();
  };

  const removeFromArray = (field: keyof typeof form.criteria, index: number) => {
    setForm((prev) => ({ ...prev, criteria: { ...prev.criteria, [field]: (prev.criteria[field] as string[]).filter((_, i) => i !== index) } }));
  };

  const TagInput = ({ field, value, setValue, placeholder, color }: {
    field: keyof typeof form.criteria; value: string; setValue: (v: string) => void; placeholder: string; color: string;
  }) => (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {(form.criteria[field] as string[]).map((item, i) => (
          <span key={i} className={`flex items-center gap-1 px-2.5 py-1 ${color} rounded-full text-xs`}>
            {item}
            <button onClick={() => removeFromArray(field, i)} className="hover:opacity-70"><X className="w-3 h-3" /></button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input type="text" value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder}
          onKeyDown={(e) => e.key === "Enter" && addToArray(field, value, () => setValue(""))}
          className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <button onClick={() => addToArray(field, value, () => setValue(""))}
          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 text-sm"><Plus className="w-4 h-4" /></button>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500 mt-1">Configure your profile and search criteria for the AI agents</p>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="font-semibold text-slate-900">Anthropic API Key</h2>
          <p className="text-sm text-slate-500 mt-1">Required to run agents. Stored only in your browser.</p>
        </div>
        <div className="relative">
          <input type={showKey ? "text" : "password"} value={apiKey} onChange={(e) => setApiKeyLocal(e.target.value)}
            placeholder="sk-ant-..." className="w-full pr-10 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono" />
          <button onClick={() => setShowKey(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
            {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-slate-900">Your Profile</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Current Role</label>
            <input type="text" value={form.current_role ?? ""} onChange={(e) => setForm(p => ({ ...p, current_role: e.target.value }))}
              placeholder="e.g. Senior Software Engineer"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">LinkedIn URL</label>
            <input type="url" value={form.linkedin ?? ""} onChange={(e) => setForm(p => ({ ...p, linkedin: e.target.value }))}
              placeholder="https://linkedin.com/in/..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Resume Summary
            <span className="text-slate-400 font-normal ml-1">(used to personalize emails and prep docs)</span>
          </label>
          <textarea value={form.resume_summary} onChange={(e) => setForm(p => ({ ...p, resume_summary: e.target.value }))} rows={5}
            placeholder="Paste a brief summary of your background, key skills, and achievements..."
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <h2 className="font-semibold text-slate-900">Search Criteria</h2>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Target Roles</label>
          <TagInput field="target_roles" value={newRole} setValue={setNewRole}
            placeholder="e.g. Staff Engineer, Head of Product..." color="bg-blue-50 text-blue-700" />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Key Skills</label>
          <TagInput field="skills" value={newSkill} setValue={setNewSkill}
            placeholder="e.g. TypeScript, distributed systems, ML..." color="bg-purple-50 text-purple-700" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
            <input type="text" value={form.criteria.location}
              onChange={(e) => setForm(p => ({ ...p, criteria: { ...p.criteria, location: e.target.value } }))}
              placeholder="e.g. San Francisco, NYC..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Min Salary (USD)</label>
            <input type="number" value={form.criteria.salary_min ?? ""}
              onChange={(e) => setForm(p => ({ ...p, criteria: { ...p.criteria, salary_min: e.target.value ? parseInt(e.target.value) : undefined } }))}
              placeholder="e.g. 150000"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input type="checkbox" id="remote" checked={form.criteria.remote_ok}
            onChange={(e) => setForm(p => ({ ...p, criteria: { ...p.criteria, remote_ok: e.target.checked } }))}
            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
          <label htmlFor="remote" className="text-sm text-slate-700 cursor-pointer">Include remote roles</label>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Exclude Companies</label>
          <TagInput field="exclude_companies" value={newExclude} setValue={setNewExclude}
            placeholder="Companies to skip..." color="bg-red-50 text-red-600" />
        </div>
      </section>

      <button onClick={handleSave}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors">
        <Save className="w-4 h-4" />
        {saved ? "Saved!" : "Save Settings"}
      </button>
    </div>
  );
}
