// Syntax theme for code blocks (Shiki), shared by Markdown articles and the
// homepage snippets. Kept quiet on purpose: red keywords and keys, muted teal
// strings and numbers, grey italic comments. Everything else stays ink.

const red = "#C62A1F";
const teal = "#2F6F62";
const muted = "#5C5A57";
const ink = "#2E2D2A";

/** @type {import("shiki").ThemeRegistration} */
export default {
  name: "lalauw-light",
  type: "light",
  colors: {
    "editor.background": "#FFFFFF",
    "editor.foreground": ink,
  },
  tokenColors: [
    { settings: { foreground: ink } },
    {
      scope: ["comment", "punctuation.definition.comment", "meta.attribute"],
      settings: { foreground: muted, fontStyle: "italic" },
    },
    {
      scope: ["string", "string.quoted", "string.unquoted", "constant.numeric", "constant.language", "constant.other"],
      settings: { foreground: teal },
    },
    {
      scope: [
        "keyword",
        "keyword.control",
        "storage",
        "storage.type",
        "storage.modifier",
        "entity.name.tag",
        "entity.name.type.hcl",
        "support.type.property-name",
        "support.function.builtin.shell",
        "entity.name.command.shell",
        "entity.name.function.call.shell",
      ],
      settings: { foreground: red },
    },
  ],
};
