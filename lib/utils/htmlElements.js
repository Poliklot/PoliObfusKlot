// Walk the parsed document in order, including each template's inert content.
function* htmlElements(document) {
    const pending = [document];
    while (pending.length > 0) {
        const node = pending.pop();
        if (node.tagName) yield node;

        const children = (node.content ?? node).childNodes ?? [];
        for (let index = children.length - 1; index >= 0; index--) {
            pending.push(children[index]);
        }
    }
}

function classAttribute(element) {
    return element.attrs.find(attribute => attribute.name === 'class' && !attribute.namespace);
}

module.exports = { htmlElements, classAttribute };
