"use client";

import { useEffect, useRef } from "react";

/** Editor HTML reutilizable (toolbar + contentEditable) para avisos / pagos. */
export function RichHtmlEditor({
  name,
  label,
  defaultValue = "",
}: {
  name: string;
  label: string;
  defaultValue?: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const htmlRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editorRef.current && !editorRef.current.innerHTML) {
      editorRef.current.innerHTML = defaultValue;
    }
    if (htmlRef.current) htmlRef.current.value = defaultValue;
  }, [defaultValue]);

  function run(command: string, value?: string) {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    syncHtml();
  }

  function syncHtml() {
    if (htmlRef.current && editorRef.current) {
      htmlRef.current.value = editorRef.current.innerHTML;
    }
  }

  return (
    <div className="stack">
      <p className="hint">{label}</p>
      <div className="editor-toolbar" role="toolbar" aria-label={`Formato de ${label}`}>
        <button type="button" className="ghost" onClick={() => run("bold")}>
          Negrita
        </button>
        <button type="button" className="ghost" onClick={() => run("italic")}>
          Cursiva
        </button>
        <button type="button" className="ghost" onClick={() => run("underline")}>
          Subrayado
        </button>
        <button type="button" className="ghost" onClick={() => run("formatBlock", "h2")}>
          Subtítulo
        </button>
        <button type="button" className="ghost" onClick={() => run("insertUnorderedList")}>
          Viñetas
        </button>
        <button type="button" className="ghost" onClick={() => run("insertOrderedList")}>
          Numeración
        </button>
        <button
          type="button"
          className="ghost"
          onClick={() => {
            const url = window.prompt("URL del enlace");
            if (url) run("createLink", url);
          }}
        >
          Enlace
        </button>
      </div>
      <div
        ref={editorRef}
        className="rich-editor"
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        onInput={syncHtml}
        suppressContentEditableWarning
      />
      <input ref={htmlRef} type="hidden" name={name} defaultValue={defaultValue} />
    </div>
  );
}
