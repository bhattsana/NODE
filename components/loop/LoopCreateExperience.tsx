"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import type {
  AccountabilityPreference,
  CommitmentFrequency,
  CreatedLoop,
  LoopCategory,
  LoopMetric,
  LoopPlanMilestone,
  LoopVisibility,
} from "./loopData";
import {
  clearDraft,
  getDraftSnapshot,
  saveCreatedLoop,
  saveDraft,
  subscribeToDraft,
} from "./loopStore";

interface FormDraft {
  title: string;
  description: string;
  category: LoopCategory;
  motivation: string;
  expectedOutcome: string;
  successDefinition: string;
  startDate: string;
  targetDate: string;
  frequency: CommitmentFrequency;
  metrics: LoopMetric[];
  milestones: LoopPlanMilestone[];
  visibility: LoopVisibility;
  accountabilityPreference: AccountabilityPreference;
}

const categories: LoopCategory[] = [
  "Technology",
  "Learning",
  "Career",
  "Startup",
  "Fitness",
  "Creativity",
  "Personal Growth",
  "Community",
  "Other",
];

const defaultDraft: FormDraft = {
  title: "",
  description: "",
  category: "Technology",
  motivation: "",
  expectedOutcome: "",
  successDefinition: "",
  startDate: "2026-12-04",
  targetDate: "2027-03-04",
  frequency: "Weekly",
  metrics: [],
  milestones: [],
  visibility: "Private",
  accountabilityPreference: "Find an accountability partner later",
};

function createId(prefix: string): string {
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${random}`;
}

function parseDraft(raw: string): FormDraft {
  if (!raw) return defaultDraft;
  try {
    const parsed = JSON.parse(raw) as Partial<FormDraft>;
    return {
      ...defaultDraft,
      ...parsed,
      metrics: Array.isArray(parsed.metrics) ? parsed.metrics : [],
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : [],
    };
  } catch {
    return defaultDraft;
  }
}

function calculateDuration(startDate: string, targetDate: string): number {
  const start = new Date(`${startDate}T12:00:00`);
  const target = new Date(`${targetDate}T12:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(target.getTime()) || target < start) return 0;
  return Math.max(1, Math.ceil((target.getTime() - start.getTime()) / 86400000));
}

function formatDate(value: string): string {
  if (!value) return "Not set";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Not set";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric" }).format(date);
}

