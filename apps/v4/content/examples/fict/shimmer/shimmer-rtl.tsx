export default function ShimmerRtl() {
  return (
    <div class="mx-auto grid w-full max-w-lg gap-6 text-center text-sm text-muted-foreground sm:grid-cols-2">
      <div class="grid gap-3">
        <p class="shimmer" dir="ltr" lang="en">Generating response…</p>
        <code class="text-xs" dir="ltr">dir="ltr"</code>
      </div>
      <div class="grid gap-3">
        <p class="shimmer" dir="rtl" lang="ar">جارٍ إنشاء الرد…</p>
        <code class="text-xs" dir="ltr">dir="rtl"</code>
      </div>
    </div>
  )
}
