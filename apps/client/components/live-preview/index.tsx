/**
 * Live preview component that renders HTML in a lightweight iframe.
 * Features:
 * - Real-time preview updates
 * - Tailwind CSS support
 * - Theme-aware rendering
 * - Pre-installed CDN libraries loaded when the code uses them
 *
 * By Dulapah Vibulsanti (https://dulapahv.dev)
 */
import { useEffect, useRef, useState } from "react";

import { DISABLE_TAILWIND_CDN_WARN } from "@/lib/constants";
import { HelpPopover } from "./components/help-popover";
import { CONSOLE_BRIDGE } from "./console-bridge";
import { buildPreviewHead } from "./utils";

interface LivePreviewProps {
  value: string;
}

const LivePreview = ({ value }: LivePreviewProps) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const [width, setWidth] = useState("100%");
  const [logs, setLogs] = useState<
    { id: number; level: string; text: string }[]
  >([]);
  const sequence = useRef(0);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      const { data } = event;
      if (
        event.source !== frame.current?.contentWindow ||
        !data ||
        data.type !== "codex-preview-console" ||
        !["log", "warn", "error"].includes(data.level) ||
        typeof data.text !== "string"
      ) {
        return;
      }
      sequence.current += 1;
      const entry = {
        id: sequence.current,
        level: String(data.level),
        text: data.text.slice(0, 4000),
      };
      setLogs((previous) => [...previous.slice(-199), entry]);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);
  const [srcdoc, setSrcdoc] = useState<string>();

  useEffect(() => {
    let isCurrent = true;
    const render = async () => {
      const head = await buildPreviewHead(value);
      if (isCurrent) {
        setSrcdoc(
          `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${CONSOLE_BRIDGE}${DISABLE_TAILWIND_CDN_WARN}${head}</head><body class="h-screen">${value}</body></html>`
        );
      }
    };
    render();
    return () => {
      isCurrent = false;
    };
  }, [value]);

  return (
    <div className="bg-wb-chrome text-wb-fg flex size-full min-h-0 flex-col">
      <fieldset
        aria-label="Preview viewport"
        className="border-wb-border flex flex-wrap gap-1 border-b p-2"
      >
        {[
          ["375px", "Mobile"],
          ["768px", "Tablet"],
          ["100%", "Desktop"],
        ].map(([size, label]) => (
          <button
            aria-pressed={width === size}
            className="hover:bg-wb-hover rounded border px-2 py-1 text-xs"
            key={size}
            onClick={() => setWidth(size)}
            type="button"
          >
            {label} ({size})
          </button>
        ))}
      </fieldset>
      <div className="relative min-h-0 flex-1 overflow-auto">
        <iframe
          className="mx-auto h-full border-none bg-white"
          ref={frame}
          sandbox="allow-scripts"
          srcDoc={srcdoc}
          style={{ width }}
          title="Live Preview"
        />
        <div className="absolute right-2 bottom-2 z-10">
          <HelpPopover />
        </div>
      </div>
      <details className="border-wb-border max-h-48 overflow-auto border-t p-2 text-xs">
        <summary className="cursor-pointer">
          Preview Console ({logs.length})
        </summary>
        <button
          className="my-2 rounded border px-2 py-1"
          onClick={() => setLogs([])}
          type="button"
        >
          Clear console
        </button>
        <ol
          aria-label="Preview console messages"
          className="space-y-1 font-mono"
        >
          {logs.map((entry) => (
            <li className="break-all whitespace-pre-wrap" key={entry.id}>
              [{entry.level}] {entry.text}
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
};

export { LivePreview };
