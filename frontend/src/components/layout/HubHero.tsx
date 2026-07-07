interface HubHeroProps {
  title: string
  subtitle?: string
  imageUrl?: string
  children?: React.ReactNode
}

export function HubHero({ title, subtitle, imageUrl, children }: HubHeroProps) {
  return (
    <section className="relative overflow-hidden bg-cynophel-navy text-white">
      {imageUrl ? (
        <>
          <img
            src={imageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-cynophel-navy via-cynophel-navy/90 to-cynophel-navy/70" />
        </>
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(105,216,95,0.18),transparent_50%)]" />
      )}
      <div className="grain absolute inset-0 opacity-30" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl text-balance">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
            {subtitle}
          </p>
        ) : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  )
}
