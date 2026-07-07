interface PageHeaderProps {
  title: string
  subtitle?: string
  soft?: boolean
}

export function PageHeader({ title, subtitle, soft = false }: PageHeaderProps) {
  if (soft) {
    return (
      <div className="border-b border-cynophel-navy/6 bg-cynophel-surface">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-semibold tracking-tight text-cynophel-navy sm:text-4xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-cynophel-muted">{subtitle}</p>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden bg-cynophel-navy text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_0%,rgba(105,216,95,0.15),transparent_45%)]" />
      <div className="grain absolute inset-0 opacity-25" />
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle ? (
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/80">{subtitle}</p>
        ) : null}
      </div>
    </div>
  )
}
