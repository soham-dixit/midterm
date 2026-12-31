import { CountryTable } from "@/components/country-table";
import { Demo } from "@/components/demo";
import { StartOver } from "@/components/start-over";

const LINKS = [
  ["LinkedIn", "https://www.linkedin.com/in/soham-dixit"],
  ["GitHub", "https://github.com/soham-dixit/midterm"],
  ["sohamddixit@gmail.com", "mailto:sohamddixit@gmail.com"],
] as const;

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      <header className="flex items-center justify-between gap-4 border-b border-line py-4">
        <span className="font-heading text-2xl font-bold text-deep">Midterm</span>
        <StartOver />
      </header>

      <main>
        <div className="max-w-2xl py-10 sm:py-14">
          <h1 className="text-4xl sm:text-6xl">Your business changed. Your policy can too.</h1>
          <p className="mt-4 text-lg">
            Cancelling a policy is often one click, but changing one still takes a message or an email. This is a small
            idea for closing that gap.
          </p>
        </div>
        <Demo />
        <CountryTable />
      </main>

      <footer className="mt-16 mb-6 space-y-4 rounded-card bg-deep p-6 text-white">
        <p className="font-semibold">Built by Soham Dixit</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {LINKS.map(([label, href]) => (
            <li key={href}>
              <a href={href} className="underline underline-offset-4 focus-visible:outline-white">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-sm">Sample businesses. Rates and referral rules are made up. Tax rates are simplified.</p>
      </footer>
    </div>
  );
}
