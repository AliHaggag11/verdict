import { Resend } from 'resend';

let resend: Resend | null = null;

function getResendClient(): Resend | null {
    if (!process.env.RESEND_API_KEY) {
        return null;
    }
    if (!resend) {
        resend = new Resend(process.env.RESEND_API_KEY);
    }
    return resend;
}

interface EmailOptions {
    to: string;
    subject: string;
    html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions): Promise<boolean> {
    try {
        const client = getResendClient();
        if (!client) {
            console.warn('RESEND_API_KEY not configured, skipping email send');
            return false;
        }

        const from = process.env.EMAIL_FROM || 'onboarding@resend.dev';

        console.log(`Sending email to ${to} from ${from} with subject: ${subject}`);

        const result = await client.emails.send({
            from,
            to,
            subject,
            html,
        });

        if (result.error) {
            console.error('Resend API error:', result.error);
            return false;
        }

        console.log('Email sent successfully:', result.data?.id);
        return true;
    } catch (error) {
        console.error('Failed to send email:', error);
        return false;
    }
}

export async function sendAnalysisCompleteEmail(
    userEmail: string,
    userName: string,
    projectName: string,
    verdictScore: number,
    recommendation: string,
    projectId: string
): Promise<boolean> {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const projectUrl = `${appUrl}/projects/${projectId}`;

    const getScoreColor = (score: number) => {
        if (score >= 80) return '#22c55e'; // green
        if (score >= 70) return '#3b82f6'; // blue
        if (score >= 60) return '#eab308'; // yellow
        if (score >= 50) return '#f97316'; // orange
        return '#ef4444'; // red
    };

    const getGrade = (score: number): string => {
        if (score >= 85) return 'A+';
        if (score >= 80) return 'A';
        if (score >= 75) return 'A-';
        if (score >= 70) return 'B+';
        if (score >= 65) return 'B';
        if (score >= 60) return 'B-';
        if (score >= 55) return 'C+';
        if (score >= 50) return 'C';
        if (score >= 45) return 'C-';
        if (score >= 40) return 'D';
        return 'F';
    };

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Analysis Complete</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9fafb;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                            <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600;">
                                🎯 Analysis Complete
                            </h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 32px;">
                            <p style="margin: 0 0 16px; color: #374151; font-size: 16px;">
                                Hi ${userName},
                            </p>
                            
                            <p style="margin: 0 0 24px; color: #374151; font-size: 16px;">
                                Your AI analysis for <strong>${projectName}</strong> is ready!
                            </p>
                            
                            <!-- Verdict Score -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px; background-color: #f9fafb; border-radius: 8px; padding: 24px;">
                                <tr>
                                    <td align="center">
                                        <div style="font-size: 14px; color: #6b7280; margin-bottom: 8px;">
                                            Verdict Score
                                        </div>
                                        <div style="font-size: 48px; font-weight: 700; color: ${getScoreColor(verdictScore)}; margin-bottom: 4px;">
                                            ${verdictScore}
                                        </div>
                                        <div style="font-size: 18px; color: #6b7280;">
                                            Grade: ${getGrade(verdictScore)}
                                        </div>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Recommendation -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 32px;">
                                <tr>
                                    <td style="padding: 16px; background-color: ${recommendation === 'PROCEED' ? '#dcfce7' : recommendation === 'VALIDATE' ? '#fef3c7' : '#fee2e2'}; border-radius: 8px; border-left: 4px solid ${recommendation === 'PROCEED' ? '#22c55e' : recommendation === 'VALIDATE' ? '#eab308' : '#ef4444'};">
                                        <strong style="color: #1f2937; font-size: 14px;">
                                            Recommendation: ${recommendation}
                                        </strong>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- CTA Button -->
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center">
                                        <a href="${projectUrl}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
                                            View Full Analysis →
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 24px 32px; background-color: #f9fafb; border-top: 1px solid #e5e7eb;">
                            <p style="margin: 0; color: #6b7280; font-size: 14px; text-align: center;">
                                Verdict - Brutally honest AI feedback for your product ideas
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    return sendEmail({
        to: userEmail,
        subject: `✅ Analysis Complete: ${projectName} (Score: ${verdictScore}/100)`,
        html,
    });
}

