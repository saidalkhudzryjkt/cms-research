import type { FastifyInstance } from "fastify";
import { authController } from "@/controllers/auth.controller.js";
import { articleController } from "@/controllers/article.controller.js";
import { mediaController } from "@/controllers/media.controller.js";
import { portfolioController } from "@/controllers/portfolio.controller.js";
import { statsController } from "@/controllers/stats.controller.js";
import { categoryController } from "@/controllers/category.controller.js";
import { tagController } from "@/controllers/tag.controller.js";
import { userController } from "@/controllers/user.controller.js";
import { researchController } from "@/controllers/research.controller.js";
import { vaultController } from "@/controllers/vault.controller.js";
import { sessionController } from "@/controllers/session.controller.js";
import { auditController } from "@/controllers/audit.controller.js";
import { searchController } from "@/controllers/search.controller.js";
import { passwordResetController } from "@/controllers/passwordReset.controller.js";
import { authorize } from "@/middleware/auth.js";

export async function v1Routes(app: FastifyInstance): Promise<void> {
  app.post("/auth/register", authController.register);
  app.post("/auth/login", authController.login);
  app.post("/auth/refresh", authController.refresh);
  app.post("/auth/logout", authController.logout);
  app.get("/auth/me", { preHandler: [app.authenticate] }, authController.me);

  app.get("/articles", articleController.list);
  app.get("/articles/id/:id", articleController.byId);
  app.get("/articles/:slug", articleController.bySlug);
  app.post(
    "/articles",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    articleController.create,
  );
  app.patch(
    "/articles/:id",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    articleController.update,
  );
  app.delete(
    "/articles/:id",
    { preHandler: [app.authenticate, authorize(["admin"])] },
    articleController.remove,
  );
  app.post(
    "/articles/:id/publish",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    articleController.publish,
  );
  app.post(
    "/articles/:id/unpublish",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    articleController.unpublish,
  );

  app.get("/media", { preHandler: [app.authenticate] }, mediaController.list);
  app.post(
    "/media/upload",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    mediaController.upload,
  );
  app.delete(
    "/media/:id",
    { preHandler: [app.authenticate, authorize(["admin"])] },
    mediaController.remove,
  );

  app.get("/portfolio", portfolioController.list);
  app.get("/portfolio/:slug", portfolioController.bySlug);
  app.post(
    "/portfolio",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    portfolioController.create,
  );
  app.patch(
    "/portfolio/:id",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    portfolioController.update,
  );
  app.delete(
    "/portfolio/:id",
    { preHandler: [app.authenticate, authorize(["admin"])] },
    portfolioController.remove,
  );
  app.get("/stats/dashboard", { preHandler: [app.authenticate] }, statsController.dashboard);
  app.get("/stats/detailed", { preHandler: [app.authenticate, authorize(["admin"])] }, statsController.detailed);

  app.get("/categories", categoryController.list);
  app.post(
    "/categories",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    categoryController.create,
  );
  app.patch(
    "/categories/:id",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    categoryController.update,
  );
  app.delete(
    "/categories/:id",
    { preHandler: [app.authenticate, authorize(["admin"])] },
    categoryController.remove,
  );

  app.get("/tags", tagController.list);
  app.post(
    "/tags",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    tagController.create,
  );
  app.patch(
    "/tags/:id",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    tagController.update,
  );
  app.delete(
    "/tags/:id",
    { preHandler: [app.authenticate, authorize(["admin"])] },
    tagController.remove,
  );

  app.get("/users", { preHandler: [app.authenticate, authorize(["admin"])] }, userController.list);
  app.post("/users", { preHandler: [app.authenticate, authorize(["admin"])] }, userController.create);
  app.patch("/users/:id", { preHandler: [app.authenticate, authorize(["admin"])] }, userController.update);
  app.delete("/users/:id", { preHandler: [app.authenticate, authorize(["admin"])] }, userController.remove);

  // Profile management routes
  app.patch("/profile", { preHandler: [app.authenticate] }, userController.updateProfile);
  app.patch("/profile/password", { preHandler: [app.authenticate] }, userController.updatePassword);

  app.get("/research", researchController.list);
  app.get("/research/:slug", researchController.bySlug);
  app.post(
    "/research",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    researchController.create,
  );
  app.patch(
    "/research/:id",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    researchController.update,
  );
  app.delete(
    "/research/:id",
    { preHandler: [app.authenticate, authorize(["admin"])] },
    researchController.remove,
  );

  app.get("/vault", { preHandler: [app.authenticate] }, vaultController.list);
  app.get("/vault/:slug", { preHandler: [app.authenticate] }, vaultController.bySlug);
  app.post(
    "/vault",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    vaultController.create,
  );
  app.patch(
    "/vault/:id",
    { preHandler: [app.authenticate, authorize(["admin", "editor"])] },
    vaultController.update,
  );
  app.delete(
    "/vault/:id",
    { preHandler: [app.authenticate, authorize(["admin"])] },
    vaultController.remove,
  );

  app.get(
    "/sessions",
    { preHandler: [app.authenticate, authorize(["admin"])] },
    sessionController.list,
  );
  app.post(
    "/sessions/:id/revoke",
    { preHandler: [app.authenticate, authorize(["admin"])] },
    sessionController.revoke,
  );
  app.get(
    "/audit-logs",
    { preHandler: [app.authenticate, authorize(["admin"])] },
    auditController.list,
  );

  // Search endpoints
  app.get("/search", searchController.search);

  // Password reset endpoints
  app.post("/password-reset/forgot", passwordResetController.forgotPassword);
  app.post("/password-reset/reset", passwordResetController.resetPassword);
  app.get("/password-reset/verify", passwordResetController.verifyToken);
}
