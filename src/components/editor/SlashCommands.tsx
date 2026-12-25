import { translate, type Key, type Lang } from "@/i18n/translate";
import { useT } from "@/i18n/LanguageContext";
import { Extension } from "@tiptap/core";
import Suggestion from "@tiptap/suggestion";
import { ReactRenderer } from "@tiptap/react";
import tippy, { type Instance } from "tippy.js";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import clsx from "clsx";
import {
  HeadingIcon,
  BulletListIcon,
  NumberedListIcon,
  CheckboxIcon,
  CodeIcon,
  QuoteIcon,
  DividerIcon,
  TableIcon,
  CalloutIcon,
  HighlightIcon,
  LinkIcon,
  ImageIcon,
  CanvasIcon,
} from "./CommandIcons";
import { EDITOR_COLORS } from "./colors";

interface CommandItem {
  title: Key;
  description: Key;
  color?: string;
  icon: React.ReactNode;
  command: (editor: any) => void;
}

const label = (lang: Lang, key: Key, color?: string) =>
  translate(lang, key, color ? { color: translate(lang, `editorColor.${color}` as Key) } : undefined);

const commands: CommandItem[] = [
  {
    title: "slash.h1",
    description: "slash.h1Hint",
    icon: <HeadingIcon level={1} />,
    command: (editor) => editor.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    title: "slash.h2",
    description: "slash.h2Hint",
    icon: <HeadingIcon level={2} />,
    command: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    title: "slash.h3",
    description: "slash.h3Hint",
    icon: <HeadingIcon level={3} />,
    command: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    title: "slash.bullet",
    description: "slash.bulletHint",
    icon: <BulletListIcon />,
    command: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    title: "slash.numbered",
    description: "slash.numberedHint",
    icon: <NumberedListIcon />,
    command: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    title: "slash.todo",
    description: "slash.todoHint",
    icon: <CheckboxIcon />,
    command: (editor) => editor.chain().focus().toggleTaskList().run(),
  },
  {
    title: "slash.code",
    description: "slash.codeHint",
    icon: <CodeIcon />,
    command: (editor) => editor.chain().focus().toggleCodeBlock().run(),
  },
  {
    title: "slash.quote",
    description: "slash.quoteHint",
    icon: <QuoteIcon />,
    command: (editor) => editor.chain().focus().toggleBlockquote().run(),
  },
  {
    title: "slash.divider",
    description: "slash.dividerHint",
    icon: <DividerIcon />,
    command: (editor) => editor.chain().focus().setHorizontalRule().run(),
  },
  {
    title: "slash.table",
    description: "slash.tableHint",
    icon: <TableIcon />,
    command: (editor) =>
      editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  {
    title: "slash.callout",
    description: "slash.calloutHint",
    icon: <CalloutIcon />,
    command: (editor) => editor.chain().focus().setCallout({ type: "info" }).run(),
  },
  {
    title: "slash.highlight",
    description: "slash.highlightHint",
    icon: <HighlightIcon />,
    command: (editor) => editor.chain().focus().toggleHighlight().run(),
  },
  ...EDITOR_COLORS.map((color) => ({
    title: "slash.highlightColor" as const,
    color: color.name,
    description: "slash.highlightHint" as const,
    icon: <span style={{ color: color.value }}><HighlightIcon /></span>,
    command: (editor: any) =>
      editor.chain().focus().setHighlight({ color: color.value }).run(),
  })),
  {
    title: "slash.link",
    description: "slash.linkHint",
    icon: <LinkIcon />,
    command: (editor) => {
      // Dispatch custom event to open link popover in RichTextEditor
      editor.chain().focus().run();
      window.dispatchEvent(new CustomEvent("editor:open-link-popover"));
    },
  },
  {
    title: "slash.image",
    description: "slash.imageHint",
    icon: <ImageIcon />,
    command: (editor) => {
      // Dispatch custom event to trigger image upload in RichTextEditor
      editor.chain().focus().run();
      window.dispatchEvent(new CustomEvent("editor:open-image-upload"));
    },
  },
  {
    title: "slash.canvas",
    description: "slash.canvasHint",
    icon: <CanvasIcon />,
    command: (editor) => {
      // Dispatch custom event to open canvas picker in RichTextEditor
      editor.chain().focus().run();
      window.dispatchEvent(new CustomEvent("editor:open-canvas-picker"));
    },
  },
];

interface CommandListProps {
  items: CommandItem[];
  command: (item: CommandItem) => void;
}

interface CommandListRef {
  onKeyDown: (event: { event: KeyboardEvent }) => boolean;
}

const CommandList = forwardRef<CommandListRef, CommandListProps>(
  ({ items, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const { t, lang } = useT();

    const selectItem = (index: number) => {
      const item = items[index];
      if (item) {
        command(item);
      }
    };

    useEffect(() => {
      setSelectedIndex(0);
    }, [items]);

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }) => {
        if (event.key === "ArrowUp") {
          setSelectedIndex((prev) => (prev + items.length - 1) % items.length);
          return true;
        }
        if (event.key === "ArrowDown") {
          setSelectedIndex((prev) => (prev + 1) % items.length);
          return true;
        }
        if (event.key === "Enter") {
          selectItem(selectedIndex);
          return true;
        }
        return false;
      },
    }));

    if (items.length === 0) {
      return (
        <div className="bg-dark-surface border border-dark-border rounded-lg shadow-xl p-3 w-72">
          <p className="text-dark-muted text-sm">{t("common.noResults")}</p>
        </div>
      );
    }

    return (
      <div className="bg-dark-surface border border-dark-border rounded-lg shadow-xl overflow-hidden w-72 max-h-80 overflow-y-auto">
        {items.map((item, index) => (
          <button
            key={item.title + (item.color ?? "")}
            onClick={() => selectItem(index)}
            className={clsx(
              "w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors",
              index === selectedIndex
                ? "bg-accent/20 text-accent"
                : "hover:bg-dark-hover text-dark-text"
            )}
          >
            <span className="w-9 h-9 flex items-center justify-center bg-dark-bg rounded-lg text-sm">
              {item.icon}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{label(lang, item.title, item.color)}</p>
              <p className="text-xs text-dark-muted truncate">{t(item.description)}</p>
            </div>
          </button>
        ))}
      </div>
    );
  }
);

