import type { FileContent } from "@/components/toolbar/utils";

export const STARTER_TEMPLATES: Record<
  string,
  { label: string; files: FileContent[] }
> = {
  algorithm: {
    files: [
      {
        content:
          "def solve(values):\n    # Describe your approach, then implement it.\n    return values\n\nassert solve([]) == []\n",
        name: "solution.py",
      },
    ],
    label: "Algorithm Interview",
  },
  blank: { files: [], label: "Blank" },
  frontend: {
    files: [
      {
        content:
          '<!doctype html>\n<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sandbox</title><script src="https://cdn.tailwindcss.com"></script></head><body class="p-8"><h1 class="text-3xl font-bold">Hello, CodeX</h1><button onclick="this.textContent = \'Hello!\'">Click me</button></body></html>',
        name: "index.html",
      },
    ],
    label: "Frontend Sandbox",
  },
  python: {
    files: [
      {
        content:
          'def main():\n    print("Hello, CodeX!")\n\nif __name__ == "__main__":\n    main()\n',
        name: "main.py",
      },
    ],
    label: "Python Script",
  },
  typescript: {
    files: [
      {
        content:
          'import { greet } from "./greet";\nconsole.log(greet("CodeX"));\n',
        name: "main.ts",
      },
      {
        content:
          "export const greet = (name: string): string => 'Hello, ' + name + '!';\n",
        name: "greet.ts",
      },
    ],
    label: "Multi-file TypeScript",
  },
};

export const templateKey = (roomId: string) =>
  `codex-template-${roomId.replaceAll("-", "").toUpperCase()}`;
