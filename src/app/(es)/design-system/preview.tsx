'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SunIcon, MoonIcon, PlusIcon, CheckIcon } from '@heroicons/react/24/outline';
import { Badge, Button, Card, ConfirmDialog, Dialog, IconButton, LoadingState, Notice, SelectField, Skeleton, TextareaField, TextField, Toast } from '@/components/ui';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { usePageTheme } from '@/app/providers';

const colors = [
    ['canvas', 'Fondo / Canvas', 'rgb(var(--ds-canvas))'],
    ['panel', 'Superficie / Surface', 'rgb(var(--ds-panel))'],
    ['ink', 'Texto / Text', 'rgb(var(--ds-ink))'],
    ['muted', 'Secundario / Muted', 'rgb(var(--ds-muted))'],
    ['brand', 'Marca / Brand', 'rgb(var(--ds-brand))'],
    ['solid', 'Acción / Action', 'rgb(var(--ds-solid))'],
    ['success', 'Éxito / Success', 'rgb(var(--ds-success))'],
    ['warning', 'Advertencia / Warning', 'rgb(var(--ds-warning))'],
    ['danger', 'Error / Error', 'rgb(var(--ds-danger))'],
];

export default function DesignSystemPreview() {
    const theme = usePageTheme();
    const { i18n } = useTranslation();
    const en = i18n.language.startsWith('en');
    const tr = (es: string, english: string) => en ? english : es;
    const [name, setName] = useState('');
    const [kind, setKind] = useState('web');
    const [notes, setNotes] = useState('');
    const [error, setError] = useState(false);
    const [open, setOpen] = useState(false);
    const [confirm, setConfirm] = useState(false);
    const [toast, setToast] = useState<string | null>(null);
    return <div className="min-h-screen bg-canvas text-ink flex flex-col">
        <Header {...theme} />
        <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-10">
            <header className="flex flex-wrap gap-4 items-start justify-between">
                <div className="max-w-2xl">
                    <h1 className="font-heading text-4xl sm:text-5xl font-bold tracking-tight">{tr('Sistema de diseño', 'Design system')}</h1>
                    <p className="mt-3 text-muted text-lg">{tr('Componentes y estados de DieGui DeV. Esta página de referencia no guarda datos ni modifica ningún proyecto.', 'DieGui DeV components and states. This reference page does not save data or modify any project.')}</p>
                </div>
                <Button variant="secondary" onClick={theme.toggleTheme}>{theme.isDark ? <SunIcon className="w-5 h-5" aria-hidden="true"/> : <MoonIcon className="w-5 h-5" aria-hidden="true"/>}{theme.isDark ? tr('Modo claro','Light theme') : tr('Modo oscuro','Dark theme')}</Button>
            </header>
            <section aria-labelledby="palette-title">
                <h2 id="palette-title" className="text-2xl font-semibold mb-4">{tr('Paleta semántica','Semantic palette')}</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">{colors.map(([key, label, value]) => <Card key={key} className="p-3">
                    <div className="h-16 rounded-ds-sm border border-line" style={{backgroundColor: value}} />
                    <p className="text-sm font-medium mt-2">{label.split(' / ')[en ? 1 : 0]}</p><code className="text-xs text-muted break-words">--ds-{key}</code>
                </Card>)}</div>
            </section>
            <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-5 sm:p-6 space-y-4">
                    <h2 className="text-2xl font-semibold">{tr('Tipografía','Typography')}</h2>
                    <div className="font-heading text-4xl font-bold leading-tight">Space Grotesk</div>
                    <p className="text-2xl font-semibold">{tr('Título de sección','Section title')}</p>
                    <p className="text-lg">{tr('Inter para contenido y controles.','Inter for content and controls.')}</p>
                    <p className="text-muted">{tr('Texto de apoyo legible en ambos temas.','Supporting text readable in both themes.')}</p>
                </Card>
                <Card className="p-5 sm:p-6 space-y-4">
                    <h2 className="text-2xl font-semibold">{tr('Botones y estados','Buttons and states')}</h2>
                    <div className="flex flex-wrap gap-2">
                        <Button onClick={() => setToast(tr('Acción de demostración completada.','Demo action completed.'))}>{tr('Principal','Primary')}</Button>
                        <Button variant="secondary" onClick={() => setOpen(true)}>{tr('Secundario','Secondary')}</Button>
                        <Button variant="ghost" onClick={() => setOpen(true)}>{tr('Discreto','Ghost')}</Button>
                        <Button variant="danger" onClick={() => setConfirm(true)}>{tr('Eliminar ejemplo','Delete example')}</Button>
                        <IconButton variant="secondary" label={tr('Agregar ejemplo','Add example')} onClick={() => setOpen(true)}><PlusIcon className="h-5 w-5" aria-hidden="true"/></IconButton>
                        <Button disabled>{tr('Deshabilitado','Disabled')}</Button>
                        <Button loading>{tr('Cargando','Loading')}</Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Badge tone="neutral">{tr('Borrador','Draft')}</Badge>
                        <Badge tone="brand">DieGui DeV</Badge>
                        <Badge tone="success"><CheckIcon className="h-3.5 w-3.5" aria-hidden="true"/>{tr('Publicado','Published')}</Badge>
                        <Badge tone="warning">{tr('Pendiente','Pending')}</Badge>
                        <Badge tone="danger">{tr('Error','Error')}</Badge>
                        <Badge tone="info">{tr('Información','Information')}</Badge>
                    </div>
                </Card>
                <Card className="p-5 sm:p-6 space-y-4">
                    <h2 className="text-2xl font-semibold">{tr('Formulario','Form')}</h2>
                    <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); if (!name.trim()) { setError(true); return; } setError(false); setToast(tr('Formulario de referencia validado. No se guardaron datos.','Reference form validated. No data was saved.')); }}>
                        <TextField name="name" required label={tr('Nombre del proyecto','Project name')} value={name} onChange={e => { setName(e.target.value); setError(false); }} placeholder={tr('Ej. Mi aplicación','E.g. My application')} hint={tr('Solo para probar la interfaz.','For interface testing only.')} error={error ? tr('Escribe un nombre.','Enter a name.') : undefined} />
                        <SelectField name="kind" label={tr('Tipo','Type')} value={kind} onChange={e => setKind(e.target.value)}><option value="web">{tr('Sitio web','Website')}</option><option value="app">{tr('Aplicación','Application')}</option></SelectField>
                        <TextareaField name="notes" label={tr('Notas','Notes')} rows={3} value={notes} onChange={e => setNotes(e.target.value)} />
                        <Button type="submit">{tr('Validar formulario','Validate form')}</Button>
                    </form>
                </Card>
                <Card className="p-5 sm:p-6 space-y-4">
                    <h2 className="text-2xl font-semibold">{tr('Avisos y carga','Notices and loading')}</h2>
                    <Notice tone="success">{tr('Los cambios se han guardado.','Changes saved.')}</Notice>
                    <Notice tone="info">{tr('Puedes continuar editando.','You can continue editing.')}</Notice>
                    <Notice tone="warning">{tr('Revisa los campos pendientes.','Review pending fields.')}</Notice>
                    <Notice tone="danger">{tr('No se pudo completar la operación. Inténtalo nuevamente.','Could not complete the operation. Try again.')}</Notice>
                    <LoadingState label={tr('Ejemplo de carga','Loading example')}><div className="space-y-2"><Skeleton className="h-5 w-2/3"/><Skeleton className="h-4 w-full"/><Skeleton className="h-4 w-1/2"/></div></LoadingState>
                </Card>
            </div>
        </main>
        <Footer />
        <Dialog open={open} title={tr('Vista de detalle','Detail view')} closeLabel={tr('Cerrar','Close')} onClose={() => setOpen(false)} actions={<Button onClick={() => setOpen(false)}>{tr('Entendido','Done')}</Button>}>
            <p className="text-muted">{tr('Diálogo nativo con navegación por teclado, Escape y retorno de foco.','Native dialog with keyboard navigation, Escape and focus restoration.')}</p>
        </Dialog>
        <ConfirmDialog open={confirm} title={tr('¿Eliminar el ejemplo?','Delete the example?')} description={tr('Esta acción de demostración no elimina ningún dato real.','This demo action does not delete any real data.')} confirmLabel={tr('Confirmar','Confirm')} cancelLabel={tr('Cancelar','Cancel')} onClose={() => setConfirm(false)} onConfirm={() => { setConfirm(false); setToast(tr('Confirmación de prueba completada.','Demo confirmation completed.')); }} />
        {toast && <Toast tone="success" onClose={() => setToast(null)} closeLabel={tr('Cerrar aviso','Dismiss notice')}>{toast}</Toast>}
    </div>;
}
