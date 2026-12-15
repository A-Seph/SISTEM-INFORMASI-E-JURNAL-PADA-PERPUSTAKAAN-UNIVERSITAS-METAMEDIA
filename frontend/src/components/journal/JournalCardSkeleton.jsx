function JournalCardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-navy-900/8 bg-white p-6">
      <div className="flex items-center justify-between">
        <div className="h-5 w-28 animate-pulse rounded-full bg-light-100" />
        <div className="h-4 w-7 animate-pulse rounded bg-light-50" />
      </div>
      <div className="mt-5 space-y-2.5">
        <div className="h-5 w-full animate-pulse rounded bg-light-100/80" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-light-100/80" />
      </div>
      <div className="mt-4 flex gap-3">
        <div className="h-3.5 w-24 animate-pulse rounded bg-light-50" />
        <div className="h-3.5 w-14 animate-pulse rounded bg-light-50" />
      </div>
      <div className="mt-5 flex-1 space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-light-50" />
        <div className="h-3 w-11/12 animate-pulse rounded bg-light-50" />
        <div className="h-3 w-3/4 animate-pulse rounded bg-light-50" />
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-navy-900/8 pt-4">
        <div className="flex gap-1.5">
          <div className="h-5 w-16 animate-pulse rounded-full bg-light-50" />
          <div className="h-5 w-14 animate-pulse rounded-full bg-light-50" />
        </div>
        <div className="h-3 w-12 animate-pulse rounded bg-light-50" />
      </div>
    </div>
  );
}

export default JournalCardSkeleton;
