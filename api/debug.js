import fs from 'fs';
import path from 'path';

export default async function handler(request, response) {
    const debugInfo = {
        cwd: process.cwd(),
        nodeModulesExists: fs.existsSync(path.join(process.cwd(), 'node_modules')),
        vercelPostgresExists: fs.existsSync(path.join(process.cwd(), 'node_modules', '@vercel', 'postgres')),
        filesInNodeModules: [],
        env: {
            POSTGRES_URL_SET: !!process.env.POSTGRES_URL // Don't leak the actual value
        }
    };

    try {
        if (debugInfo.nodeModulesExists) {
            // List top-level folders in node_modules to see what's installed
            debugInfo.filesInNodeModules = fs.readdirSync(path.join(process.cwd(), 'node_modules')).filter(f => !f.startsWith('.'));
        }

        // Try to resolve the package
        debugInfo.resolveTest = require.resolve('@vercel/postgres');

    } catch (error) {
        debugInfo.error = error.message;
    }

    return response.status(200).json(debugInfo);
}
