// utils/updateHTML.js

const path = require('path');
const fs = require('fs').promises;
const glob = require('glob');
const { parse, serialize } = require('parse5');
const { htmlElements, classAttribute } = require('./utils/htmlElements');

/**
 * Обновляет имена классов в HTML-файлах на основе предоставленных маппингов.
 * @param {Object} config - Конфигурационный объект с параметрами.
 */
async function updateHTML(config) {
    try {
        const mappingsFilePath = path.join(process.cwd(), './classMappings.json');
        const mappings = JSON.parse(await fs.readFile(mappingsFilePath, 'utf-8'));

        // Получаем список файлов для обработки
        const patterns = config.directories.map(dir => path.join(dir, '**/*.{html,htm}'));
        const files = patterns.flatMap(pattern => glob.sync(pattern, { nodir: true }));

        const excludeFiles = config.exclude || [];

        for (const file of files) {
            if (excludeFiles.includes(path.basename(file))) {
                continue;
            }

            try {
                const htmlContent = await fs.readFile(file, 'utf-8');
                const document = parse(htmlContent);

                for (const element of htmlElements(document)) {
                    const attribute = classAttribute(element);
                    if (!attribute) continue;

                    attribute.value = attribute.value.split(/\s+/)
                        .map(className => Object.hasOwn(mappings, className) ? mappings[className] : className)
                        .join(' ');
                }

                await fs.writeFile(file, serialize(document), 'utf-8');
            } catch (err) {
                console.error(`Ошибка при обработке файла ${file}:`, err.message);
            }
        }
    } catch (err) {
        console.error('Ошибка при обновлении HTML:', err.message);
    }
}

module.exports = { updateHTML };
