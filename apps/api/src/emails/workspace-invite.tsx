import {
    Body,
    Button,
    Container,
    Head,
    Heading,
    Html,
    Img,
    Link,
    Preview,
    Section,
    Text,
} from '@react-email/components';
import * as React from 'react';

interface WorkspaceInviteEmailProps {
    inviterName: string;
    inviterEmail: string;
    workspaceName: string;
    inviteLink: string;
    role: 'ADMIN' | 'MEMBER';
}

export const WorkspaceInviteEmail = ({
    inviterName = 'Sarah Chen',
    inviterEmail = 'sarah@example.com',
    workspaceName = 'My Workspace',
    inviteLink = 'https://verdict.ai/invite/abc123',
    role = 'MEMBER',
}: WorkspaceInviteEmailProps) => {
    const roleDescription = role === 'ADMIN'
        ? 'an Admin - you can manage members and projects'
        : 'a Member - you can view and comment on projects';

    return (
        <Html>
            <Head />
            <Preview>
                {inviterName} invited you to join {workspaceName} on Verdict
            </Preview>
            <Body style={main}>
                <Container style={container}>
                    {/* Header */}
                    <Section style={header}>
                        <Heading style={logo}>🎯 Verdict</Heading>
                        <Text style={tagline}>Brutally honest AI feedback for your product ideas</Text>
                    </Section>

                    {/* Main Content */}
                    <Section style={content}>
                        <Heading style={h1}>You've been invited!</Heading>

                        <Text style={text}>
                            <strong>{inviterName}</strong> ({inviterEmail}) has invited you to join{' '}
                            <strong>{workspaceName}</strong> on Verdict.
                        </Text>

                        <Section style={roleBox}>
                            <Text style={roleTitle}>Your Role</Text>
                            <Text style={roleText}>{roleDescription}</Text>
                        </Section>

                        <Text style={text}>
                            Verdict helps teams validate product ideas with AI-powered analysis. You'll be able to:
                        </Text>

                        <ul style={list}>
                            <li style={listItem}>📊 Analyze product ideas with AI</li>
                            <li style={listItem}>💬 Collaborate with team comments</li>
                            <li style={listItem}>📈 Track project history and changes</li>
                            <li style={listItem}>🎯 Get honest feedback on viability</li>
                        </ul>

                        <Section style={buttonContainer}>
                            <Button style={button} href={inviteLink}>
                                Accept Invitation
                            </Button>
                        </Section>

                        <Text style={smallText}>
                            Or copy and paste this URL into your browser:
                        </Text>
                        <Link href={inviteLink} style={link}>
                            {inviteLink}
                        </Link>
                    </Section>

                    {/* Footer */}
                    <Section style={footer}>
                        <Text style={footerText}>
                            This invitation was sent to you by {inviterName}. If you weren't expecting this email,
                            you can safely ignore it.
                        </Text>
                        <Text style={footerText}>
                            © 2026 Verdict. All rights reserved.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
};

export default WorkspaceInviteEmail;

// Styles
const main = {
    backgroundColor: '#f6f9fc',
    fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
    backgroundColor: '#ffffff',
    margin: '0 auto',
    padding: '20px 0 48px',
    marginBottom: '64px',
    maxWidth: '600px',
};

const header = {
    padding: '32px 48px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '8px 8px 0 0',
};

const logo = {
    color: '#ffffff',
    fontSize: '32px',
    fontWeight: '700',
    margin: '0 0 8px',
    textAlign: 'center' as const,
};

const tagline = {
    color: '#ffffff',
    fontSize: '14px',
    margin: '0',
    textAlign: 'center' as const,
    opacity: 0.9,
};

const content = {
    padding: '48px 48px 32px',
};

const h1 = {
    color: '#1f2937',
    fontSize: '28px',
    fontWeight: '700',
    margin: '0 0 24px',
    textAlign: 'center' as const,
};

const text = {
    color: '#374151',
    fontSize: '16px',
    lineHeight: '24px',
    margin: '0 0 16px',
};

const roleBox = {
    backgroundColor: '#f3f4f6',
    borderLeft: '4px solid #667eea',
    padding: '16px 20px',
    margin: '24px 0',
    borderRadius: '4px',
};

const roleTitle = {
    color: '#667eea',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
    margin: '0 0 8px',
};

const roleText = {
    color: '#1f2937',
    fontSize: '14px',
    margin: '0',
};

const list = {
    margin: '16px 0 24px',
    padding: '0 0 0 20px',
};

const listItem = {
    color: '#374151',
    fontSize: '15px',
    lineHeight: '28px',
    margin: '0 0 8px',
};

const buttonContainer = {
    textAlign: 'center' as const,
    margin: '32px 0',
};

const button = {
    backgroundColor: '#667eea',
    borderRadius: '6px',
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: '600',
    textDecoration: 'none',
    textAlign: 'center' as const,
    display: 'inline-block',
    padding: '14px 32px',
};

const smallText = {
    color: '#6b7280',
    fontSize: '13px',
    lineHeight: '20px',
    margin: '24px 0 8px',
    textAlign: 'center' as const,
};

const link = {
    color: '#667eea',
    fontSize: '13px',
    textDecoration: 'underline',
    wordBreak: 'break-all' as const,
    display: 'block',
    textAlign: 'center' as const,
};

const footer = {
    borderTop: '1px solid #e5e7eb',
    padding: '24px 48px',
    margin: '32px 0 0',
};

const footerText = {
    color: '#6b7280',
    fontSize: '12px',
    lineHeight: '18px',
    margin: '0 0 8px',
    textAlign: 'center' as const,
};
