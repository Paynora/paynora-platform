export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-cyan-400" />
        <span className="text-sm text-white/60">Loading...</span>
      </div>
    </div>
  );
}
