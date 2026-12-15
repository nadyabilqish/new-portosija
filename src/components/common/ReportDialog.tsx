import { useState, type FormEvent } from "react";
import { Flag } from "lucide-react";
import { reportsApi } from "../../services/api";
import type { Report } from "../../types";
import { Button } from "../common/Button";
import { Field, Select, Textarea } from "../common/Field";
import { Modal } from "../common/Modal";
import { useToast } from "../common/Toast";

interface ReportDialogProps {
  targetType: Report["targetType"];
  targetName: string;
  targetUrl: string;
  className?: string;
}

const reasons = [
  "Misleading information",
  "Inappropriate content",
  "Broken links",
  "Copyright concern",
  "Spam or impersonation",
  "Something else",
];

export function ReportDialog({
  targetType,
  targetName,
  targetUrl,
  className,
}: ReportDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(reasons[0]);
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (details.trim().length < 10) {
      setError("Please describe the issue in at least 10 characters.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await reportsApi.create({
        targetType,
        targetName,
        targetUrl,
        reason,
        details: details.trim(),
      });
      toast({
        title: "Report submitted",
        message: "Thank you. An administrator will review this content.",
        tone: "success",
      });
      setOpen(false);
      setDetails("");
      setReason(reasons[0]);
    } catch (submitError) {
      toast({
        title: "Could not submit report",
        message: submitError instanceof Error ? submitError.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          "inline-flex items-center gap-1.5 text-xs font-medium text-ink-faint transition hover:text-signal"
        }
      >
        <Flag size={12} /> Report
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Report ${targetType}`}
        description={`Tell us what is wrong with “${targetName}”. Reports are reviewed by platform administrators.`}
        size="sm"
      >
        <form onSubmit={submit} className="space-y-5">
          <Field label="Reason" htmlFor="report-reason" required>
            <Select
              id="report-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            >
              {reasons.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </Field>
          <Field
            label="What happened?"
            htmlFor="report-details"
            hint={`${details.length} characters`}
            error={error}
            required
          >
            <Textarea
              id="report-details"
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              placeholder="Include links or context that helps us understand the issue."
              invalid={Boolean(error)}
            />
          </Field>
          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={submitting}>
              Submit report
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
