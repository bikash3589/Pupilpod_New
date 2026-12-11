import Link from "next/link";

type PageHeaderProps = {
  title: string;
  currentPage: string;
  section?: { label: string; href: string };
};

export default function PageHeader({ title, currentPage, section }: PageHeaderProps) {
  return (
    <header className="page-header">
      <h1>{title}</h1>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/transport">Transport</Link>
        {section && (
          <>
            <span aria-hidden="true">/</span>
            <Link href={section.href}>{section.label}</Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span aria-current="page">{currentPage}</span>
      </nav>
    </header>
  );
}
