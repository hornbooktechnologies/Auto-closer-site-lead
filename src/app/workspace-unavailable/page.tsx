export default function WorkspaceUnavailable() {
  return <main className="grid min-h-screen place-items-center px-5">
    <section className="glass-card max-w-md space-y-4 rounded-2xl border border-zinc-200 p-8 dark:border-zinc-800">
      <h1 className="text-2xl font-semibold">Workspace temporarily unavailable</h1>
      <p>The dashboard couldn’t check your session. Try again when the account service is available.</p>
      <a href="/" className="inline-block rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white">Try again</a>
    </section>
  </main>;
}
