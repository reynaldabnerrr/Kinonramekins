"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, Globe } from "lucide-react";
import { chooseLanguage } from "@/lib/language";

export default function LanguagePrompt({ required }: { required: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (required && !dialog.current?.open) dialog.current?.showModal();
  }, [required]);

  return (
    <dialog
      ref={dialog}
      className="language-modal"
      aria-labelledby="language-title"
      aria-describedby="language-description"
      onCancel={(event) => event.preventDefault()}
    >
      <Globe className="language-modal-icon" size={28} aria-hidden="true" />
      <h2 id="language-title" lang="id">
        Pilih bahasa
      </h2>
      <p id="language-description" lang="en">
        Choose your language
      </p>
      <div className="language-choices">
        {[
          { value: "id", label: "Bahasa Indonesia", code: "ID" },
          { value: "en", label: "English", code: "EN" },
        ].map((language) => (
          <button
            key={language.value}
            lang={language.value}
            onClick={() => {
              chooseLanguage(language.value, "language_prompt");
              dialog.current?.close();
            }}
          >
            <span className="language-code" aria-hidden="true">
              {language.code}
            </span>
            <span>{language.label}</span>
            <ArrowUpRight size={19} aria-hidden="true" />
          </button>
        ))}
      </div>
    </dialog>
  );
}
