import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Migrate existing projects to workspace model
 * Creates a personal workspace for each user and assigns their projects to it
 */
async function migrateToWorkspaces() {
    console.log('🚀 Starting workspace migration...\n');

    try {
        // Get all users
        const users = await prisma.user.findMany({
            include: {
                projects: {
                    where: {
                        workspaceId: null, // Only unmigrated projects
                    },
                },
            },
        });

        console.log(`Found ${users.length} users to migrate\n`);

        for (const user of users) {
            console.log(`\n📦 Migrating user: ${user.name} (${user.email})`);

            // Check if user already has a personal workspace
            let workspace = await prisma.workspace.findFirst({
                where: {
                    ownerId: user.id,
                    name: `${user.name}'s Workspace`,
                },
            });

            if (!workspace) {
                // Create personal workspace
                workspace = await prisma.workspace.create({
                    data: {
                        name: `${user.name}'s Workspace`,
                        ownerId: user.id,
                        members: {
                            create: {
                                userId: user.id,
                                role: 'OWNER',
                            },
                        },
                    },
                });
                console.log(`  ✅ Created workspace: ${workspace.name}`);
            } else {
                console.log(`  ℹ️  Workspace already exists: ${workspace.name}`);
            }

            // Migrate projects to workspace
            if (user.projects.length > 0) {
                const result = await prisma.project.updateMany({
                    where: {
                        userId: user.id,
                        workspaceId: null,
                    },
                    data: {
                        workspaceId: workspace.id,
                    },
                });

                console.log(`  ✅ Migrated ${result.count} project(s) to workspace`);
            } else {
                console.log(`  ℹ️  No projects to migrate`);
            }
        }

        // Verify migration
        console.log('\n\n🔍 Verifying migration...');
        const unmigratedProjects = await prisma.project.count({
            where: { workspaceId: null },
        });

        const totalWorkspaces = await prisma.workspace.count();
        const totalMembers = await prisma.workspaceMember.count();

        console.log(`\n📊 Migration Summary:`);
        console.log(`  - Total workspaces created: ${totalWorkspaces}`);
        console.log(`  - Total workspace members: ${totalMembers}`);
        console.log(`  - Unmigrated projects remaining: ${unmigratedProjects}`);

        if (unmigratedProjects === 0) {
            console.log('\n✅ Migration completed successfully!');
        } else {
            console.log('\n⚠️  Warning: Some projects were not migrated');
        }
    } catch (error) {
        console.error('\n❌ Migration failed:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

/**
 * Rollback migration (for testing purposes)
 * WARNING: This will delete all workspaces and workspace members
 */
async function rollbackMigration() {
    console.log('⚠️  Rolling back workspace migration...\n');

    try {
        // Remove workspace associations from projects
        await prisma.project.updateMany({
            where: { workspaceId: { not: null } },
            data: { workspaceId: null },
        });
        console.log('✅ Removed workspace associations from projects');

        // Delete all workspace members
        await prisma.workspaceMember.deleteMany({});
        console.log('✅ Deleted all workspace members');

        // Delete all workspaces
        await prisma.workspace.deleteMany({});
        console.log('✅ Deleted all workspaces');

        console.log('\n✅ Rollback completed successfully!');
    } catch (error) {
        console.error('\n❌ Rollback failed:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

// Run migration
const command = process.argv[2];

if (command === 'rollback') {
    rollbackMigration();
} else {
    migrateToWorkspaces();
}
