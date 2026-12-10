import {
  ChartNoAxesCombined,
  Layers,
  MessagesSquare,
  PanelsTopLeft,
  Plane,
  Plus,
} from "lucide-react";
import {
  AnimatedSidebar,
  AnimatedSidebarContent,
  AnimatedSidebarGroup,
  AnimatedSidebarGroupLabel,
  AnimatedSidebarHeader,
  AnimatedSidebarMenu,
  AnimatedSidebarMenuButton,
  AnimatedSidebarMenuItem,
} from "../src/vendor/components/motion/animated-sidebar";
export type Page = "Dashboard" | "Chat" | "Travel" | "Components";
export function Nav({
  page,
  onPage,
  onNew,
}: {
  page: Page;
  onPage: (p: Page) => void;
  onNew: () => void;
}) {
  const items = [
    { name: "Dashboard", icon: ChartNoAxesCombined },
    { name: "Chat", icon: MessagesSquare },
    { name: "Travel", icon: Plane },
    { name: "Components", icon: PanelsTopLeft },
  ] as const;
  return (
    <AnimatedSidebar
      ariaLabel="Workspace navigation"
      collapsible="offcanvas"
      panelClassName="h-full bg-background"
    >
      <AnimatedSidebarHeader>
        <div className="flex items-center gap-2 px-2 py-2 font-semibold tracking-tight">
          <Layers size={19} />
          beUI Workspace
        </div>
      </AnimatedSidebarHeader>
      <AnimatedSidebarContent>
        <AnimatedSidebarGroup>
          <AnimatedSidebarGroupLabel>Workspace</AnimatedSidebarGroupLabel>
          <AnimatedSidebarMenu>
            {items.map(({ name, icon: Icon }) => (
              <AnimatedSidebarMenuItem key={name}>
                <AnimatedSidebarMenuButton
                  icon={<Icon size={16} />}
                  isActive={page === name}
                  onSelect={() => onPage(name)}
                >
                  {name}
                </AnimatedSidebarMenuButton>
              </AnimatedSidebarMenuItem>
            ))}
            <AnimatedSidebarMenuItem>
              <AnimatedSidebarMenuButton icon={<Plus size={16} />} onSelect={onNew}>
                New conversation
              </AnimatedSidebarMenuButton>
            </AnimatedSidebarMenuItem>
          </AnimatedSidebarMenu>
        </AnimatedSidebarGroup>
      </AnimatedSidebarContent>
    </AnimatedSidebar>
  );
}
