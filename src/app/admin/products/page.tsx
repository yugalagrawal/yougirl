import { prisma } from "@/lib/prisma";
import { getProductImageUrl } from "@/lib/cloudinary";
import Link from "next/link";
import Image from "next/image";
import DeleteProductButton from "./_components/DeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true } },
      images: {
        where: { isPrimary: true },
        take: 1,
      },
    },
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500 mt-1">{products.length} products total</p>
        </div>
        <Link
          href="/admin/products/new"
          className="bg-[#4A2942] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#4A2942]/90 transition-colors"
        >
          + Add New Product
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Image
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Name
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Category
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Price
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Stock
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Status
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-500">
                  No products yet.
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const primaryImage = product.images[0];
                const imageUrl = primaryImage
                  ? getProductImageUrl(primaryImage.cloudinaryId, { width: 96, height: 96 })
                  : null;

                return (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 border-t border-gray-100">
                      {imageUrl ? (
                        <div className="relative w-12 h-12 rounded-md overflow-hidden bg-gray-100">
                          <Image
                            src={imageUrl}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center text-gray-400 text-xs">
                          No img
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-100">
                      <div className="font-medium text-gray-900">{product.name}</div>
                      <div className="text-xs text-gray-400 font-mono">{product.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-100 text-gray-600">
                      {product.category.name}
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-100 text-gray-900">
                      ₹{Number(product.price).toFixed(2)}
                      {product.compareAtPrice && (
                        <div className="text-xs text-gray-400 line-through">
                          ₹{Number(product.compareAtPrice).toFixed(2)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-100 text-gray-600">
                      {product.stock}
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-100">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          product.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                      {product.isFeatured && (
                        <span className="ml-1.5 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-[#4A2942]/10 text-[#4A2942]">
                          Featured
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm border-t border-gray-100">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="text-[#4A2942] hover:text-[#4A2942]/70 font-medium transition-colors"
                        >
                          Edit
                        </Link>
                        <DeleteProductButton
                          productId={product.id}
                          productName={product.name}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
