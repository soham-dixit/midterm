import { CountryTable } from "@/components/country-table";
import { Demo } from "@/components/demo";
import { StartOver } from "@/components/start-over";

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      <header className="flex items-center justify-between gap-4 border-b border-line py-4">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-heading text-2xl font-bold text-deep">Midterm</span>
          <span className="text-sm text-purple">Unofficial demo for Insify</span>
        </div>
        <StartOver />
      </header>

      <main>
        <div className="max-w-2xl py-10 sm:py-14">
          <h1 className="text-4xl sm:text-6xl">Your business changed. Your policy can too.</h1>
          <p className="mt-4 text-lg">
            At Insify you can cancel online, but changes go through WhatsApp or email. This is a small idea for closing
            that gap.
          </p>
        </div>
        <Demo />
        <CountryTable />
      </main>

      <footer className="mt-16 border-t border-line py-8 text-sm">
        Sample businesses. Rates and referral rules are made up. Tax rates are simplified.
      </footer>
    </div>
  );
}
