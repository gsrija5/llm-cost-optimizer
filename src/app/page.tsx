import Calculator from "@/components/Calculator";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <h1 className="text-3xl font-bold sm:text-4xl">How much of your LLM bill is avoidable?</h1>
      <p className="mt-3 mb-8 max-w-prose opacity-80">
        Describe what you run today. Get a line-by-line estimate of what cheaper models, prompt caching, batch pricing and
        routing could save. No login.
      </p>
      <Calculator />
    </main>
  );
}
