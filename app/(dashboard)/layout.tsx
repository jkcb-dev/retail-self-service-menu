import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col md:flex-row">
      <DashboardSidebar />
      <main id="main-content" className="flex-1 overflow-auto p-4 md:p-6">
        {children}
      </main>
    </div>
  );
}
