import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function getFormString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function assertAdminKey(adminKey: string) {
  if (!process.env.ADMIN_SECRET || adminKey !== process.env.ADMIN_SECRET) {
    redirect("/admin");
  }
}

async function approveRequest(formData: FormData) {
  "use server";

  const id = getFormString(formData, "id");
  const adminKey = getFormString(formData, "key");

  assertAdminKey(adminKey);

  await prisma.$transaction(async (tx) => {
    const busRequest = await tx.request.findUnique({
      where: { id },
    });

    if (!busRequest) {
      return;
    }

    await tx.bus.create({
      data: {
        name: busRequest.name,
        route: busRequest.route,
        timings: busRequest.timings,
      },
    });

    await tx.request.delete({
      where: { id },
    });
  });

  revalidatePath("/admin");
}

async function rejectRequest(formData: FormData) {
  "use server";

  const id = getFormString(formData, "id");
  const adminKey = getFormString(formData, "key");

  assertAdminKey(adminKey);

  await prisma.request.delete({
    where: { id },
  });

  revalidatePath("/admin");
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const params = await searchParams;
  const isAuthorized = params.key === process.env.ADMIN_SECRET;

  if (!isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <h1 className="text-2xl font-semibold text-red-500">
          Unauthorized Access
        </h1>
      </div>
    );
  }

  // Fetch pending requests directly from DB since it's a Server Component
  const requests = await prisma.request.findMany({
    where: {
      status: "pending",
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const parseTimings = (timingsStr: string) => {
    try {
      const parsed = JSON.parse(timingsStr);
      if (Array.isArray(parsed)) {
        return parsed.join(", ");
      }
      return String(parsed);
    } catch {
      return timingsStr;
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Admin Moderation Panel</h1>
          <p className="mt-2 text-slate-600">Review and manage pending bus requests</p>
        </div>

        {requests.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-16 text-center shadow-sm rounded-xl border-slate-200">
            <p className="text-lg font-medium text-slate-600">No pending requests</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <Card key={req.id} className="rounded-xl shadow-sm border-slate-200 overflow-hidden bg-white">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-slate-900">{req.name}</h2>
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
                      {req.status === "pending" ? "Pending" : req.status}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 pb-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <p className="text-sm font-medium text-slate-500 mb-1">Route</p>
                      <p className="text-slate-900 font-medium">{req.route}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500 mb-1">Timings</p>
                      <p className="text-slate-900">{parseTimings(req.timings)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500 mb-1">Submitted</p>
                      <p className="text-slate-900">{formatDate(req.createdAt)}</p>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-slate-50/50 border-t border-slate-100 pt-4 pb-4 flex items-center gap-3">
                  <form action={approveRequest}>
                    <input type="hidden" name="id" value={req.id} />
                    <input type="hidden" name="key" value={params.key} />
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-6">
                      Approve
                    </Button>
                  </form>
                  <form action={rejectRequest}>
                    <input type="hidden" name="id" value={req.id} />
                    <input type="hidden" name="key" value={params.key} />
                    <Button
                      className="bg-transparent border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 font-medium rounded-lg px-6"
                    >
                      Reject
                    </Button>
                  </form>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
