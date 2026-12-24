export const DashboardSkeleton = () => (
  <div className="my-5 space-y-6 animate-pulse" aria-busy="true" aria-label="Loading dashboard">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((item) => (
        <div key={item} className="card flex items-center gap-5">
          <div className="w-14 h-14 rounded-full bg-[var(--surface-subtle)] shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-3 w-24 rounded bg-[var(--surface-subtle)]" />
            <div className="h-6 w-32 rounded bg-[var(--surface-subtle)]" />
          </div>
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[1, 2, 3, 4].map((card) => (
        <div key={card} className="card h-80 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <div className="h-5 w-40 rounded bg-[var(--surface-subtle)]" />
            <div className="h-7 w-20 rounded-lg bg-[var(--surface-subtle)]" />
          </div>
          <div className="space-y-3 mt-4 flex-1">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-12 rounded-lg bg-[var(--surface-subtle)]" />
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const TransactionPageSkeleton = () => (
  <div className="my-5 space-y-6 animate-pulse" aria-busy="true" aria-label="Loading transactions">
    <div className="card h-96 flex flex-col justify-between">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <div className="h-5 w-36 rounded bg-[var(--surface-subtle)]" />
          <div className="h-3 w-64 rounded bg-[var(--surface-subtle)]" />
        </div>
        <div className="h-9 w-28 rounded-lg bg-[var(--surface-subtle)]" />
      </div>
      <div className="h-64 rounded-xl bg-[var(--surface-subtle)] mt-6" />
    </div>

    <div className="card space-y-4">
      <div className="flex justify-between items-center">
        <div className="h-5 w-40 rounded bg-[var(--surface-subtle)]" />
        <div className="h-8 w-24 rounded-lg bg-[var(--surface-subtle)]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="h-16 rounded-xl bg-[var(--surface-subtle)]" />
        ))}
      </div>
    </div>
  </div>
);
