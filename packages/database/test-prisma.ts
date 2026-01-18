import { prisma } from '@verdict/database';

async function main() {
    console.log('Available models:', Object.keys(prisma).filter(k => !k.startsWith('_')));
    try {
        const count = await (prisma as any).expertProfile.count();
        console.log('ExpertProfile count:', count);
    } catch (e: any) {
        console.error('ExpertProfile failed:', e.message);
    }
}

main();
