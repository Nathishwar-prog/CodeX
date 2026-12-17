/**
 * Dialog for adding a file from a connected git provider to the room.
 *
 * By Dulapah Vibulsanti (https://dulapahv.dev)
 */

import type { Monaco } from "@monaco-editor/react";
import type * as monacoEditor from "monaco-editor";
import { forwardRef, useState } from "react";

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
import { Spinner } from "@/components/ui/spinner";
import { getFileNameError } from "@/components/workbench/file-name";
import { useWorkbench } from "@/components/workbench/workbench-provider";
import {
  type GitEntry,
  PROVIDER_LABELS,
  type ProviderId,
} from "@/lib/git-providers/types";
import { parseError } from "@/lib/utils";

const assertImportName = (name: string) => {
  const error = getFileNameError(name);
  if (error) {
    throw new Error(`${name}: ${error}`);
  }
};

interface OpenFromRepositoryDialogProps {
  editor: monacoEditor.editor.IStandaloneCodeEditor | null;
  monaco: Monaco | null;
}

type OpenFromRepositoryDialogRef = DialogRef;

const OpenFromRepositoryDialog = forwardRef<
  OpenFromRepositoryDialogRef,
  OpenFromRepositoryDialogProps
>(({ monaco, editor }, ref) => {
  const { importFiles } = useWorkbench();
  const [selectedItem, setSelectedItem] = useState<ExtendedTreeDataItem | null>(
    null
  );
  const [repo, setRepo] = useState("");
  const [branch, setBranch] = useState("");
  const [isFetchingContent, setIsFetchingContent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetSelection = () => {
    setRepo("");
    setBranch("");
    setSelectedItem(null);
    setError(null);
  };

  const { isOpen, setIsOpen, closeDialog } = useDialogState(ref, {
    onClose: resetSelection,
  });

  const { isLoading, provider, choose, user, configured } =
    useProviderChoice(isOpen);
  const label = PROVIDER_LABELS[provider];
  const fileName =
    selectedItem?.type === itemType.FILE ? selectedItem.name : "";

  const handleProviderChange = (next: ProviderId) => {
    resetSelection();
    choose(next);
  };

  const handleOpenFile = async () => {
    const path = selectedItem?.path;
    if (
      !(
        monaco &&
        editor &&
        repo &&
        branch &&
        selectedItem &&
        selectedItem.type !== itemType.REPO
      )
    ) {
      setError("Please select a file or folder to open");
      return;
    }

    try {
      setError(null);
      setIsFetchingContent(true);

      const pending: { name: string; content: string }[] = [];
      const visited = new Set<string>();
      let bytes = 0;
      const collect = async (entryPath: string, isFile: boolean) => {
        if (visited.has(entryPath)) {
          return;
        }
        visited.add(entryPath);
        if (visited.size > 200) {
          throw new Error("Select a smaller folder (maximum 200 entries).");
        }
        const params = new URLSearchParams({
          path: entryPath,
          ref: branch,
          repo,
        });
        if (isFile) {
          assertImportName(entryPath);
          const { content } = await requestJson<{ content: string }>(
            `/api/${provider}/file?${params}`
          );
          bytes += content.length;
          if (bytes > 2_000_000) {
            throw new Error("Select files totaling less than 2 MB.");
          }
          pending.push({ content, name: entryPath });
        } else {
          const entries = await requestJson<GitEntry[]>(
            `/api/${provider}/tree?${params}`
          );
          for (const entry of entries) {
            // biome-ignore lint/performance/noAwaitInLoops: bound provider load and stop immediately at the import limit
            await collect(entry.path, entry.type === "file");
          }
        }
      };
      await collect(path ?? "", selectedItem.type === itemType.FILE);
      if (!pending.length) {
        throw new Error("This folder contains no files.");
      }
      importFiles(pending);
      closeDialog();
    } catch (fetchError) {
      setError(parseError(fetchError));
    } finally {
      setIsFetchingContent(false);
    }
  };

  const content = (
    <ProviderTabs onValueChange={handleProviderChange} value={provider}>
      {user ? (
        <div className="mx-4 min-h-10 flex-1 md:mx-0">
          <RepoBrowser
            aria-label="Repository browser"
            key={provider}
            provider={provider}
            setBranch={setBranch}
            setRepo={setRepo}
            setSelectedItem={setSelectedItem}
          />
        </div>
      ) : (
        <GitAuthPrompt
          configured={configured}
          isLoading={isLoading}
          promptText={`Connect to ${label} to open files from your repositories.`}
          provider={provider}
        />
      )}
    </ProviderTabs>
  );

  const footer = (
    <>
      {user && (
        <GitFooterInfo
          actionLabel="Open"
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
          disabled={isFetchingContent}
          onClick={closeDialog}
          type="button"
          variant="secondary"
        >
          Cancel
        </Button>
        {user && (
          <Button
            aria-busy={isFetchingContent}
            disabled={
              !selectedItem ||
              selectedItem.type === itemType.REPO ||
              isFetchingContent
            }
            onClick={handleOpenFile}
          >
            {isFetchingContent ? (
              <>
                <Spinner />
                Opening...
              </>
            ) : (
              "Open"
            )}
          </Button>
        )}
      </div>
    </>
  );

  return (
    <ResponsiveDialog
      description="Select a file or folder. Folder import includes all nested files (up to 200 entries)."
      footer={footer}
      fullHeight={isLoading || Boolean(user)}
      isOpen={isOpen}
      onOpenChange={(open) => (open ? setIsOpen(true) : closeDialog())}
      status={
        error && (
          <p className="text-destructive text-xs" role="alert">
            {error}
          </p>
        )
      }
      title="Open from repository"
    >
      {content}
    </ResponsiveDialog>
  );
});

OpenFromRepositoryDialog.displayName = "OpenFromRepositoryDialog";

export { OpenFromRepositoryDialog, type OpenFromRepositoryDialogRef };
