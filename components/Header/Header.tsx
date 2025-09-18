import Link from "next/link";
import { Logo, SearchIcon, CartIcon } from '@/components/icons'


export default function Header() {
  return (
    <header>
      <div className="mx-auto flex justify-between items-center h-16 p-4 md:grid md:grid-cols-3">

        {/* Mobile: Logo on left, Desktop: Logo in center column */}
        <div className="flex justify-start md:justify-center md:col-start-2">
          <Link href="/" className="flex-shrink-0">
            <Logo />
          </Link>
        </div>

        {/* Icons positioned on the right */}
        <div className="flex items-center gap-4 md:col-start-3 md:justify-end">
          <button
            type="button"
            className="w-6 h-6 text-gray-700 hover:text-gray-900 transition-colors duration-200"
            aria-label="Search"
          >
            <SearchIcon className="w-6 h-6" />
          </button>

          <Link
            href="/cart"
            className="text-gray-700 hover:text-gray-900 transition-colors duration-200 mt-[3px]"
            aria-label="Shopping cart"
          >
            <CartIcon className="w-6 h-6" />
          </Link>
        </div>
      </div>
    </header>
  );
}