export default function Footer() {
  return (
    <footer className="py-8 px-6 border-t border-gray-200 dark:border-slate-800">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-500">
          Built with Next.js and Tailwind CSS
        </p>
        <p className="text-sm text-gray-500">
          Template by{" "}
          <a
            href="https://terminalblank.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            Terminal Blank
          </a>
        </p>
      </div>
    </footer>
  );
}
