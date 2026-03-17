import { headers } from 'next/headers'
import Link from 'next/link'

function formatSegment(segment: string) {
  return segment
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export default async function Breadcrumb({ pathname }: { pathname: string }) {
  const segments = pathname.split('/').filter(Boolean)

  const crumbs = [
    { label: 'Home', href: '/' },
    ...segments.map((seg, i) => ({
      label: formatSegment(decodeURIComponent(seg)),
      href: '/' + segments.slice(0, i + 1).join('/'),
    })),
  ]

  return (
    <nav className="pt-4 pb-4" aria-label="Breadcrumb">
      <ol className="flex items-center gap-0 text-sm font-mono">
        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1

          return (
            <li key={crumb.href} className="flex items-center">
              {isLast ? (
                <span className="text-neutral-900 dark:text-neutral-100 font-medium">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="text-neutral-400 dark:text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors duration-150"
                >
                  {crumb.label}
                </Link>
              )}

              {!isLast && (
                <span className="mx-2 text-neutral-300 dark:text-neutral-600 select-none">
                  {'>'}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}