"use client";

import type { CmsSectionKey, SiteContent } from "@/types/cms";
import AboutSectionEditor from "./AboutSectionEditor";
import AfterMoviesSectionEditor from "./AfterMoviesSectionEditor";
import GradeSectionEditor from "./GradeSectionEditor";
import PromotionSectionEditor from "./PromotionSectionEditor";

interface SectionEditorProps {
  section: CmsSectionKey;
  content: SiteContent;
  adminPassword?: string;
  onChange: <K extends CmsSectionKey>(key: K, value: SiteContent[K]) => void;
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="cms-field">
      <label>{label}</label>
      <input
        className="cms-input"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="cms-field">
      <label>{label}</label>
      <textarea
        className="cms-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default function SectionEditor({
  section,
  content,
  adminPassword,
  onChange,
}: SectionEditorProps) {
  switch (section) {
    case "hero": {
      const h = content.hero;
      const update = (patch: Partial<typeof h>) =>
        onChange("hero", { ...h, ...patch });
      return (
        <div className="cms-editor-card">
          <TextField
            label="Role / Credit Tagline"
            value={h.credit}
            onChange={(credit) => update({ credit })}
          />
          <TextField
            label="Heading Line 1"
            value={h.titlePrefix}
            onChange={(titlePrefix) => update({ titlePrefix })}
          />
          <div className="cms-row-2">
            <TextField
              label="Heading Line 2 Prefix"
              value={h.titleLine2}
              onChange={(titleLine2) => update({ titleLine2 })}
            />
            <TextField
              label="Heading Highlight (Italic)"
              value={h.titleHighlight}
              onChange={(titleHighlight) => update({ titleHighlight })}
            />
          </div>
          <TextAreaField
            label="Hero Description"
            value={h.description}
            onChange={(description) => update({ description })}
          />
          <div className="cms-row-2">
            <TextField
              label="Primary CTA Button"
              value={h.primaryCtaLabel}
              onChange={(primaryCtaLabel) => update({ primaryCtaLabel })}
            />
            <TextField
              label="Secondary CTA Link"
              value={h.secondaryCtaLabel}
              onChange={(secondaryCtaLabel) => update({ secondaryCtaLabel })}
            />
          </div>
          <div className="cms-row-2">
            <TextField
              label="Viewfinder REC Label"
              value={h.recLabel}
              onChange={(recLabel) => update({ recLabel })}
            />
            <TextField
              label="Camera Metadata"
              value={h.cameraInfo}
              onChange={(cameraInfo) => update({ cameraInfo })}
            />
          </div>
        </div>
      );
    }

    case "navbar": {
      const n = content.navbar;
      const update = (patch: Partial<typeof n>) =>
        onChange("navbar", { ...n, ...patch });
      return (
        <div className="cms-editor-card">
          <div className="cms-row-2">
            <TextField
              label="Brand Prefix"
              value={n.brandPrefix}
              onChange={(brandPrefix) => update({ brandPrefix })}
            />
            <TextField
              label="Brand Suffix"
              value={n.brandSuffix}
              onChange={(brandSuffix) => update({ brandSuffix })}
            />
          </div>
          <TextField
            label="Hire Button Label"
            value={n.hireLabel}
            onChange={(hireLabel) => update({ hireLabel })}
          />
          <TextField
            label="WhatsApp URL"
            value={n.whatsappUrl}
            onChange={(whatsappUrl) => update({ whatsappUrl })}
          />
          {n.links.map((link, idx) => (
            <div key={idx} className="cms-subcard">
              <div className="cms-subcard-head">
                <span>NAV LINK #{idx + 1}</span>
              </div>
              <div className="cms-row-2">
                <TextField
                  label="Label"
                  value={link.label}
                  onChange={(label) => {
                    const links = [...n.links];
                    links[idx] = { ...link, label };
                    update({ links });
                  }}
                />
                <TextField
                  label="Href"
                  value={link.href}
                  onChange={(href) => {
                    const links = [...n.links];
                    links[idx] = { ...link, href };
                    update({ links });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      );
    }

    case "marquee": {
      const services = content.marquee.services;
      return (
        <div className="cms-editor-card">
          <TextAreaField
            label="Services (one per line)"
            value={services.join("\n")}
            onChange={(val) =>
              onChange("marquee", {
                services: val
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
      );
    }

    case "stats": {
      const items = content.stats.items;
      return (
        <div className="cms-editor-card">
          {items.map((item, idx) => (
            <div key={idx} className="cms-subcard">
              <div className="cms-subcard-head">
                <span>STAT #{idx + 1}</span>
              </div>
              <div className="cms-row-2">
                <div className="cms-field">
                  <label>Count</label>
                  <input
                    className="cms-input"
                    type="number"
                    value={item.count}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = {
                        ...item,
                        count: Number(e.target.value) || 0,
                      };
                      onChange("stats", { items: next });
                    }}
                  />
                </div>
                <TextField
                  label="Suffix"
                  value={item.suffix}
                  onChange={(suffix) => {
                    const next = [...items];
                    next[idx] = { ...item, suffix };
                    onChange("stats", { items: next });
                  }}
                />
              </div>
              <TextField
                label="Label"
                value={item.label}
                onChange={(label) => {
                  const next = [...items];
                  next[idx] = { ...item, label };
                  onChange("stats", { items: next });
                }}
              />
            </div>
          ))}
        </div>
      );
    }

    case "promotion": {
      const sec = content.promotion;
      return (
        <PromotionSectionEditor
          section={sec}
          adminPassword={adminPassword}
          onUpdate={(patch) => onChange("promotion", { ...sec, ...patch })}
        />
      );
    }

    case "aftermovies": {
      const sec = content.aftermovies;
      return (
        <AfterMoviesSectionEditor
          section={sec}
          adminPassword={adminPassword}
          onUpdate={(patch) => onChange("aftermovies", { ...sec, ...patch })}
        />
      );
    }

    case "grade": {
      const g = content.grade;
      return (
        <GradeSectionEditor
          section={g}
          adminPassword={adminPassword}
          onUpdate={(patch) => onChange("grade", { ...g, ...patch })}
        />
      );
    }

    case "about": {
      const a = content.about;
      return (
        <AboutSectionEditor
          section={a}
          adminPassword={adminPassword}
          onUpdate={(patch) => onChange("about", { ...a, ...patch })}
        />
      );
    }

    case "process": {
      const p = content.process;
      const update = (patch: Partial<typeof p>) =>
        onChange("process", { ...p, ...patch });

      const addStep = () => {
        const nextNum = String(p.steps.length + 1).padStart(2, "0");
        update({
          steps: [
            ...p.steps,
            {
              num: nextNum,
              title: "New Step",
              description: "Describe what happens in this stage.",
            },
          ],
        });
      };

      const removeStep = (idx: number) => {
        if (p.steps.length <= 1) return;
        update({ steps: p.steps.filter((_, i) => i !== idx) });
      };

      return (
        <div className="cms-editor-card">
          <div className="cms-row-2">
            <TextField
              label="Eyebrow"
              value={p.eyebrow}
              onChange={(eyebrow) => update({ eyebrow })}
            />
            <TextField
              label="Heading"
              value={p.heading}
              onChange={(heading) => update({ heading })}
            />
          </div>
          <div className="cms-promo-bar">
            <span className="cms-promo-count">
              Workflow Steps ({p.steps.length})
            </span>
            <button
              type="button"
              className="cms-btn primary"
              onClick={addStep}
            >
              + Add Step
            </button>
          </div>
          {p.steps.map((step, idx) => (
            <div key={idx} className="cms-subcard">
              <div className="cms-subcard-head">
                <span>STEP #{idx + 1}</span>
                {p.steps.length > 1 ? (
                  <button
                    type="button"
                    className="cms-btn danger"
                    style={{ padding: "3px 8px", fontSize: "11px" }}
                    onClick={() => removeStep(idx)}
                  >
                    Remove
                  </button>
                ) : null}
              </div>
              <div className="cms-row-2">
                <TextField
                  label="Number"
                  value={step.num}
                  onChange={(num) => {
                    const steps = [...p.steps];
                    steps[idx] = { ...step, num };
                    update({ steps });
                  }}
                />
                <TextField
                  label="Title"
                  value={step.title}
                  onChange={(title) => {
                    const steps = [...p.steps];
                    steps[idx] = { ...step, title };
                    update({ steps });
                  }}
                />
              </div>
              <TextAreaField
                label="Description"
                value={step.description}
                onChange={(description) => {
                  const steps = [...p.steps];
                  steps[idx] = { ...step, description };
                  update({ steps });
                }}
              />
            </div>
          ))}
        </div>
      );
    }

    case "contact": {
      const c = content.contact;
      const update = (patch: Partial<typeof c>) =>
        onChange("contact", { ...c, ...patch });
      return (
        <div className="cms-editor-card">
          <TextField
            label="Eyebrow"
            value={c.eyebrow}
            onChange={(eyebrow) => update({ eyebrow })}
          />
          <TextField
            label="Heading Line 1"
            value={c.headingLine1}
            onChange={(headingLine1) => update({ headingLine1 })}
          />
          <div className="cms-row-2">
            <TextField
              label="Heading Line 2 Prefix"
              value={c.headingLine2Prefix}
              onChange={(headingLine2Prefix) => update({ headingLine2Prefix })}
            />
            <TextField
              label="Heading Highlight (Italic)"
              value={c.headingHighlight}
              onChange={(headingHighlight) => update({ headingHighlight })}
            />
          </div>
          <TextField
            label="Email Address"
            value={c.email}
            onChange={(email) => update({ email })}
          />
          <div className="cms-row-2">
            <TextField
              label="Instagram Label"
              value={c.instagramLabel}
              onChange={(instagramLabel) => update({ instagramLabel })}
            />
            <TextField
              label="Instagram URL"
              value={c.instagramUrl}
              onChange={(instagramUrl) => update({ instagramUrl })}
            />
          </div>
          <div className="cms-row-2">
            <TextField
              label="WhatsApp Label"
              value={c.whatsappLabel}
              onChange={(whatsappLabel) => update({ whatsappLabel })}
            />
            <TextField
              label="WhatsApp URL"
              value={c.whatsappUrl}
              onChange={(whatsappUrl) => update({ whatsappUrl })}
            />
          </div>
        </div>
      );
    }

    case "footer": {
      const f = content.footer;
      const update = (patch: Partial<typeof f>) =>
        onChange("footer", { ...f, ...patch });
      return (
        <div className="cms-editor-card">
          <TextField
            label="Copyright Name"
            value={f.copyrightName}
            onChange={(copyrightName) => update({ copyrightName })}
          />
          <TextField
            label="Rights Text"
            value={f.rightsText}
            onChange={(rightsText) => update({ rightsText })}
          />
        </div>
      );
    }
  }
}

