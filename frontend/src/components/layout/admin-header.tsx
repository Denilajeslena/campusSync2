import { User } from "lucide-react";

interface AdminHeaderProps {
  title: string;
  breadcrumbs?: string[];
}

export default function AdminHeader({ title, breadcrumbs }: AdminHeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
          {breadcrumbs && (
            <nav className="text-sm text-gray-500 mt-1">
              {breadcrumbs.join(" / ")}
            </nav>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-gray-600" />
          </div>
          <span className="text-sm font-medium text-gray-700">Sarah Chen</span>
        </div>
      </div>
    </header>
  );
}