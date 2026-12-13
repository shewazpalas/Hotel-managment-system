import prisma from "../config/prisma.js";
import permissionsConfig from "../config/permissions.js";

/**
 * Idempotently seeds default RolePermission records if the RolePermission table is empty.
 */
const seedDefaultPermissions = async ({ onlyIfEmpty = true } = {}) => {
    if (onlyIfEmpty) {
        const count = await prisma.rolePermission.count();
        if (count > 0) {
            return { seeded: false, count };
        }
    }

    const entries = [];
    for (const [role, permissions] of Object.entries(permissionsConfig.DEFAULT_ROLE_PERMISSIONS)) {
        for (const permission of permissions) {
            entries.push({ role, permission });
        }
    }

    const result = await prisma.rolePermission.createMany({
        data: entries,
        skipDuplicates: true,
    });

    for (const role of Object.keys(permissionsConfig.DEFAULT_ROLE_PERMISSIONS)) {
        await permissionsConfig.invalidateRolePermissionsCache(role);
    }

    return { seeded: true, count: result.count };
}

if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) {
    seedDefaultPermissions({ onlyIfEmpty: true })
        .then((res) => {
            console.log("[SeedPermissions]", res);
            return prisma.$disconnect();
        })
        .catch(async (err) => {
            console.error("[SeedPermissions] Error:", err);
            await prisma.$disconnect();
            process.exit(1);
        });
}

export default seedDefaultPermissions;
