export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-[#E5E7EB] bg-white px-6 py-12 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F8FA] text-[#2F6BFF]">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-base font-bold text-[#14142B]">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-[#6B7280]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
