import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname, '..');
const PROJECTS_DIR = path.resolve(ROOT_DIR, 'projects');

async function cloneProject() {
    const args = process.argv.slice(2);
    if (args.length < 4) {
        console.error('Usage: node clone-project.js <project-name> <project-id> <admin-email> <admin-password>');
        process.exit(1);
    }

    const [projectName, projectId, adminEmail, adminPassword] = args;
    const targetDir = path.resolve(PROJECTS_DIR, projectId);

    if (fs.existsSync(targetDir)) {
        console.error(`Error: Project directory ${projectId} already exists.`);
        process.exit(1);
    }

    console.log(`🚀 Generating project: ${projectName} (${projectId})...`);

    // 1. Create target directory
    fs.mkdirSync(targetDir, { recursive: true });

    // 2. Define files/folders to copy from root (Template)
    const itemsToCopy = [
        'src',
        'public',
        'index.html',
        'package.json',
        'vite.config.ts',
        'tsconfig.json',
        'tsconfig.app.json',
        'tsconfig.node.json',
        'tailwind.config.ts',
        'postcss.config.js',
        'components.json'
    ];

    for (const item of itemsToCopy) {
        const srcPath = path.resolve(ROOT_DIR, item);
        const destPath = path.resolve(targetDir, item);

        if (fs.existsSync(srcPath)) {
            console.log(`   Copying ${item}...`);
            fs.cpSync(srcPath, destPath, { recursive: true });
        }
    }

    // 3. Customize index.html
    const indexPath = path.resolve(targetDir, 'index.html');
    if (fs.existsSync(indexPath)) {
        let indexContent = fs.readFileSync(indexPath, 'utf-8');
        indexContent = indexContent.replace(/<title>.*<\/title>/, `<title>${projectName} - RehabPro</title>`);
        fs.writeFileSync(indexPath, indexContent);
    }

    // 4. Create local .env with project-specific settings
    // Note: These should ideally be the NEW Supabase project keys
    // For now we copy the current ones but the user can update them
    const envPath = path.resolve(ROOT_DIR, '.env');
    const targetEnvPath = path.resolve(targetDir, '.env');
    if (fs.existsSync(envPath)) {
        let envContent = fs.readFileSync(envPath, 'utf-8');
        // We can add logic to update VITE_SUPABASE_URL here if we have it
        fs.writeFileSync(targetEnvPath, envContent);
    }

    // 5. Seed initial admin user
    // We'll create a special initialization file that App.tsx or Layout.tsx can check
    const seedPath = path.resolve(targetDir, 'src/lib/seed-data.json');
    const seedData = {
        adminEmail,
        adminPassword,
        projectName,
        generatedAt: new Date().toISOString()
    };
    fs.writeFileSync(seedPath, JSON.stringify(seedData, null, 2));

    console.log(`\n✅ Project ${projectName} generated successfully!`);
    console.log(`📂 Location: ${targetDir}`);
    console.log(`🔑 Admin: ${adminEmail} / ${adminPassword}`);
}

cloneProject().catch(err => {
    console.error('❌ Generation failed:', err);
    process.exit(1);
});
