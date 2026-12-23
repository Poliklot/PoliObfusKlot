// utils/findClassNamesInHTML.js

const { parse, serialize } = require('parse5');
const { htmlElements, classAttribute } = require('./htmlElements');
const { findClassNamesInCSS } = require('./findClassNamesInCSS');
const { findClassNamesInJS } = require('./findClassNamesInJS');
const { isValidClassName } = require('./isValidClassName');

/**
 * Находит и возвращает все уникальные имена классов, найденные в HTML-контенте.
 * @param {string} htmlContent - Строка с HTML-контентом.
 * @returns {Array} Массив уникальных имен классов.
 */
const findClassNamesInHTML = (htmlContent) => {
    const classNames = new Set();

    try {
        const styles = [];
        const scripts = [];

        for (const element of htmlElements(parse(htmlContent))) {
            const attribute = classAttribute(element);
            if (attribute) {
                for (const className of attribute.value.split(/\s+/)) {
                    if (isValidClassName(className)) classNames.add(className);
                }
            }

            if (element.tagName === 'style') styles.push(element);
            if (element.tagName === 'script') scripts.push(element);
        }

        for (const style of styles) {
            for (const className of findClassNamesInCSS(serialize(style))) classNames.add(className);
        }

        for (const script of scripts) {
            for (const className of findClassNamesInJS(serialize(script))) classNames.add(className);
        }
    } catch (err) {
        console.error('Ошибка при парсинге HTML контента:', err.message);
    }

    return Array.from(classNames);
};

module.exports = {
    findClassNamesInHTML,
};
