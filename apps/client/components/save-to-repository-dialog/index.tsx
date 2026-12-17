/**
 * Dialog for saving the editor's content to a connected git provider as a
 * commit.
 *
 * By Dulapah Vibulsanti (https://dulapahv.dev)
 */

import { Field } from "@base-ui/react/field";
import { Form } from "@base-ui/react/form";
import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import type * as monaco from "monaco-editor";
import { type FormEvent, forwardRef, useEffect, useState } from "react";
import { RepoBrowser } from "@/components/repo-browser";
import {
  type ExtendedTreeDataItem,
  itemType,
} from "@/components/repo-browser/types/tree";
import { ResponsiveDialog } from "@/components/shared/dialog/components/responsive-dialog";
import {
  type DialogRef,
  useDialogState,
} from "@/components/shared/dialog/hooks/useDialogState";
import { GitAuthPrompt } from "@/components/shared/git/components/git-auth-prompt";
import { GitFooterInfo } from "@/components/shared/git/components/git-footer-info";
import { ProviderTabs } from "@/components/shared/git/components/provider-tabs";
import { useProviderChoice } from "@/components/shared/git/hooks/use-provider-choice";
import { getDisplayPath } from "@/components/shared/git/utils/get-display-path";
import { requestJson } from "@/components/shared/git/utils/request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  type CommitResult,
  type GitEntry,
  PROVIDER_LABELS,
  type ProviderId,
} from "@/lib/git-providers/types";
import { parseError } from "@/lib/utils";

const COMMIT_FORM_ID = "commit-form";
const MAX_FILE_NAME_LENGTH = 4096;
const MAX_SUMMARY_LENGTH = 72;

interface SaveToRepositoryDialogProps {
  editor: monaco.editor.IStandaloneCodeEditor | null;
  /** The editor tab's file name, which the name field starts with */
  getFileName?: () => string;
  /** Called with the name a commit saved under, like Save As */
  onSaved?: (fileName: string) => void;
}

type SaveToRepositoryDialogRef = DialogRef;

// The folder a save lands in: the selected folder, or the selected file's folder
const getTargetFolder = (item: ExtendedTreeDataItem) =>
  item.type === itemType.DIR
    ? (item.path ?? "")
    : (item.path?.split("/").slice(0, -1).join("/") ?? "");

const SaveToRepositoryDialog = forwardRef<
  SaveToRepositoryDialogRef,
  SaveToRepositoryDialogProps
