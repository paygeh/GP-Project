"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "@/components/icons";

/** Password field with a built-in show/hide (eye) toggle. */
export function PasswordInput({
  name,
  required,
  autoComplete,
  placeholder,
  inputClassName,
  wrapperClassName,
  iconClassName = "text-muted hover:text-ink",
}: {
  name: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  inputClassName?: string;
  wrapperClassName?: string;
  iconClassName?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className={`relative ${wrapperClassName ?? ""}`}>
      <input
        name={name}
        type={show ? "text" : "password"}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={`${inputClassName ?? ""} pr-11`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className={`absolute inset-y-0 right-0 flex items-center pr-3 transition ${iconClassName}`}
      >
        {show ? (
          <EyeOffIcon className="h-5 w-5" />
        ) : (
          <EyeIcon className="h-5 w-5" />
        )}
      </button>
    </div>
  );
}
