import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export default async function AdminCustomersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { orders: true },
      },
    },
  });

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <p className="text-sm text-gray-500 mt-1">{users.length} registered customers</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Name
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Email
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Orders
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Joined
              </th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-gray-500">
                  No customers yet.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm border-t border-gray-100">
                    <div className="flex items-center gap-3">
                      {user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.image}
                          alt={user.name ?? "User"}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#4A2942]/10 flex items-center justify-center text-[#4A2942] text-xs font-bold">
                          {(user.name ?? user.email ?? "?")[0].toUpperCase()}
                        </div>
                      )}
                      <span className="font-medium text-gray-900">
                        {user.name ?? "—"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm border-t border-gray-100 text-gray-600">
                    {user.email}
                  </td>
                  <td className="px-4 py-3 text-sm border-t border-gray-100 text-gray-900 font-medium">
                    {user._count.orders}
                  </td>
                  <td className="px-4 py-3 text-sm border-t border-gray-100 text-gray-600">
                    {formatDate(user.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
