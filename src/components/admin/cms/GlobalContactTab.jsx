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

export default function GlobalContactTab({
  globalData,
  contactData,
  onChangeGlobal,
  onChangeContact,
  onSave,
  saving,
}) {
  const addressLines = Array.isArray(globalData.address)
    ? globalData.address
    : [globalData.address || '', ''];
  const socials = Array.isArray(globalData.socials) ? globalData.socials : [];
  const allocations = Array.isArray(globalData.donation?.allocations)
    ? globalData.donation.allocations
    : [];

  const updateGlobal = (patch) => onChangeGlobal({ ...globalData, ...patch });
  const updateDonation = (patch) =>
    updateGlobal({ donation: { ...(globalData.donation || {}), ...patch } });
  const updateBank = (patch) =>
    updateDonation({
      bank: { ...(globalData.donation?.bank || {}), ...patch },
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

  const updateAllocation = (idx, field, val) => {
    const next = allocations.map((item, i) =>
      i === idx ? { ...item, [field]: val } : item
    );
    updateDonation({ allocations: next });
  };

  const addAllocation = () => {
    updateDonation({
      allocations: [
        ...allocations,
        {
          id: `alloc-${Date.now()}`,
          icon: 'fa-solid fa-hand-holding-heart',
          label: 'New Focus Area',
          description: '',
        },
      ],
    });
  };

  const removeAllocation = (idx) => {
    updateDonation({ allocations: allocations.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-6">
      {/* Brand Identity & Logo */}
      <CmsSectionCard
        title="Brand Identity & Logo"
        description="Site name, motto tagline, and organization logo shown in the Header and Footer."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Organization Name</label>
            <input
              type="text"
              value={globalData.name || ''}
              onChange={(e) => updateGlobal({ name: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Founded Year</label>
            <input
              type="number"
              value={globalData.foundedYear || 2009}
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
              value={globalData.tagline || ''}
              onChange={(e) => updateGlobal({ tagline: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <CmsImageUploader
              label="Website Logo"
              value={globalData.logo || ''}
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
        title="Contact Details & Office Location"
        description="Shared automatically across the Header bar, Footer, Contact page, Donation modal, and Legal pages."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Phone Number</label>
            <input
              type="text"
              value={globalData.phone || ''}
              onChange={(e) => updateGlobal({ phone: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Email Address</label>
            <input
              type="email"
              value={globalData.email || ''}
              onChange={(e) => updateGlobal({ email: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>WhatsApp Number (10 digits)</label>
            <input
              type="text"
              value={globalData.whatsapp || ''}
              onChange={(e) => updateGlobal({ whatsapp: e.target.value })}
              placeholder="9944277721"
              className={`${cmsInputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>WhatsApp Display Format</label>
            <input
              type="text"
              value={globalData.whatsappDisplay || ''}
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
              value={globalData.officeHours || ''}
              onChange={(e) => updateGlobal({ officeHours: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Short Address (Header Strip)</label>
            <input
              type="text"
              value={globalData.shortAddress || ''}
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
              value={globalData.mapUrl || ''}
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
        title="UPI & Bank Transfer Donation Details"
        description="Updates the live generated UPI QR code and bank details inside the Donate modal immediately."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>UPI ID (VPA)</label>
            <input
              type="text"
              value={globalData.donation?.upiId || ''}
              onChange={(e) => updateDonation({ upiId: e.target.value })}
              placeholder="helpingheartsservices@icici"
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>UPI Payee Name</label>
            <input
              type="text"
              value={globalData.donation?.payeeName || ''}
              onChange={(e) => updateDonation({ payeeName: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Bank Account Name</label>
            <input
              type="text"
              value={globalData.donation?.bank?.accountName || ''}
              onChange={(e) => updateBank({ accountName: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Bank Account Number</label>
            <input
              type="text"
              value={globalData.donation?.bank?.accountNumber || ''}
              onChange={(e) => updateBank({ accountNumber: e.target.value })}
              className={`${cmsInputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>IFSC Code</label>
            <input
              type="text"
              value={globalData.donation?.bank?.ifsc || ''}
              onChange={(e) => updateBank({ ifsc: e.target.value })}
              className={`${cmsInputCls} uppercase`}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Bank Name</label>
            <input
              type="text"
              value={globalData.donation?.bank?.bankName || ''}
              onChange={(e) => updateBank({ bankName: e.target.value })}
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <CmsImageUploader
              label="Fallback Static QR Image (Optional)"
              value={globalData.donation?.qrImage || ''}
              onChange={(url) => updateDonation({ qrImage: url })}
              folder="HelpingHearts/CMS/Donation"
              aspectClass="h-28 w-28"
              helperText="Used only if UPI ID above is left empty."
            />
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-slate-800">
              Where Your Money Goes (Donate Page Cards)
            </h4>
            <button
              type="button"
              onClick={addAllocation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <i className="fa-solid fa-plus text-blue-600"></i>
              Add Card
            </button>
          </div>
          <div className="space-y-3">
            {allocations.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-5">
                    <input
                      type="text"
                      value={item.label || ''}
                      onChange={(e) =>
                        updateAllocation(idx, 'label', e.target.value)
                      }
                      placeholder="Card title"
                      className={cmsInputCls}
                    />
                  </div>
                  <div className="md:col-span-6">
                    <input
                      type="text"
                      value={item.icon || ''}
                      onChange={(e) =>
                        updateAllocation(idx, 'icon', e.target.value)
                      }
                      placeholder="FontAwesome icon class"
                      className={cmsInputCls}
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeAllocation(idx)}
                      className="w-8 h-8 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-red-600"
                    >
                      <i className="fa-solid fa-trash-can text-xs"></i>
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={item.description || ''}
                  onChange={(e) =>
                    updateAllocation(idx, 'description', e.target.value)
                  }
                  placeholder="Allocation description"
                  className={cmsInputCls}
                />
              </div>
            ))}
          </div>
        </div>
      </CmsSectionCard>

      {/* Header Navigation Menu Manager */}
      <MenuLinkEditor
        title="Header Navigation Menu"
        description="Edit labels, URLs, display order, or toggle individual top navigation links on and off."
        links={globalData.header?.links || []}
        onChange={(links) =>
          updateGlobal({ header: { ...(globalData.header || {}), links } })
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
              value={globalData.header?.ctaLabel || ''}
              onChange={(e) =>
                updateGlobal({
                  header: {
                    ...(globalData.header || {}),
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
              value={globalData.header?.ctaHref || ''}
              onChange={(e) =>
                updateGlobal({
                  header: {
                    ...(globalData.header || {}),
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
              value={globalData.footer?.description || ''}
              onChange={(e) =>
                updateGlobal({
                  footer: {
                    ...(globalData.footer || {}),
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
              value={globalData.footer?.copyrightText || ''}
              onChange={(e) =>
                updateGlobal({
                  footer: {
                    ...(globalData.footer || {}),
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
        links={globalData.footer?.links || []}
        onChange={(links) =>
          updateGlobal({ footer: { ...(globalData.footer || {}), links } })
        }
      />

      {/* Contact Page Copy */}
      <CmsSectionCard
        title="Contact Page Copy"
        description="Customize the header, form intro, and side callouts on /contact."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={cmsLabelCls}>Page Eyebrow</label>
            <input
              type="text"
              value={contactData.header?.eyebrow || ''}
              onChange={(e) =>
                onChangeContact({
                  ...contactData,
                  header: {
                    ...(contactData.header || {}),
                    eyebrow: e.target.value,
                  },
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Page Title</label>
            <input
              type="text"
              value={contactData.header?.title || ''}
              onChange={(e) =>
                onChangeContact({
                  ...contactData,
                  header: {
                    ...(contactData.header || {}),
                    title: e.target.value,
                  },
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={cmsLabelCls}>Page Subtitle</label>
            <textarea
              rows={2}
              value={contactData.header?.description || ''}
              onChange={(e) =>
                onChangeContact({
                  ...contactData,
                  header: {
                    ...(contactData.header || {}),
                    description: e.target.value,
                  },
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Form Heading</label>
            <input
              type="text"
              value={contactData.formHeading || ''}
              onChange={(e) =>
                onChangeContact({ ...contactData, formHeading: e.target.value })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Form Subheading</label>
            <input
              type="text"
              value={contactData.formSubheading || ''}
              onChange={(e) =>
                onChangeContact({
                  ...contactData,
                  formSubheading: e.target.value,
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Direct Call Box Heading</label>
            <input
              type="text"
              value={contactData.talkBox?.heading || ''}
              onChange={(e) =>
                onChangeContact({
                  ...contactData,
                  talkBox: {
                    ...(contactData.talkBox || {}),
                    heading: e.target.value,
                  },
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Social Box Heading</label>
            <input
              type="text"
              value={contactData.socialBox?.heading || ''}
              onChange={(e) =>
                onChangeContact({
                  ...contactData,
                  socialBox: {
                    ...(contactData.socialBox || {}),
                    heading: e.target.value,
                  },
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Direct Call Box Copy</label>
            <textarea
              rows={2}
              value={contactData.talkBox?.description || ''}
              onChange={(e) =>
                onChangeContact({
                  ...contactData,
                  talkBox: {
                    ...(contactData.talkBox || {}),
                    description: e.target.value,
                  },
                })
              }
              className={cmsInputCls}
            />
          </div>
          <div>
            <label className={cmsLabelCls}>Social Box Copy</label>
            <textarea
              rows={2}
              value={contactData.socialBox?.description || ''}
              onChange={(e) =>
                onChangeContact({
                  ...contactData,
                  socialBox: {
                    ...(contactData.socialBox || {}),
                    description: e.target.value,
                  },
                })
              }
              className={cmsInputCls}
            />
          </div>
        </div>
      </CmsSectionCard>

      {/* Sticky Save Bar */}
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
              Saving Global & Contact Settings…
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk"></i>
              Save Global & Contact Settings
            </>
          )}
        </button>
      </div>
    </div>
  );
}
