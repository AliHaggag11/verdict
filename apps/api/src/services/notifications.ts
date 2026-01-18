import { prisma } from '@verdict/database';
import { sendEmail } from './email.js';

interface MentionNotification {
    projectId: string;
    commentId: string;
    commentContent: string;
    mentionedUserIds: string[];
    authorId: string;
    section: string;
}

/**
 * Send email notifications to mentioned users
 */
export async function notifyMentionedUsers({
    projectId,
    commentId,
    commentContent,
    mentionedUserIds,
    authorId,
    section,
}: MentionNotification) {
    try {
        // Get project details
        const project = await prisma.project.findUnique({
            where: { id: projectId },
            select: { name: true },
        });

        if (!project) {
            console.error('Project not found for mention notification');
            return;
        }

        // Get author details
        const author = await prisma.user.findUnique({
            where: { id: authorId },
            select: { name: true, email: true },
        });

        if (!author) {
            console.error('Author not found for mention notification');
            return;
        }

        // Get mentioned users
        const mentionedUsers = await prisma.user.findMany({
            where: {
                id: { in: mentionedUserIds },
            },
            select: {
                id: true,
                name: true,
                email: true,
            },
        });

        // Send email to each mentioned user
        for (const user of mentionedUsers) {
            // Don't notify the author if they mentioned themselves
            if (user.id === authorId) continue;

            const emailHtml = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333;">You were mentioned in a comment</h2>
                    <p>Hi ${user.name},</p>
                    <p><strong>${author.name}</strong> mentioned you in a comment on <strong>${project.name}</strong>:</p>
                    
                    <div style="background-color: #f5f5f5; border-left: 4px solid #0066cc; padding: 15px; margin: 20px 0;">
                        <p style="margin: 0; color: #666; font-size: 14px;">
                            ${commentContent}
                        </p>
                    </div>
                    
                    <p>
                        <a href="${process.env.APP_URL}/projects/${projectId}?tab=comments&section=${section}" 
                           style="background-color: #0066cc; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
                            View Comment
                        </a>
                    </p>
                    
                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px;">
                        You're receiving this email because you were mentioned in a comment on Verdict.
                    </p>
                </div>
            `;

            await sendEmail({
                to: user.email,
                subject: `${author.name} mentioned you in ${project.name}`,
                html: emailHtml,
            });

            console.log(`✅ Sent mention notification to ${user.email}`);
        }
    } catch (error) {
        console.error('Error sending mention notifications:', error);
        // Don't throw - we don't want to fail comment creation if email fails
    }
}

/**
 * Extract user IDs from @mentions in text
 * Format: @[User Name](userId)
 */
export function extractMentions(text: string): string[] {
    const mentionRegex = /@\[([^\]]+)\]\(([^)]+)\)/g;
    const mentions: string[] = [];
    let match;

    while ((match = mentionRegex.exec(text)) !== null) {
        const userId = match[2];
        if (userId && !mentions.includes(userId)) {
            mentions.push(userId);
        }
    }

    return mentions;
}

/**
 * Parse @mentions from plain text (e.g., "@username")
 * and convert to user IDs
 */
export async function parseMentionsToUserIds(text: string, workspaceId: string): Promise<string[]> {
    // Extract @username patterns
    const usernameRegex = /@(\w+)/g;
    const usernames: string[] = [];
    let match;

    while ((match = usernameRegex.exec(text)) !== null) {
        const username = match[1];
        if (username && !usernames.includes(username)) {
            usernames.push(username);
        }
    }

    if (usernames.length === 0) return [];

    // Get workspace members
    const members = await prisma.workspaceMember.findMany({
        where: { workspaceId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
    });

    // Match usernames to user IDs
    const userIds: string[] = [];
    for (const username of usernames) {
        const member = members.find((m) => {
            const name = m.user.name.toLowerCase().replace(/\s+/g, '');
            const email = m.user.email.split('@')[0].toLowerCase();
            const searchTerm = username.toLowerCase();
            return name.includes(searchTerm) || email.includes(searchTerm);
        });

        if (member && !userIds.includes(member.user.id)) {
            userIds.push(member.user.id);
        }
    }

    return userIds;
}