export default function LoopCreateExperience() {
  const router = useRouter();
  const draftSnapshot = useSyncExternalStore(subscribeToDraft, getDraftSnapshot, () => "");
  const draft = parseDraft(draftSnapshot);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saveLabel, setSaveLabel] = useState("SAVE DRAFT");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successTitle, setSuccessTitle] = useState("Your new commitment");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const duration = calculateDuration(draft.startDate, draft.targetDate);

  const updateDraft = (patch: Partial<FormDraft>) => {
    saveDraft({ ...draft, ...patch });
  };

  const validate = (): Record<string, string> => {
    const nextErrors: Record<string, string> = {};
    if (!draft.title.trim()) nextErrors.title = "Give this LOOP a clear title.";
    else if (draft.title.trim().length < 3) nextErrors.title = "Use at least 3 characters.";
    if (!draft.description.trim()) nextErrors.description = "Describe what you intend to accomplish.";
    if (!draft.startDate) nextErrors.startDate = "Choose a start date.";
    if (!draft.targetDate) nextErrors.targetDate = "Choose a target completion date.";
    if (draft.startDate && draft.targetDate) {
      const start = new Date(`${draft.startDate}T12:00:00`);
      const target = new Date(`${draft.targetDate}T12:00:00`);
      if (target < start) nextErrors.targetDate = "Target date must be on or after the start date.";
    }

    draft.metrics.forEach((metric) => {
      if (!metric.name.trim() || !metric.targetValue.trim()) {
        nextErrors[`metric-${metric.id}`] = "Metric name and target value are required.";
      }
    });

    draft.milestones.forEach((milestone) => {
      if (!milestone.title.trim()) nextErrors[`milestone-${milestone.id}`] = "Every milestone needs a title.";
      if (draft.startDate && milestone.dueDate) {
        const due = new Date(`${milestone.dueDate}T12:00:00`);
        const start = new Date(`${draft.startDate}T12:00:00`);
        const target = new Date(`${draft.targetDate}T12:00:00`);
        if (due < start || (draft.targetDate && due > target)) {
          nextErrors[`milestone-date-${milestone.id}`] = "Milestone date must stay within the LOOP period.";
        }
      }
    });

    return nextErrors;
  };

  const handleReview = () => {
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setReviewOpen(true);
  };

  const handleSaveDraft = () => {
    saveDraft(draft);
    setSaveLabel("DRAFT SAVED");
    window.setTimeout(() => setSaveLabel("SAVE DRAFT"), 1800);
  };

  const addMetric = () => {
    updateDraft({
      metrics: [
        ...draft.metrics,
        { id: createId("metric"), name: "", targetValue: "", unit: "", description: "" },
      ],
    });
  };

  const updateMetric = (id: string, patch: Partial<LoopMetric>) => {
    updateDraft({ metrics: draft.metrics.map((metric) => metric.id === id ? { ...metric, ...patch } : metric) });
  };

  const removeMetric = (id: string) => {
    updateDraft({ metrics: draft.metrics.filter((metric) => metric.id !== id) });
  };

  const addMilestone = () => {
    updateDraft({
      milestones: [
        ...draft.milestones,
        {
          id: createId("milestone"),
          title: "",
          description: "",
          dueDate: draft.targetDate,
          completed: false,
          order: draft.milestones.length,
        },
      ],
    });
  };

  const updateMilestone = (id: string, patch: Partial<LoopPlanMilestone>) => {
    updateDraft({ milestones: draft.milestones.map((milestone) => milestone.id === id ? { ...milestone, ...patch } : milestone) });
  };

  const removeMilestone = (id: string) => {
    updateDraft({
      milestones: draft.milestones
        .filter((milestone) => milestone.id !== id)
        .map((milestone, index) => ({ ...milestone, order: index })),
    });
  };

  const reorderMilestone = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= draft.milestones.length) return;
    const reordered = [...draft.milestones];
    [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
    updateDraft({ milestones: reordered.map((milestone, order) => ({ ...milestone, order })) });
  };

  const handleCreate = () => {
    if (submitting) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setReviewOpen(false);
      return;
    }

    setSubmitting(true);
    const timestamp = new Date().toISOString();
    const createdId = createId("loop");
    const loop: CreatedLoop = {
      id: createdId,
      title: draft.title.trim(),
      description: draft.description.trim(),
      category: draft.category,
      motivation: draft.motivation.trim(),
      expectedOutcome: draft.expectedOutcome.trim(),
      successDefinition: draft.successDefinition.trim(),
      startDate: draft.startDate,
      targetDate: draft.targetDate,
      duration,
      frequency: draft.frequency,
      metrics: draft.metrics.map((metric) => ({
        ...metric,
        name: metric.name.trim(),
        targetValue: metric.targetValue.trim(),
        unit: metric.unit.trim(),
        description: metric.description.trim(),
      })),
      milestones: draft.milestones.map((milestone, order) => ({
        ...milestone,
        title: milestone.title.trim(),
        description: milestone.description.trim(),
        completed: false,
        order,
      })),
      visibility: draft.visibility,
      accountabilityPreference: draft.accountabilityPreference,
      progress: 0,
      status: "Active",
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    saveCreatedLoop(loop);
    setSuccessTitle(loop.title);
    clearDraft();
    setSubmitting(false);
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="loop-create-app">
        <header className="loop-create-topbar">
          <Link href="/" className="loop-create-brand" aria-label="NODE home">
            <Image src="/node-logo-v2.png" alt="NODE" width={84} height={35} priority />
          </Link>
          <Link href="/loop" className="loop-create-back"><ArrowLeft size={16} /> BACK TO LOOP</Link>
        </header>
        <main className="loop-create-success">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
            <span className="loop-create-success-mark"><Check size={28} /></span>
            <p className="loop-eyebrow">COMMITMENT CREATED / 01</p>
            <h1>Your LOOP is<br /><span>in motion.</span></h1>
            <p>{successTitle} is now active and ready for your first move.</p>
            <div>
              <button type="button" className="loop-create-primary" onClick={() => router.push("/loop")}>
                VIEW IN YOUR DASHBOARD <ArrowUpRight size={16} />
              </button>
              <button type="button" className="loop-create-secondary" onClick={() => {
                setSuccess(false);
                setSuccessTitle("Your new commitment");
                saveDraft(defaultDraft);
              }}>CREATE ANOTHER LOOP</button>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  if (reviewOpen) {
    return (
      <div className="loop-create-app">
        <header className="loop-create-topbar">
          <Link href="/" className="loop-create-brand" aria-label="NODE home"><Image src="/node-logo-v2.png" alt="NODE" width={84} height={35} priority /></Link>
          <Link href="/loop" className="loop-create-back"><ArrowLeft size={16} /> BACK TO LOOP</Link>
        </header>
        <main className="loop-create-review">
          <div className="loop-create-review-head">
            <p className="loop-eyebrow">FINAL CHECK / REVIEW</p>
            <h1>Make it real.</h1>
            <p>Confirm the commitment you are putting into motion.</p>
          </div>
          <div className="loop-create-review-grid">
            <section>
              <p className="loop-create-review-label">LOOP IDENTITY</p>
              <h2>{draft.title || "Untitled LOOP"}</h2>
              <p className="loop-create-review-description">{draft.description || "No description provided."}</p>
              <span className="loop-create-category">{draft.category}</span>
              <dl>
                <div><dt>MOTIVATION</dt><dd>{draft.motivation || "Not provided"}</dd></div>
                <div><dt>EXPECTED OUTCOME</dt><dd>{draft.expectedOutcome || "Not provided"}</dd></div>
                <div><dt>DEFINITION OF SUCCESS</dt><dd>{draft.successDefinition || "Not provided"}</dd></div>
              </dl>
            </section>
            <section>
              <p className="loop-create-review-label">COMMITMENT</p>
              <dl className="loop-create-review-dates">
                <div><dt>START</dt><dd>{formatDate(draft.startDate)}</dd></div>
                <div><dt>TARGET</dt><dd>{formatDate(draft.targetDate)}</dd></div>
                <div><dt>DURATION</dt><dd>{duration} DAYS</dd></div>
                <div><dt>FREQUENCY</dt><dd>{draft.frequency}</dd></div>
                <div><dt>VISIBILITY</dt><dd>{draft.visibility}</dd></div>
                <div><dt>ACCOUNTABILITY</dt><dd>{draft.accountabilityPreference}</dd></div>
              </dl>
              <div className="loop-create-review-list">
                <p>METRICS ({draft.metrics.length})</p>
                {draft.metrics.length ? draft.metrics.map((metric) => <div key={metric.id}><strong>{metric.name}</strong><span>{metric.targetValue} {metric.unit}</span></div>) : <small>No metrics added</small>}
              </div>
              <div className="loop-create-review-list">
                <p>MILESTONES ({draft.milestones.length})</p>
                {draft.milestones.length ? draft.milestones.map((milestone) => <div key={milestone.id}><strong>{milestone.title}</strong><span>{formatDate(milestone.dueDate)}</span></div>) : <small>No milestones added</small>}
              </div>
            </section>
          </div>
          <div className="loop-create-review-actions">
            <button type="button" className="loop-create-secondary" onClick={() => setReviewOpen(false)}>EDIT LOOP</button>
            <button type="button" className="loop-create-primary" onClick={handleCreate} disabled={submitting}>
              {submitting ? "CREATING LOOP..." : "CONFIRM & CREATE LOOP"} <ArrowUpRight size={16} />
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="loop-create-app">
      <header className="loop-create-topbar">
        <Link href="/" className="loop-create-brand" aria-label="NODE home"><Image src="/node-logo-v2.png" alt="NODE" width={84} height={35} priority /></Link>
        <div className="loop-create-top-actions">
          <Link href="/loop" className="loop-create-back"><ArrowLeft size={16} /> DASHBOARD</Link>
          <button type="button" className="loop-create-draft" onClick={handleSaveDraft}>{saveLabel}</button>
        </div>
      </header>

      <main className="loop-create-layout">
        <form className="loop-create-form" onSubmit={(event) => { event.preventDefault(); handleReview(); }} noValidate>
          <div className="loop-create-heading">
            <p className="loop-eyebrow">NEW COMMITMENT / 01</p>
            <h1>Create a<br /><span>LOOP.</span></h1>
          </div>

          <button type="button" className="loop-preview-toggle" onClick={() => setPreviewOpen((open) => !open)} aria-expanded={previewOpen}>
            {previewOpen ? <EyeOff size={16} /> : <Eye size={16} />}
            {previewOpen ? "HIDE LIVE PREVIEW" : "SHOW LIVE PREVIEW"}
          </button>

          <section className="loop-create-section">
            <div className="loop-create-section-head"><span>01</span><div><p>LOOP IDENTITY</p><small>Define what you are committing to.</small></div></div>
            <div className="loop-create-fields">
              <label className="loop-create-field loop-create-field-wide">
                <span>LOOP TITLE <i>{draft.title.length}/80</i></span>
                <input value={draft.title} maxLength={80} placeholder="Build my first AI-powered product" onChange={(event) => updateDraft({ title: event.target.value })} aria-invalid={Boolean(errors.title)} />
                {errors.title && <small className="loop-create-error">{errors.title}</small>}
              </label>
              <label className="loop-create-field loop-create-field-wide">
                <span>SHORT DESCRIPTION <i>{draft.description.length}/300</i></span>
                <textarea value={draft.description} maxLength={300} rows={4} placeholder="What do you intend to accomplish?" onChange={(event) => updateDraft({ description: event.target.value })} aria-invalid={Boolean(errors.description)} />
                {errors.description && <small className="loop-create-error">{errors.description}</small>}
              </label>
              <fieldset className="loop-create-category-field">
                <legend>CATEGORY</legend>
                <div>
                  {categories.map((category) => (
                    <button key={category} type="button" className={draft.category === category ? "is-active" : ""} onClick={() => updateDraft({ category })}>{category}</button>
                  ))}
                </div>
              </fieldset>
            </div>
          </section>

          <section className="loop-create-section">
            <div className="loop-create-section-head"><span>02</span><div><p>WHY THIS LOOP MATTERS</p><small>Turn your goal into meaningful intention.</small></div></div>
            <div className="loop-create-fields">
              <label className="loop-create-field loop-create-field-wide"><span>MOTIVATION <i>OPTIONAL</i></span><textarea value={draft.motivation} rows={3} placeholder="Why are you making this commitment?" onChange={(event) => updateDraft({ motivation: event.target.value })} /></label>
              <label className="loop-create-field loop-create-field-wide"><span>EXPECTED OUTCOME <i>OPTIONAL</i></span><textarea value={draft.expectedOutcome} rows={3} placeholder="What will exist because you completed this LOOP?" onChange={(event) => updateDraft({ expectedOutcome: event.target.value })} /></label>
              <label className="loop-create-field loop-create-field-wide"><span>DEFINITION OF SUCCESS <i>OPTIONAL</i></span><textarea value={draft.successDefinition} rows={3} placeholder="How will you know this was a meaningful success?" onChange={(event) => updateDraft({ successDefinition: event.target.value })} /></label>
            </div>
          </section>

          <section className="loop-create-section">
            <div className="loop-create-section-head"><span>03</span><div><p>COMMITMENT PERIOD</p><small>Set a realistic window and rhythm.</small></div></div>
            <div className="loop-create-fields loop-create-fields-grid">
              <label className="loop-create-field"><span>START DATE</span><input type="date" value={draft.startDate} onChange={(event) => updateDraft({ startDate: event.target.value })} aria-invalid={Boolean(errors.startDate)} />{errors.startDate && <small className="loop-create-error">{errors.startDate}</small>}</label>
              <label className="loop-create-field"><span>TARGET DATE</span><input type="date" value={draft.targetDate} min={draft.startDate} onChange={(event) => updateDraft({ targetDate: event.target.value })} aria-invalid={Boolean(errors.targetDate)} />{errors.targetDate && <small className="loop-create-error">{errors.targetDate}</small>}</label>
              <div className="loop-create-duration"><span>DURATION</span><strong>{duration}</strong><small>DAYS</small></div>
              <fieldset className="loop-create-frequency"><legend>COMMITMENT FREQUENCY</legend><div>{(["Daily", "Weekly", "Custom"] as CommitmentFrequency[]).map((frequency) => <button type="button" key={frequency} className={draft.frequency === frequency ? "is-active" : ""} onClick={() => updateDraft({ frequency })}>{frequency}</button>)}</div></fieldset>
            </div>
          </section>

          <section className="loop-create-section">
            <div className="loop-create-section-head"><span>04</span><div><p>SUCCESS METRICS</p><small>Make progress measurable.</small></div></div>
            {draft.metrics.length === 0 && <div className="loop-create-empty"><span>NO METRICS ADDED</span><p>Metrics are optional. Add one if your goal has a measurable outcome.</p></div>}
            {draft.metrics.map((metric, index) => (
              <div className="loop-create-repeatable" key={metric.id}>
                <div className="loop-create-repeatable-head"><span>METRIC {String(index + 1).padStart(2, "0")}</span><button type="button" aria-label="Remove metric" onClick={() => removeMetric(metric.id)}><Trash2 size={15} /></button></div>
                <div className="loop-create-repeatable-grid">
                  <label className="loop-create-field"><span>METRIC NAME</span><input value={metric.name} placeholder="Completed problems" onChange={(event) => updateMetric(metric.id, { name: event.target.value })} /></label>
                  <label className="loop-create-field"><span>TARGET VALUE</span><input value={metric.targetValue} placeholder="20" onChange={(event) => updateMetric(metric.id, { targetValue: event.target.value })} /></label>
                  <label className="loop-create-field"><span>UNIT</span><input value={metric.unit} placeholder="problems" onChange={(event) => updateMetric(metric.id, { unit: event.target.value })} /></label>
                  <label className="loop-create-field loop-create-field-wide"><span>DESCRIPTION <i>OPTIONAL</i></span><input value={metric.description} placeholder="What counts toward this metric?" onChange={(event) => updateMetric(metric.id, { description: event.target.value })} /></label>
                </div>
                {errors[`metric-${metric.id}`] && <small className="loop-create-error">{errors[`metric-${metric.id}`]}</small>}
              </div>
            ))}
            <button type="button" className="loop-create-add-row" onClick={addMetric}><Plus size={16} /> ADD METRIC</button>
          </section>

          <section className="loop-create-section">
            <div className="loop-create-section-head"><span>05</span><div><p>MILESTONE PLANNING</p><small>Break momentum into visible moves.</small></div></div>
            {draft.milestones.length === 0 && <div className="loop-create-empty"><span>NO MILESTONES YET</span><p>Milestones turn a distant target into concrete checkpoints.</p></div>}
            {draft.milestones.map((milestone, index) => (
              <div className="loop-create-repeatable" key={milestone.id}>
                <div className="loop-create-repeatable-head">
                  <span>MILESTONE {String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <button type="button" aria-label="Move milestone up" disabled={index === 0} onClick={() => reorderMilestone(index, -1)}><ArrowUp size={15} /></button>
                    <button type="button" aria-label="Move milestone down" disabled={index === draft.milestones.length - 1} onClick={() => reorderMilestone(index, 1)}><ArrowDown size={15} /></button>
                    <button type="button" aria-label="Remove milestone" onClick={() => removeMilestone(milestone.id)}><Trash2 size={15} /></button>
                  </div>
                </div>
                <div className="loop-create-repeatable-grid">
                  <label className="loop-create-field"><span>MILESTONE TITLE</span><input value={milestone.title} placeholder="Complete the first prototype" onChange={(event) => updateMilestone(milestone.id, { title: event.target.value })} /></label>
                  <label className="loop-create-field"><span>TARGET DATE</span><input type="date" value={milestone.dueDate} min={draft.startDate} max={draft.targetDate} onChange={(event) => updateMilestone(milestone.id, { dueDate: event.target.value })} /></label>
                  <label className="loop-create-field loop-create-field-wide"><span>DESCRIPTION <i>OPTIONAL</i></span><input value={milestone.description} placeholder="What needs to be true for this milestone?" onChange={(event) => updateMilestone(milestone.id, { description: event.target.value })} /></label>
                </div>
                {errors[`milestone-${milestone.id}`] && <small className="loop-create-error">{errors[`milestone-${milestone.id}`]}</small>}
                {errors[`milestone-date-${milestone.id}`] && <small className="loop-create-error">{errors[`milestone-date-${milestone.id}`]}</small>}
              </div>
            ))}
            <button type="button" className="loop-create-add-row" onClick={addMilestone}><Plus size={16} /> ADD MILESTONE</button>
          </section>

          <section className="loop-create-section">
            <div className="loop-create-section-head"><span>06</span><div><p>VISIBILITY & ACCOUNTABILITY</p><small>Choose how this commitment exists in NODE.</small></div></div>
            <fieldset className="loop-create-choice"><legend>VISIBILITY</legend><div>
              {(["Private", "Community"] as LoopVisibility[]).map((visibility) => <button type="button" key={visibility} className={draft.visibility === visibility ? "is-active" : ""} onClick={() => updateDraft({ visibility })}>{visibility}</button>)}
            </div></fieldset>
            <fieldset className="loop-create-choice"><legend>ACCOUNTABILITY</legend><div>
              {(["Work independently", "Find an accountability partner later", "Open to community collaboration"] as AccountabilityPreference[]).map((preference) => <button type="button" key={preference} className={draft.accountabilityPreference === preference ? "is-active" : ""} onClick={() => updateDraft({ accountabilityPreference: preference })}>{preference}</button>)}
            </div></fieldset>
          </section>

          <div className="loop-create-form-actions">
            <button type="button" className="loop-create-secondary" onClick={handleSaveDraft}>SAVE DRAFT</button>
            <button type="submit" className="loop-create-primary">REVIEW BEFORE CREATE <ArrowUpRight size={16} /></button>
          </div>
        </form>

        <aside className={`loop-create-preview ${previewOpen ? "is-mobile-open" : ""}`} aria-label="Live LOOP preview">
          <div className="loop-create-preview-sticky">
            <div className="loop-create-preview-head"><div><p className="loop-eyebrow">LIVE PREVIEW</p><span>UPDATES AS YOU TYPE</span></div><span className="loop-create-preview-live"><i /> LIVE</span></div>
            <motion.article className="loop-create-preview-card" layout>
              <div className="loop-create-preview-card-head"><span>LOOP / NEW</span><span><i /> ACTIVE</span></div>
              <div className="loop-create-preview-category">{draft.category.toUpperCase()} / LOOP</div>
              <h2>{draft.title.trim() || "Name your next commitment"}</h2>
              <p>{draft.description.trim() || "Your LOOP description will appear here as you shape the commitment."}</p>
              <div className="loop-create-preview-progress"><div><span>PROGRESS</span><strong>0%</strong></div><i><b /></i></div>
              <div className="loop-create-preview-metrics"><div><span>MILESTONES</span><strong>{draft.milestones.length}</strong></div><div><span>DURATION</span><strong>{duration}D</strong></div></div>
              <div className="loop-create-preview-next"><span>NEXT MOVE</span><strong>{draft.milestones.find((milestone) => !milestone.completed)?.title || "Plan your first milestone"}</strong></div>
              <div className="loop-create-preview-footer"><span>{draft.visibility.toUpperCase()}</span><span>{draft.frequency.toUpperCase()}</span></div>
            </motion.article>
          </div>
        </aside>
      </main>
    </div>
  );
}
