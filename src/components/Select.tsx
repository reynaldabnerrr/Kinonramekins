"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

type Option = { value: string; label: string; shortLabel?: string };

export default function Select({
  label,
  value,
  options,
  onChange,
  icon,
  compact = false,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  icon?: ReactNode;
  compact?: boolean;
}) {
  const selected =
    options.find((option) => option.value === value) ?? options[0];
  return (
    <SelectPrimitive.Root
      value={selected.value || "__default"}
      onValueChange={(next) => onChange(next === "__default" ? "" : next)}
    >
      <SelectPrimitive.Trigger
        className="select-trigger"
        data-compact={compact || undefined}
        aria-label={label}
      >
        {icon}
        <SelectPrimitive.Value>
          {selected.shortLabel ?? selected.label}
        </SelectPrimitive.Value>
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            size={16}
            className="select-chevron"
            aria-hidden="true"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          className="select-content"
          position="popper"
          align="end"
          sideOffset={8}
          collisionPadding={16}
        >
          <SelectPrimitive.Viewport className="select-options">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value || "__default"}
                className="select-option"
              >
                <SelectPrimitive.ItemText>
                  {option.label}
                </SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="select-check">
                  <Check size={16} aria-hidden="true" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
