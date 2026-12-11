import fs from 'fs';
import path from 'path';

/**
 * Resolve email templates in all runtime layouts:
 * - local dev / ts-node: <root>/src/services/email/templates
 * - compiled dist:        <root>/src/services/email/templates (includeFiles)
 * - colocated dist:       <root>/dist/services/email/templates
 */
const templateDirs = [
  path.join(process.cwd(), 'src', 'services', 'email', 'templates'),
  path.join(process.cwd(), 'dist', 'services', 'email', 'templates'),
  path.join(__dirname, '..', '..', '..', 'src', 'services', 'email', 'templates'),
  path.join(__dirname, '..', '..', 'services', 'email', 'templates'),
];

export const loadEmailTemplate = (
  templateName: string,
  variables: Record<string, string>
): string => {
  const filePath = templateDirs
    .map((dir) => path.join(dir, templateName))
    .find((candidate) => fs.existsSync(candidate));

  if (!filePath) {
    throw new Error(`Email template not found: ${templateName}`);
  }

  let html = fs.readFileSync(filePath, 'utf-8');

  for (const key in variables) {
    const placeholder = new RegExp(`{{${key}}}`, 'g');
    html = html.replace(placeholder, variables[key]);
  }

  return html;
};