export async function sendExpertReviewReadyEmail(
    userEmail: string,
    userName: string,
    projectName: string,
    expertName: string,
    projectId: string
): Promise<boolean> {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const projectUrl = `${appUrl}/projects/${projectId}`;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Expert Review Ready</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9fafb;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    <tr>
                        <td style="padding: 32px; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
                            <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600;">
                                ⭐ Expert Review Ready
                            </h1>
                        </td>
                    </tr>
                    
                    <tr>
                        <td style="padding: 32px;">
                            <p style="margin: 0 0 16px; color: #374151; font-size: 16px;">
                                Hi ${userName},
                            </p>
                            
                            <p style="margin: 0 0 24px; color: #374151; font-size: 16px;">
                                <strong>${expertName}</strong> has completed their expert review of <strong>${projectName}</strong>.
                            </p>
                            
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center">
                                        <a href="${projectUrl}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
                                            Read Expert Review →
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <tr>
                        <td style="padding: 24px 32px; background-color: #f9fafb; border-top: 1px solid #e5e7eb;">
                            <p style="margin: 0; color: #6b7280; font-size: 14px; text-align: center;">
                                Verdict - Brutally honest AI feedback for your product ideas
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    return sendEmail({
        to: userEmail,
        subject: `⭐ Expert Review Ready: ${projectName}`,
        html,
    });
}

export async function sendWorkspaceInviteEmail(
    toEmail: string,
    inviterName: string,
    inviterEmail: string,
    workspaceName: string,
    role: 'ADMIN' | 'MEMBER'
): Promise<boolean> {
    const { render } = await import('@react-email/render');
    const { WorkspaceInviteEmail } = await import('../emails/workspace-invite.js');

    // Generate invite link (you can customize this based on your auth flow)
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const inviteLink = `${appUrl}/register?email=${encodeURIComponent(toEmail)}`;

    const html = await render(
        WorkspaceInviteEmail({
            inviterName,
            inviterEmail,
            workspaceName,
            inviteLink,
            role,
        })
    );

    return sendEmail({
        to: toEmail,
        subject: `${inviterName} invited you to join ${workspaceName} on Verdict`,
        html,
    });
}

export async function sendExpertInvitationEmail(
    email: string,
    name: string,
    token: string
): Promise<boolean> {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const setupUrl = `${appUrl}/verify?token=${token}&type=expert`;

    console.log(`[DEBUG] Expert setup link for ${email}: ${setupUrl}`);

    const html = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .button { 
            display: inline-block; 
            padding: 12px 24px; 
            background-color: #7c3aed; 
            color: white; 
            text-decoration: none; 
            border-radius: 6px;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Welcome to Verdict, ${name}!</h1>
        <p>You have been invited to join Verdict as an <strong>Expert</strong>.</p>
        <p>As an expert, you'll be able to review product ideas, provide brutal honesty, and help founders build better products.</p>
        <p>Click the button below to set up your account and password:</p>
        <div style="margin: 30px 0;">
            <a href="${setupUrl}" class="button">Set Up Expert Account</a>
        </div>
        <p>Or copy and paste this link: <br> ${setupUrl}</p>
        <p>This link will expire in 24 hours.</p>
        <hr>
        <p style="font-size: 12px; color: #666;">If you weren't expecting this invitation, you can safely ignore this email.</p>
    </div>
</body>
</html>
    `;

    return sendEmail({
        to: email,
        subject: 'Invitation to join Verdict as an Expert',
        html,
    });
}

export async function sendVerificationEmail(
    email: string,
    name: string,
    token: string
): Promise<boolean> {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const verifyUrl = `${appUrl}/verify?token=${token}`;

    console.log(`[DEBUG] Verification link for ${email}: ${verifyUrl}`);

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verify your email</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9fafb;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    <tr>
                        <td style="padding: 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                            <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600;">
                                Welcome to Verdict
                            </h1>
                        </td>
                    </tr>
                    
                    <tr>
                        <td style="padding: 32px;">
                            <p style="margin: 0 0 16px; color: #374151; font-size: 16px;">
                                Hi ${name},
                            </p>
                            
                            <p style="margin: 0 0 24px; color: #374151; font-size: 16px;">
                                Please verify your email address to complete your registration.
                            </p>
                            
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center">
                                        <a href="${verifyUrl}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
                                            Verify Email Address
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin: 24px 0 0; color: #6b7280; font-size: 14px;">
                                If you didn't create an account, you can safely ignore this email.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    return sendEmail({
        to: email,
        subject: 'Verify your email for Verdict',
        html,
    });
}
