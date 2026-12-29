"use client";

import { useEffect, useState } from "react";

interface NumericInputProps {
  value: number;
  onValueChange: (next: number) => void;
  min?: number;
  max?: number;
  integer?: boolean;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

/**
 * Input numérico optimizado para mobile (iOS/Android) y desktop:
 * - Permite borrar completamente el contenido sin quedar trabado en "1" o "0".
 * - Acepta coma o punto decimal en teclados en español (es-AR).
 * - Abre teclado numérico nativo (inputMode="decimal" o "numeric").
 * - Al salir del campo (onBlur), normaliza al mínimo si quedó vacío.
 */
export function NumericInput({
  value,
  onValueChange,
  min = 0,
  max,
  integer = false,
  placeholder,
  className,
  ariaLabel,
}: NumericInputProps) {
  const [raw, setRaw] = useState<string>(String(value));
  const [focused, setFocused] = useState(false);

  // Sincronizar cambios externos (ej. al cambiar de sector o cargar un preset)
  useEffect(() => {
    if (!focused) {
      setRaw(String(value));
    }
  }, [value, focused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextRaw = e.target.value;

    // Permitir vaciar el campo libremente mientras se edita
    if (nextRaw.trim() === "") {
      setRaw("");
      return;
    }

    // Validar caracteres permitidos (dígitos y separador decimal opcional)
    const pattern = integer ? /^\d*$/ : /^\d*[.,]?\d*$/;
    if (!pattern.test(nextRaw)) return;

    setRaw(nextRaw);

    const normalized = nextRaw.replace(",", ".");
    const parsed = integer ? parseInt(normalized, 10) : parseFloat(normalized);
    if (!Number.isNaN(parsed)) {
      const clamped =
        max !== undefined ? Math.min(max, Math.max(min, parsed)) : Math.max(min, parsed);
      onValueChange(clamped);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    const normalized = raw.replace(",", ".").trim();
    if (normalized === "") {
      const fallback = min;
      onValueChange(fallback);
      setRaw(String(fallback));
      return;
    }
    const parsed = integer ? parseInt(normalized, 10) : parseFloat(normalized);
    if (Number.isNaN(parsed)) {
      setRaw(String(value));
      return;
    }
    const clamped =
      max !== undefined ? Math.min(max, Math.max(min, parsed)) : Math.max(min, parsed);
    onValueChange(clamped);
    setRaw(String(clamped));
  };

  return (
    <input
      type="text"
      inputMode={integer ? "numeric" : "decimal"}
      autoComplete="off"
      aria-label={ariaLabel}
      value={raw}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onChange={handleChange}
      onBlur={handleBlur}
      className={className}
    />
  );
}
