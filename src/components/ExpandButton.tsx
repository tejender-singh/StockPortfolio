import React from "react";

interface ExpandButtonProps {
  open: boolean;
  onClick: () => void;
  label: string;
  controls: string;
}

export const ExpandButton: React.FC<ExpandButtonProps> = ({ open, onClick, label, controls }) => (
  <button
    type="button"
    onClick={onClick}
    aria-expanded={open}
    aria-controls={open ? controls : undefined}
    aria-label={label}
    className="inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded text-foreground/60 hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-action sm:h-8 sm:w-8"
  >
    <svg
      aria-hidden="true"
      className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  </button>
);
