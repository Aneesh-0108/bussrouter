import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-10">
      <Card className="w-full max-w-md rounded-2xl border-slate-200 bg-white shadow-md">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl font-bold text-slate-900">
            Admin Login
          </CardTitle>
          <p className="text-sm text-slate-500">
            Sign in to review and manage bus requests.
          </p>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  );
}
