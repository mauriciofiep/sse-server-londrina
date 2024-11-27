import LogoutButton from '~/components/auth/LogoutButton';
import { SidebarProvider, SidebarTrigger } from "@/components/ui"
import { AppSidebar } from "@/components/app-sidebar"
import MapWrapper from "@/components/map/map-wrapper"

export default function AdminPage({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main>
        <SidebarTrigger />
        {children}
      </main>
      <MapWrapper />
      <LogoutButton />
    </SidebarProvider>

  )
}
