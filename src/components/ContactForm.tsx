"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { sendMessage, type FormState } from "@/app/(site)/contato/actions";
import { Icon } from "./Icon";
import { btn } from "./ui";

const input = "min-h-12 w-full rounded-xl border px-4 py-3 text-base aria-[invalid=true]:border-danger";

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}{hint && <span className="font-normal text-ink-3"> {hint}</span>}</label>
      {children}
      {error && <p id={`${id}-erro`} className="mt-1.5 text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}

/** Funciona sem JavaScript (ação de servidor); com ele, mostra os erros sem recarregar e leva o foco ao resultado. */
export function ContactForm({ kind }: { kind: "contato" | "ouvidoria" }) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, {});
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state.protocol || state.error) result.current?.focus(); }, [state]);

  if (state.protocol) {
    return (
      <div ref={result} tabIndex={-1} role="status" className="flex flex-col items-start gap-3 rounded-card bg-surface p-6 shadow-card">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-ok-soft text-ok"><Icon name="check" className="size-6" /></span>
        <h2 className="font-display text-xl font-semibold tracking-tight">Mensagem enviada</h2>
        <p className="text-ink-2">Anote o protocolo, caso precise falar sobre este contato:</p>
        <p className="font-mono text-xl font-bold">{state.protocol}</p>
      </div>
    );
  }

  const v = state.values ?? {};
  const e = state.fields ?? {};
  const bind = (name: keyof typeof e & string) => ({ id: name, name, defaultValue: v[name], className: input, "aria-invalid": !!e[name], "aria-describedby": e[name] ? `${name}-erro` : undefined });

  return (
    <form action={action} noValidate className="flex flex-col gap-5 rounded-card bg-surface p-5 shadow-card sm:p-6">
      <input type="hidden" name="kind" value={kind} />
      <div aria-hidden="true" className="absolute -left-[9999px]"><label>Não preencha <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {state.error && <div ref={result} tabIndex={-1} role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-bold text-danger">{state.error}</div>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="member" label="Você é sócio?" error={e.member}>
          <select key={v.member} {...bind("member")} defaultValue={v.member ?? ""}>
            <option value="" disabled>Selecione uma opção</option>
            <option value="sim">Sou sócio</option>
            <option value="nao">Não sou sócio</option>
          </select>
        </Field>
        <Field id="registration" label="Matrícula" hint="(se for sócio)" error={e.registration}><input {...bind("registration")} inputMode="numeric" /></Field>
      </div>
      <Field id="name" label="Nome completo" error={e.name}><input {...bind("name")} autoComplete="name" /></Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="email" label="E-mail" error={e.email}><input {...bind("email")} type="email" autoComplete="email" /></Field>
        <Field id="phone" label="WhatsApp ou celular" hint="(opcional)" error={e.phone}><input {...bind("phone")} type="tel" autoComplete="tel-national" /></Field>
      </div>
      <Field id="message" label="Mensagem" error={e.message}><textarea {...bind("message")} rows={6} maxLength={5000} /></Field>
      <div>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-sm text-ink-2">
          <input type="checkbox" name="consent" defaultChecked={v.consent === "on"} aria-invalid={!!e.consent} aria-describedby={e.consent ? "consent-erro" : undefined} className="mt-0.5 size-5 shrink-0 accent-[rgb(var(--grena))]" />
          Autorizo o Clube a usar estes dados para tratar e responder este contato.
        </label>
        {e.consent && <p id="consent-erro" className="text-sm font-semibold text-danger">{e.consent}</p>}
      </div>
      <button type="submit" disabled={pending} className={`${btn.primary} min-h-12 self-stretch sm:self-start`}>{pending ? "Enviando…" : "Enviar mensagem"}</button>
    </form>
  );
}
