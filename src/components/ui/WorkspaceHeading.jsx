export default function WorkspaceHeading({ title, subtitle, actions }) {
    return <header className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5 sm:mb-8">
        <div className="min-w-0">
            <h1 className="break-words font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex w-full flex-wrap gap-2 sm:w-auto">{actions}</div>}
    </header>;
}
