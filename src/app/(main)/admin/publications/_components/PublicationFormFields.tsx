"use client";

import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SegmentedControl from "@/components/ui/segmented-control";
import { Textarea } from "@/components/ui/textarea";
import { STATUS_OPTIONS, type PublicationStatus } from "@/lib/research";
import type { PublicationDraft } from "@/stores/publicationAdmin.store";
import CommaListField from "./CommaListField";
import PublicationDateField from "./PublicationDateField";

export const fieldId = (field: keyof PublicationDraft) => `publication-${field}`;

const CONTROL = "h-11 text-base sm:h-9 sm:text-sm";
const FORM_STATUSES = STATUS_OPTIONS.filter(
  (option): option is { value: PublicationStatus; label: string } => option.value !== "all",
);

interface FieldProps {
  field: keyof PublicationDraft;
  label: string;
  required?: boolean;
  children: ReactNode;
}

function Field({ field, label, required, children }: FieldProps) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={fieldId(field)} className="gap-1 text-sm font-medium">
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
    </div>
  );
}

interface PublicationFormFieldsProps {
  draft: PublicationDraft;
  onChange: (patch: Partial<PublicationDraft>) => void;
  disabled: boolean;
  invalidField: "title" | "authors" | null;
}

export default function PublicationFormFields({ draft, onChange, disabled, invalidField }: PublicationFormFieldsProps) {
  return (
    <div className="grid gap-5">
      <Field field="title" label="Title" required>
        <Textarea
          id={fieldId("title")}
          rows={2}
          placeholder="e.g. Attention Is All You Need"
          value={draft.title}
          onChange={(e) => onChange({ title: e.target.value.replace(/\s*\n\s*/g, " ") })}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
          aria-invalid={invalidField === "title" || undefined}
          disabled={disabled}
          className="resize-none text-base sm:text-sm"
        />
      </Field>

      <div className="grid gap-2">
        <span className="text-sm font-medium leading-none">Status</span>
        <SegmentedControl
          label="Status"
          options={FORM_STATUSES}
          value={draft.status}
          onChange={(status) => onChange({ status })}
          disabled={disabled}
        />
      </div>

      <CommaListField
        id={fieldId("authors")}
        label="Authors"
        value={draft.authors}
        onChange={(authors) => onChange({ authors })}
        placeholder="e.g. Muhaiminul Islam Sadat, Apurbo Kumar"
        required
        invalid={invalidField === "authors"}
        disabled={disabled}
        chipClassName="bg-primary/10 text-primary border-primary/20"
      />

      <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
        <Field field="venue" label="Venue / Conference">
          <Input
            id={fieldId("venue")}
            placeholder="e.g. NeurIPS 2024"
            value={draft.venue}
            onChange={(e) => onChange({ venue: e.target.value })}
            disabled={disabled}
            className={CONTROL}
          />
        </Field>
        <Field field="date" label="Date">
          <PublicationDateField
            id={fieldId("date")}
            value={draft.date}
            onChange={(date) => onChange({ date })}
            disabled={disabled}
            className={CONTROL}
          />
        </Field>
        <Field field="paperUrl" label="Paper URL">
          <Input
            id={fieldId("paperUrl")}
            inputMode="url"
            autoCapitalize="none"
            placeholder="https://arxiv.org/abs/..."
            value={draft.paperUrl}
            onChange={(e) => onChange({ paperUrl: e.target.value })}
            disabled={disabled}
            className={CONTROL}
          />
        </Field>
        <Field field="codeUrl" label="Code URL">
          <Input
            id={fieldId("codeUrl")}
            inputMode="url"
            autoCapitalize="none"
            placeholder="https://github.com/..."
            value={draft.codeUrl}
            onChange={(e) => onChange({ codeUrl: e.target.value })}
            disabled={disabled}
            className={CONTROL}
          />
        </Field>
      </div>

      <Field field="abstract" label="Abstract">
        <Textarea
          id={fieldId("abstract")}
          placeholder="Brief summary of the research..."
          value={draft.abstract}
          onChange={(e) => onChange({ abstract: e.target.value })}
          disabled={disabled}
          className="max-h-72 min-h-32 resize-none text-base leading-relaxed sm:text-sm"
        />
      </Field>

      <CommaListField
        id={fieldId("tags")}
        label="Tags"
        value={draft.tags}
        onChange={(tags) => onChange({ tags })}
        placeholder="e.g. computer-vision, deep-learning"
        disabled={disabled}
        chipClassName="bg-muted text-muted-foreground border-border/40"
      />
    </div>
  );
}
