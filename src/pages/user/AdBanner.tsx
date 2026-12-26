const AD_SRC = ""; // paste your ad unit's src here

export default function AdBanner() {
  if (!AD_SRC) return null;
  return (
    <div className="space-y-1">
      <p className="text-xs text-neutral-500">Advertisement</p>
      <iframe src={AD_SRC} title="Advertisement" className="h-24 w-full rounded-xl border-0" />
    </div>
  );
}