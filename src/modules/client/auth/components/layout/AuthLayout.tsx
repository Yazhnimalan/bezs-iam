import { PublicNavbar } from "@/modules/client/shared/navbar/PublicNavbar";
import {
  getServerSession,
  type TServerSession,
} from "@/modules/server/auth-provider/auth-server";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export async function AuthLayout({ children }: AuthLayoutProps) {
  const session = await getServerSession();

  return (
    <div className="flex h-screen flex-col bg-background">
      <PublicNavbar session={session} />

      <div className="flex flex-1 min-h-0 flex-col items-center overflow-y-auto p-6 sm:p-10">
        <div className="my-auto w-full">{children}</div>
      </div>
    </div>
  );
}
