'use client';

import { forwardRef, useEffect, useId, useRef, type ButtonHTMLAttributes, type AnchorHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react';
import { XMarkIcon, CheckCircleIcon, ExclamationCircleIcon, ExclamationTriangleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';
const classes = (...values: (string | false | undefined)[]) => values.filter(Boolean).join(' ');
const buttonClass = (variant: Variant, className?: string, iconOnly?: boolean) => classes('ds-button', `ds-button--${variant}`, iconOnly && 'ds-button--icon', className);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean; loadingLabel?: string };
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'primary', loading = false, loadingLabel, disabled, children, className, type = 'button', ...props }, ref) {
    return <button {...props} ref={ref} type={type} className={buttonClass(variant, className)} disabled={disabled || loading} aria-busy={loading || undefined}>
        {loading && <span className="ds-spinner" aria-hidden="true" />}
        {loading && loadingLabel ? loadingLabel : children}
    </button>;
});

export function ButtonLink({ variant = 'primary', className, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant }) {
    return <a {...props} className={buttonClass(variant, className)}>{children}</a>;
}

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> & { label: string; variant?: Variant };
export function IconButton({ label, variant = 'ghost', className, children, type = 'button', ...props }: IconButtonProps) {
    return <button {...props} type={type} aria-label={label} className={buttonClass(variant, className, true)}>{children}</button>;
}

export function Card({ className, children, ...props }: HTMLAttributes<HTMLElement>) {
    return <section {...props} className={classes('ds-card', className)}>{children}</section>;
}

export function Badge({ tone = 'neutral', className, children, ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
    return <span {...props} className={classes('ds-badge', `ds-badge--${tone}`, className)}>{children}</span>;
}

type FieldProps = { label: ReactNode; hint?: string; error?: string | null; id?: string; required?: boolean };
type ControlAttributes = { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true; required?: boolean };
function Field({ label, hint, error, id, required, children }: FieldProps & { children: (attributes: ControlAttributes) => ReactNode }) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const describedBy = [hint && `${fieldId}-hint`, error && `${fieldId}-error`].filter(Boolean).join(' ') || undefined;
    return <div className="ds-field">
        <label className="ds-label" htmlFor={fieldId}>{label}{required && <span aria-hidden="true"> *</span>}</label>
        {children({ id: fieldId, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined, required })}
        {hint && <p className="ds-helper" id={`${fieldId}-hint`}>{hint}</p>}
        {error && <p className="ds-error" id={`${fieldId}-error`} role="alert">{error}</p>}
    </div>;
}

export function TextField({ label, hint, error, id, required, className, ...props }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
    return <Field {...{label, hint, error, id, required}}>{attrs => <input {...props} {...attrs} className={classes('ds-control', className)} />}</Field>;
}

export function SelectField({ label, hint, error, id, required, className, children, ...props }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
    return <Field {...{label, hint, error, id, required}}>{attrs => <select {...props} {...attrs} className={classes('ds-control', className)}>{children}</select>}</Field>;
}

export function TextareaField({ label, hint, error, id, required, className, ...props }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return <Field {...{label, hint, error, id, required}}>{attrs => <textarea {...props} {...attrs} className={classes('ds-control', className)} />}</Field>;
}

const noticeIcons = { neutral: InformationCircleIcon, brand: InformationCircleIcon, info: InformationCircleIcon, success: CheckCircleIcon, warning: ExclamationTriangleIcon, danger: ExclamationCircleIcon };
export function Notice({ tone = 'info', title, children, className, action }: { tone?: Tone; title?: ReactNode; children: ReactNode; className?: string; action?: ReactNode }) {
    const Icon = noticeIcons[tone];
    return <div className={classes('ds-notice', `ds-notice--${tone}`, className)} role={tone === 'danger' ? 'alert' : 'status'}>
        <Icon className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex-1 min-w-0 break-words">{title && <p className="font-semibold mb-1">{title}</p>}{children}</div>
        {action}
    </div>;
}
export function Toast({ tone, title, children, onClose, closeLabel }: { tone: Tone; title?: ReactNode; children: ReactNode; onClose: () => void; closeLabel: string }) {
    return <Notice tone={tone} title={title} className="ds-toast" action={<IconButton label={closeLabel} onClick={onClose}><XMarkIcon className="h-5 w-5" aria-hidden="true" /></IconButton>}>{children}</Notice>;
}

export function Skeleton({ className }: { className?: string }) {
    return <span aria-hidden="true" className={classes('ds-skeleton', className)} />;
}
export function LoadingState({ label, children, className }: { label: string; children?: ReactNode; className?: string }) {
    return <div className={className} role="status" aria-busy="true">
        <span className="sr-only">{label}</span>
        {children ? <div aria-hidden="true">{children}</div> : <div className="flex items-center justify-center gap-2 text-muted py-6" aria-hidden="true"><span className="ds-spinner" />{label}</div>}
    </div>;
}

export function Dialog({ open, title, children, actions, onClose, closeLabel, wide = false, busy = false }: { open: boolean; title: ReactNode; children: ReactNode; actions?: ReactNode; onClose: () => void; closeLabel: string; wide?: boolean; busy?: boolean }) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    useEffect(() => {
        const element = dialogRef.current;
        if (!element || !open) return;
        const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        if (!element.open) element.showModal();
        return () => {
            if (element.open) element.close();
            if (opener?.isConnected) opener.focus({ preventScroll: true });
        };
    }, [open]);
    if (!open) return null;
    return <dialog ref={dialogRef} aria-labelledby={titleId} className={classes('ds-dialog', wide && 'ds-dialog--wide')} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
        <header className="ds-dialog-header">
            <h2 id={titleId} className="text-xl font-semibold min-w-0 break-words">{title}</h2>
            <IconButton label={closeLabel} variant="secondary" disabled={busy} onClick={onClose}><XMarkIcon className="h-5 w-5" aria-hidden="true" /></IconButton>
        </header>
        <div className="ds-dialog-body">{children}</div>
        {actions && <footer className="ds-dialog-actions">{actions}</footer>}
    </dialog>;
}

export function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel, onConfirm, onClose, busy = false }: { open: boolean; title: string; description: string; confirmLabel: string; cancelLabel: string; onConfirm: () => void; onClose: () => void; busy?: boolean }) {
    return <Dialog open={open} title={title} onClose={onClose} closeLabel={cancelLabel} busy={busy} actions={<><Button variant="secondary" disabled={busy} onClick={onClose}>{cancelLabel}</Button><Button variant="danger" loading={busy} onClick={onConfirm}>{confirmLabel}</Button></>}>
        <p className="text-muted">{description}</p>
    </Dialog>;
}