>(({ editor, getFileName, onSaved }, ref) => {
  const [review, setReview] = useState<{
    before: string;
    after: string;
    path: string;
    repo: string;
    branch: string;
    provider: ProviderId;
    message: string;
    added: boolean;
  } | null>(null);
  const [fileName, setFileName] = useState("");
  const [commitSummary, setCommitSummary] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [commitUrl, setCommitUrl] = useState<string | null>(null);

  const [selectedItem, setSelectedItem] = useState<ExtendedTreeDataItem | null>(
    null
  );
  const [repo, setRepo] = useState("");
  const [branch, setBranch] = useState("");

  const resetSelection = () => {
    setReview(null);
    setRepo("");
    setBranch("");
    setSelectedItem(null);
    setFileName(getFileName?.() ?? "");
    setError(null);
    setCommitUrl(null);
  };

  const { isOpen, setIsOpen, closeDialog } = useDialogState(ref, {
    canClose: () => !isSubmitting,
    onClose: () => {
      resetSelection();
      setCommitSummary("");
    },
  });

  const { isLoading, provider, choose, user, configured } =
    useProviderChoice(isOpen);
  const label = PROVIDER_LABELS[provider];

  useEffect(() => {
    if (isOpen) {
      setFileName(getFileName?.() ?? "");
    }
  }, [isOpen, getFileName]);

  useEffect(() => {
    const name = selectedItem?.type === itemType.FILE ? selectedItem.name : "";
    if (name) {
      setFileName(name);
    }
  }, [selectedItem]);

  const handleProviderChange = (next: ProviderId) => {
    resetSelection();
    choose(next);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedItem || selectedItem.type === itemType.REPO) {
      setError("Please select a branch, folder, or file to save to.");
      return;
    }

    const folder = getTargetFolder(selectedItem);
    const name = fileName.trim();

    setIsSubmitting(true);
    setError(null);
    setCommitUrl(null);
    try {
      const path = folder ? `${folder}/${name}` : name;
      const after = editor?.getModel()?.getValue() ?? "";
      const message = commitSummary.trim();
      if (
        !review ||
        review.path !== path ||
        review.repo !== repo ||
        review.branch !== branch ||
        review.provider !== provider ||
        review.after !== after ||
        review.message !== message
      ) {
        const entries = await requestJson<GitEntry[]>(
          `/api/${provider}/tree?${new URLSearchParams({ path: folder, ref: branch, repo })}`
        );
        const exists = entries.some(
          (entry) => entry.type === "file" && entry.path === path
        );
        const before = exists
          ? (
              await requestJson<{ content: string }>(
                `/api/${provider}/file?${new URLSearchParams({ path, ref: branch, repo })}`
              )
            ).content
          : "";
        setReview({
          added: !exists,
          after,
          before,
          branch,
          message,
          path,
          provider,
          repo,
        });
        return;
      }
      const result = await requestJson<CommitResult>(
        `/api/${provider}/commit`,
        {
          body: JSON.stringify({
            branch,
            content: review.after,
            message: review.message,
            path: review.path,
            repo,
          }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        }
      );
      setCommitUrl(result.url);
      onSaved?.(name);
    } catch (commitError) {
      setError(`Failed to commit changes. ${parseError(commitError)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const content = (
    <ProviderTabs onValueChange={handleProviderChange} value={provider}>
      {user ? (
        <>
          <div className="mx-4 min-h-10 flex-1 md:mx-0 md:mb-0">
            <RepoBrowser
              aria-label="Repository browser"
              key={provider}
              provider={provider}
              setBranch={setBranch}
              setRepo={setRepo}
              setSelectedItem={setSelectedItem}
            />
          </div>
          {review && (
            <section
              aria-label="Pre-commit diff preview"
              className="border-border mx-4 max-h-64 overflow-auto rounded border p-3 text-xs md:mx-0"
            >
              <h3 className="font-semibold">
                {review.added ? "Added" : "Changed"}: {review.path}
              </h3>
              <p>
                Review the saved version and your proposed content before
                committing.
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <h4>Before</h4>
                  <pre className="overflow-auto whitespace-pre-wrap">
                    {review.before || "(empty)"}
                  </pre>
                </div>
                <div>
                  <h4>After</h4>
                  <pre className="overflow-auto whitespace-pre-wrap">
                    {review.after || "(empty)"}
                  </pre>
                </div>
              </div>
            </section>
          )}
          <Form
            className="mx-4 flex-shrink-0 space-y-3 md:mx-0"
            id={COMMIT_FORM_ID}
            onSubmit={handleSubmit}
          >
            <Field.Root
              name="fileName"
              validate={(value) =>
                String(value).trim().length > MAX_FILE_NAME_LENGTH
                  ? `File name must not exceed ${MAX_FILE_NAME_LENGTH} characters`
                  : null
              }
            >
              <Input
                disabled={isSubmitting}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="Filename (e.g., hello.js)"
                required
                value={fileName}
              />
              <Field.Error
                className="text-sm text-red-500"
                match="valueMissing"
              >
                File name is required
              </Field.Error>
              <Field.Error
                className="text-sm text-red-500"
                match="customError"
              />
            </Field.Root>
            <Field.Root
              name="commitSummary"
              validate={(value) =>
                String(value).trim().length > MAX_SUMMARY_LENGTH
                  ? `Commit summary must not exceed ${MAX_SUMMARY_LENGTH} characters`
                  : null
              }
            >
              <Input
                disabled={isSubmitting}
                onChange={(e) => setCommitSummary(e.target.value)}
                placeholder="Commit summary"
                required
                value={commitSummary}
              />
              <Field.Error
                className="text-sm text-red-500"
                match="valueMissing"
              >
                Commit summary is required
              </Field.Error>
              <Field.Error
                className="text-sm text-red-500"
                match="customError"
              />
            </Field.Root>
          </Form>
        </>
      ) : (
        <GitAuthPrompt
          configured={configured}
          isLoading={isLoading}
          promptText={`Connect to ${label} to save your work to a repository.`}
          provider={provider}
        />
      )}
    </ProviderTabs>
  );

  const submitLabel = review ? "Commit reviewed changes" : "Review changes";
  const footer = (
    <div className="flex w-full items-center justify-between gap-2">
      {user && (
        <GitFooterInfo
          actionLabel="Save to"
          displayPath={getDisplayPath(
            repo,
            user.username,
            branch,
            selectedItem,
            fileName
          )}
          provider={provider}
        />
      )}
      <div className="ml-auto flex gap-2">
        <Button
          disabled={isSubmitting}
          onClick={closeDialog}
          type="button"
          variant="secondary"
        >
          Cancel
        </Button>
        {user && (
          <Button
            aria-busy={isSubmitting}
            disabled={
              isSubmitting ||
              !selectedItem ||
              selectedItem.type === itemType.REPO
            }
            form={COMMIT_FORM_ID}
            type="submit"
          >
            {isSubmitting ? (
              <>
                <Spinner />
                Saving...
              </>
            ) : (
              submitLabel
            )}
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <ResponsiveDialog
      description="Select a repository, branch, and folder to save your code."
      footer={footer}
      fullHeight={isLoading || Boolean(user)}
      isOpen={isOpen}
      onOpenChange={(open) => (open ? setIsOpen(true) : closeDialog())}
      status={
        error ? (
          <p className="text-destructive text-xs" role="alert">
            {error}
          </p>
        ) : (
          commitUrl && (
            <a
              className="flex items-center gap-1 text-xs hover:underline"
              href={commitUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Saved · View on {label}
              <ArrowSquareOutIcon className="size-3" />
            </a>
          )
        )
      }
      title="Save to repository"
    >
      {content}
    </ResponsiveDialog>
  );
});

SaveToRepositoryDialog.displayName = "SaveToRepositoryDialog";

export { SaveToRepositoryDialog, type SaveToRepositoryDialogRef };
