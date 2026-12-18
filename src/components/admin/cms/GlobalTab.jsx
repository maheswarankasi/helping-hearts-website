"use client";

import CmsSectionCard, { cmsInputCls, cmsLabelCls } from './CmsSectionCard';
import CmsImageUploader from './CmsImageUploader';

function MenuLinkEditor({ title, description, links = [], onChange }) {
  const updateLink = (index, field, val) => {
    const next = links.map((item, idx) =>
      idx === index ? { ...item, [field]: val } : item
    );
    onChange(next);
  };

  const moveLink = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= links.length) return;
    const next = [...links];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const addLink = () => {
    onChange([
      ...links,
      {
        id: `link-${Date.now()}`,
        name: 'New Link',
        href: '/',
        visible: true,
      },
    ]);
  };

  const removeLink = (index) => {
    onChange(links.filter((_, idx) => idx !== index));
  };

  return (
    <CmsSectionCard
      title={title}
      description={description}
      actions={
        <button
          type="button"
          onClick={addLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          <i className="fa-solid fa-plus text-blue-600"></i>
          Add Link
        </button>
      }
    >
      <div className="space-y-3">
        {links.length === 0 && (
          <p className="text-sm text-slate-500 text-center py-4">
            No navigation links configured yet.
          </p>
        )}
        {links.map((link, index) => (
          <div
            key={link.id || index}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 rounded-lg border border-slate-200 bg-slate-50/50"
          >
            <div className="md:col-span-4">
              <input
                type="text"
                value={link.name || ''}
                onChange={(e) => updateLink(index, 'name', e.target.value)}
                placeholder="Label (e.g. Our Story)"
                className={cmsInputCls}
              />
            </div>
            <div className="md:col-span-4">
              <input
                type="text"
                value={link.href || ''}
                onChange={(e) => updateLink(index, 'href', e.target.value)}
                placeholder="Path or URL (e.g. /our-story)"
                className={cmsInputCls}
              />
            </div>
            <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={link.visible !== false}
                  onChange={(e) => updateLink(index, 'visible', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Visible
              </label>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => moveLink(index, -1)}
                  title="Move up"
                  className="w-8 h-8 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-blue-600 disabled:opacity-40"
                >
                  <i className="fa-solid fa-arrow-up text-xs"></i>
                </button>
                <button
                  type="button"
                  disabled={index === links.length - 1}
                  onClick={() => moveLink(index, 1)}
                  title="Move down"
                  className="w-8 h-8 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-blue-600 disabled:opacity-40"
                >
                  <i className="fa-solid fa-arrow-down text-xs"></i>
                </button>
                <button
                  type="button"
                  onClick={() => removeLink(index)}
                  title="Remove link"
                  className="w-8 h-8 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-red-600 hover:border-red-200"
                >
                  <i className="fa-solid fa-trash-can text-xs"></i>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </CmsSectionCard>
  );
}

export default function GlobalTab({ data, onChange, onSave, saving }) {
  const addressLines = Array.isArray(data.address)
    ? data.address
    : [data.address || '', ''];
  const socials = Array.isArray(data.socials) ? data.socials : [];

  const updateGlobal = (patch) => onChange({ ...data, ...patch });
  const updateDonation = (patch) =>
    updateGlobal({ donation: { ...(data.donation || {}), ...patch } });
  const updateBank = (patch) =>
    updateDonation({
      bank: { ...(data.donation?.bank || {}), ...patch },
    });

  const updateSocial = (idx, field, val) => {
    const next = socials.map((item, i) =>
      i === idx ? { ...item, [field]: val } : item
    );
    updateGlobal({ socials: next });
  };

  const addSocial = () => {
    updateGlobal({
      socials: [
        ...socials,
        {
          id: `social-${Date.now()}`,
          name: 'LinkedIn',
          icon: 'fa-brands fa-linkedin-in',
          href: 'https://linkedin.com',
        },
      ],
    });
  };

  const removeSocial = (idx) => {
    updateGlobal({ socials: socials.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-6">
      {/* Brand Identity & Logo */}
      <CmsSectionCard
        title="Brand Identity & Logo"
        description="Site name, motto tagline, and organization logo shown across the Header and Footer."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Organization Name</label>
            <input
              type="text"
              value={data.name || ''}
              onChange={(e) => updateGlobal({ name: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Founded Year</label>
            <input
              type="number"
              value={data.foundedYear || 2009}
              onChange={(e) =>
                updateGlobal({ foundedYear: Number(e.target.value) || 2009 })
              }
              className={`${cmsInputCls} tabular-nums`}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Tagline</label>
            <input
              type="text"
              value={data.tagline || ''}
              onChange={(e) => updateGlobal({ tagline: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <CmsImageUploader
              label="Website Logo"
              value={data.logo || ''}
              onChange={(url) => updateGlobal({ logo: url })}
              folder="HelpingHearts/CMS/Branding"
              aspectClass="h-24 w-40"
              helperText="Recommended: horizontal transparent PNG or crisp JPEG logo."
            />
          </div>
        </div>
      </CmsSectionCard>

      {/* Contact Details & Office Location */}
      <CmsSectionCard
        title="Shared Contact & Office Location"
        description="Used across the Header strip, Footer, Contact page, Donate safety box, and Legal pages."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Phone Number</label>
            <input
              type="text"
              value={data.phone || ''}
              onChange={(e) => updateGlobal({ phone: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Email Address</label>
            <input
              type="email"
              value={data.email || ''}
              onChange={(e) => updateGlobal({ email: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>WhatsApp Number (10 digits)</label>
            <input
              type="text"
              value={data.whatsapp || ''}
              onChange={(e) => updateGlobal({ whatsapp: e.target.value })}
              placeholder="9944277721"
              className={`${cmsInputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>WhatsApp Display Format</label>
            <input
              type="text"
              value={data.whatsappDisplay || ''}
              onChange={(e) =>
                updateGlobal({ whatsappDisplay: e.target.value })
              }
              placeholder="+91 99442 77721"
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Office Hours</label>
            <input
              type="text"
              value={data.officeHours || ''}
              onChange={(e) => updateGlobal({ officeHours: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Short Address (Header Strip)</label>
            <input
              type="text"
              value={data.shortAddress || ''}
              onChange={(e) => updateGlobal({ shortAddress: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Address Line 1</label>
            <input
              type="text"
              value={addressLines[0] || ''}
              onChange={(e) =>
                updateGlobal({
                  address: [e.target.value, addressLines[1] || ''],
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Address Line 2</label>
            <input
              type="text"
              value={addressLines[1] || ''}
              onChange={(e) =>
                updateGlobal({
                  address: [addressLines[0] || '', e.target.value],
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Google Maps URL</label>
            <input
              type="url"
              value={data.mapUrl || ''}
              onChange={(e) => updateGlobal({ mapUrl: e.target.value })}
              placeholder="https://maps.app.goo.gl/..."
              className={cmsInputCls}
            />
          </div>
        </div>
      </CmsSectionCard>

      {/* Social Media Links */}
      <CmsSectionCard
        title="Social Media Links"
        description="Manage social icons shown in the Header, Footer, and Contact page."
        actions={
          <button
            type="button"
            onClick={addSocial}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <i className="fa-solid fa-plus text-blue-600"></i>
            Add Social
          </button>
        }
      >
        <div className="space-y-3">
          {socials.map((social, idx) => (
            <div
              key={social.id || idx}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 rounded-lg border border-slate-200 bg-slate-50/50"
            >
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={social.name || ''}
                  onChange={(e) => updateSocial(idx, 'name', e.target.value)}
                  placeholder="Platform name"
                  className={cmsInputCls}
                />
              </div>
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={social.icon || ''}
                  onChange={(e) => updateSocial(idx, 'icon', e.target.value)}
                  placeholder="fa-brands fa-instagram"
                  className={cmsInputCls}
                />
              </div>
              <div className="md:col-span-5">
                <input
                  type="url"
                  value={social.href || ''}
                  onChange={(e) => updateSocial(idx, 'href', e.target.value)}
                  placeholder="https://..."
                  className={cmsInputCls}
                />
              </div>
              <div className="md:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => removeSocial(idx)}
                  className="w-8 h-8 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                  title="Remove social link"
                >
                  <i className="fa-solid fa-trash-can text-xs"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </CmsSectionCard>

      {/* UPI & Bank Donation Settings */}
      <CmsSectionCard
        title="UPI & Bank Transfer Details (Donation Modal)"
        description="Updates the generated UPI QR code and bank details shown across every Donate modal."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>UPI ID (VPA)</label>
            <input
              type="text"
              value={data.donation?.upiId || ''}
              onChange={(e) => updateDonation({ upiId: e.target.value })}
              placeholder="helpingheartsservices@icici"
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>UPI Payee Name</label>
            <input
              type="text"
              value={data.donation?.payeeName || ''}
              onChange={(e) => updateDonation({ payeeName: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Bank Account Name</label>
            <input
              type="text"
              value={data.donation?.bank?.accountName || ''}
              onChange={(e) => updateBank({ accountName: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Bank Account Number</label>
            <input
              type="text"
              value={data.donation?.bank?.accountNumber || ''}
              onChange={(e) => updateBank({ accountNumber: e.target.value })}
              className={`${cmsInputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>IFSC Code</label>
            <input
              type="text"
              value={data.donation?.bank?.ifsc || ''}
              onChange={(e) => updateBank({ ifsc: e.target.value })}
              className={`${cmsInputCls} uppercase`}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Bank Name</label>
            <input
              type="text"
              value={data.donation?.bank?.bankName || ''}
              onChange={(e) => updateBank({ bankName: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <CmsImageUploader
              label="Fallback Static QR Image (Optional)"
              value={data.donation?.qrImage || ''}
              onChange={(url) => updateDonation({ qrImage: url })}
              folder="HelpingHearts/CMS/Donation"
              aspectClass="h-28 w-28"
              helperText="Used only if UPI ID above is left empty."
            />
          </div>
        </div>
      </CmsSectionCard>

      {/* Header Navigation Menu Manager */}
      <MenuLinkEditor
        title="Header Navigation Menu"
        description="Edit labels, URLs, display order, or toggle individual top navigation links on and off."
        links={data.header?.links || []}
        onChange={(links) =>
          updateGlobal({ header: { ...(data.header || {}), links } })
        }
      />

      {/* Header CTA & Footer Copy */}
      <CmsSectionCard
        title="Header Button & Footer Text"
        description="Customize the primary Header action button and Footer brand summary."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Header CTA Label</label>
            <input
              type="text"
              value={data.header?.ctaLabel || ''}
              onChange={(e) =>
                updateGlobal({
                  header: {
                    ...(data.header || {}),
                    ctaLabel: e.target.value,
                  },
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Header CTA Link</label>
            <input
              type="text"
              value={data.header?.ctaHref || ''}
              onChange={(e) =>
                updateGlobal({
                  header: {
                    ...(data.header || {}),
                    ctaHref: e.target.value,
                  },
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Footer Description</label>
            <textarea
              rows={3}
              value={data.footer?.description || ''}
              onChange={(e) =>
                updateGlobal({
                  footer: {
                    ...(data.footer || {}),
                    description: e.target.value,
                  },
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Copyright Notice (after year)</label>
            <input
              type="text"
              value={data.footer?.copyrightText || ''}
              onChange={(e) =>
                updateGlobal({
                  footer: {
                    ...(data.footer || {}),
                    copyrightText: e.target.value,
                  },
                })
              }
              className={cmsInputCls}
            />
          </div>
        </div>
      </CmsSectionCard>

      {/* Footer Quick Links Menu Manager */}
      <MenuLinkEditor
        title="Footer Quick Links Menu"
        description="Edit labels, URLs, order, and visibility of links under Quick Links in the Footer."
        links={data.footer?.links || []}
        onChange={(links) =>
          updateGlobal({ footer: { ...(data.footer || {}), links } })
        }
      />

      {/* Save Bar */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition shadow-sm disabled:opacity-60"
        >
          {saving ? (
            <>
              <i className="fa-solid fa-spinner fa-spin"></i>
              Saving Global Settings…
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk"></i>
              Save Global Settings
            </>
          )}
        </button>
      </div>
    </div>
  );
}
