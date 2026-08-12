export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-md border border-edge bg-surface" />
        ))}
      </div>
      <div className="h-64 rounded-md border border-edge bg-surface" />
      <div className="h-40 rounded-md border border-edge bg-surface" />
    </div>
  )
}