interface DashboardHeaderProps {
  userName: string
}

export function DashboardHeader({ userName }: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-2 border-b border-border pb-5 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <p className="font-mono text-xs lowercase tracking-widest text-muted-foreground">
            volt workspace
          </p>
          <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-xs font-medium text-primary">
            v2.0
          </span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Welcome back,{" "}
          <span className="font-bold text-primary">
            {userName || "Developer"}
          </span>
        </h1>
      </div>
      <p className="text-sm italic lowercase text-muted-foreground">
        your developer second brain &amp; resource os.
      </p>
    </header>
  )
}
