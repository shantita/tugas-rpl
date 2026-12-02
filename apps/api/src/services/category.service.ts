import { prisma } from "../config/prisma";
import { HttpException } from "../middlewares/error.middleware";

export class CategoryService {
  static IsCategoryAccessibleToUser(
    category: { UserId: number | null } | null,
    userId: number
  ): boolean {
    if (!category) {
      return false;
    }
    return category.UserId === null || category.UserId === userId;
  }

  static async FindAccessibleCategory(categoryId: number, userId: number) {
    const category = await prisma.category.findFirst({
      where: {
        Id: categoryId,
        OR: [{ UserId: null }, { UserId: userId }],
      },
    });

    if (!this.IsCategoryAccessibleToUser(category, userId)) {
      throw new HttpException(400, "Kategori yang dipilih tidak valid");
    }

    return category!;
  }
}