CommandList.displayName = "CommandList";

export const SlashCommands = Extension.create({
  name: "slashCommands",

  addOptions() {
    return {
      suggestion: {
        char: "/",
        command: ({ editor, range, props }: { editor: any; range: any; props: CommandItem }) => {
          props.command(editor);
          editor.chain().focus().deleteRange(range).run();
        },
      },
    };
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
        items: ({ query }: { query: string }) => {
          return commands.filter((item) =>
            (["en", "cs"] as const).some((l) =>
              label(l, item.title, item.color).toLowerCase().includes(query.toLowerCase()),
            )
          );
        },
        render: () => {
          let component: ReactRenderer | null = null;
          let popup: Instance[] | null = null;

          return {
            onStart: (props: any) => {
              component = new ReactRenderer(CommandList, {
                props,
                editor: props.editor,
              });

              if (!props.clientRect) {
                return;
              }

              popup = tippy("body", {
                getReferenceClientRect: props.clientRect,
                appendTo: () => document.body,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: "manual",
                placement: "bottom-start",
              });
            },

            onUpdate: (props: any) => {
              component?.updateProps(props);

              if (!props.clientRect) {
                return;
              }

              popup?.[0]?.setProps({
                getReferenceClientRect: props.clientRect,
              });
            },

            onKeyDown: (props: any) => {
              if (props.event.key === "Escape") {
                popup?.[0]?.hide();
                return true;
              }

              return (component?.ref as any)?.onKeyDown(props) ?? false;
            },

            onExit: () => {
              popup?.[0]?.destroy();
              component?.destroy();
            },
          };
        },
      }),
    ];
  },
});
