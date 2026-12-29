import React, { useEffect, useState } from 'react';
import { Check, Save, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

const CONTENT_FIELDS = {
  homepage: [
    ['hero_eyebrow', 'Hero eyebrow'], ['heading', 'Main heading'], ['heading_accent', 'Heading accent'],
    ['subheading', 'Subheading'], ['description', 'Hero description'], ['keyword_line_one', 'Keywords line one'],
    ['keyword_line_two', 'Keywords line two'], ['primary_label', 'Primary button label'], ['primary_link', 'Primary button link'],
    ['secondary_label', 'Secondary button label'], ['secondary_link', 'Secondary button link'],
    ['services_heading', 'Services section heading'], ['hero_visible', 'Show hero section', 'checkbox'],
    ['services_visible', 'Show services section', 'checkbox'], ['featured_service_slugs', 'Featured service slugs (comma separated)', 'csv'],
    ['custom_sections', 'Additional homepage sections (JSON array)', 'json'],
  ],
  about: [
    ['eyebrow', 'Page eyebrow'], ['heading', 'Main heading'], ['introduction', 'Business introduction'],
    ['story_heading', 'Business story heading'], ['story', 'Business story'], ['owner_name', 'Owner name'],
    ['owner_details', 'Owner details'], ['image_url', 'About image URL'], ['address', 'Studio address'],
    ['phone', 'Contact phone'], ['email', 'Contact email'], ['instagram_url', 'Instagram URL'],
    ['facebook_url', 'Facebook URL'], ['whatsapp_number', 'WhatsApp number'],
  ],
  branding: [
    ['brand_name', 'Navbar brand name'], ['tagline', 'Navbar tagline'], ['logo_url', 'Logo image URL'],
    ['footer_description', 'Footer description'], ['copyright_text', 'Copyright text'], ['address', 'Studio address'],
    ['phone', 'Contact phone'], ['email', 'Contact email'], ['instagram_url', 'Instagram URL'],
    ['facebook_url', 'Facebook URL'], ['whatsapp_number', 'WhatsApp number'],
  ],
};

const TITLES = { homepage: 'Homepage Management', about: 'About Page Management', branding: 'Navigation & Branding' };

export default function AdminContentEditor({ section }) {
  const [content, setContent] = useState({});
  const [rawJson, setRawJson] = useState('[]');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.getSiteContent(section)
      .then((result) => {
        if (!active) return;
        const values = result.content || {};
        setContent(values);
        setRawJson(JSON.stringify(values.custom_sections || [], null, 2));
      })
      .catch((err) => { if (active) setError(err.message || 'Could not load website content'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [section]);

  async function save(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    let nextContent = content;
    if (section === 'homepage') {
      try {
        const sections = JSON.parse(rawJson || '[]');
        if (!Array.isArray(sections)) throw new Error('Additional sections must be a JSON array.');
        nextContent = { ...content, custom_sections: sections };
      } catch (err) {
        setError(err.message || 'Additional sections contain invalid JSON.');
        return;
      }
    }
    setSaving(true);
    try {
      const result = await api.updateSiteContent(section, nextContent);
      setContent(result.content || nextContent);
      setNotice('Changes saved and are now available on the public website.');
    } catch (err) {
      setError(err.message || 'Could not save website content');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="riso-card rounded-2xl border border-gold/30 p-6 text-sm text-wine/65">Loading content…</div>;

  return (
    <form onSubmit={save} className="riso-card rounded-2xl border border-gold/30 p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-[10px] uppercase tracking-[0.2em] text-magenta">Website content</p><h2 className="mt-1 font-serif text-2xl font-semibold text-wine">{TITLES[section]}</h2><p className="mt-1 text-sm text-wine/65">Empty fields continue using the current website copy.</p></div>
        <button disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-burgundy px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory disabled:opacity-60"><Save className="h-4 w-4" />{saving ? 'Saving…' : 'Save changes'}</button>
      </div>
      {error && <p role="alert" className="flex gap-2 rounded-xl bg-burgundy/10 p-3 text-sm text-burgundy"><AlertCircle className="h-4 w-4 shrink-0" />{error}</p>}
      {notice && <p role="status" className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"><Check className="h-4 w-4 shrink-0" />{notice}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {CONTENT_FIELDS[section].map(([key, label, kind]) => (
          <label key={key} className={`text-xs font-medium uppercase tracking-wider text-wine/75 ${kind === 'json' ? 'md:col-span-2' : ''}`}>
            <span className="mb-1.5 block">{label}</span>
            {kind === 'checkbox' ? (
              <input type="checkbox" checked={content[key] !== false} onChange={(event) => setContent({ ...content, [key]: event.target.checked })} className="h-5 w-5 accent-[#5C1628]" />
            ) : kind === 'csv' ? (
              <input type="text" value={Array.isArray(content[key]) ? content[key].join(', ') : ''} onChange={(event) => setContent({ ...content, [key]: event.target.value.split(',').map((value) => value.trim()).filter(Boolean) })} className="w-full rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm normal-case tracking-normal" placeholder="aari-embroidery, bridal-blouse" />
            ) : kind === 'json' ? (
              <textarea rows={8} spellCheck="false" value={rawJson} onChange={(event) => setRawJson(event.target.value)} className="w-full rounded-xl border border-gold/35 bg-ivory px-3 py-2 font-mono text-xs normal-case tracking-normal" placeholder={'[{"title":"New section","description":"Section copy","visible":true} ]'} />
            ) : key.includes('description') || key.includes('introduction') || key === 'story' || key.includes('keyword') || key.includes('details') ? (
              <textarea rows={3} value={content[key] || ''} onChange={(event) => setContent({ ...content, [key]: event.target.value })} className="w-full rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm normal-case tracking-normal" />
            ) : (
              <input type="text" value={content[key] || ''} onChange={(event) => setContent({ ...content, [key]: event.target.value })} className="w-full rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm normal-case tracking-normal" />
            )}
          </label>
        ))}
      </div>
    </form>
  );
}
