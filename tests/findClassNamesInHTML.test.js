const chai = require('chai');
const expect = chai.expect;

const {findClassNamesInHTML} = require('../lib/utils/findAllClassNames');

describe('findClassNamesInHTML function', () => {
    it('Должен найти все имена классов в заданном содержимом HTML', () => {
        const htmlContent = `
            <div class="test-class"></div>
            <span class="another-class test-class"></span>
        `;
        const result = findClassNamesInHTML(htmlContent);
        expect(result).to.deep.equal(['test-class', 'another-class']);
    });

    it('Должен возвращать пустой массив, если имена классов не найдены', () => {
        const htmlContent = '<div></div>';
        const result = findClassNamesInHTML(htmlContent);
        expect(result).to.deep.equal([]);
    });

    it('Должен обрабатывать множественные классы в одном элементе', () => {
        const htmlContent = '<div class="first-class second-class third-class"></div>';
        const result = findClassNamesInHTML(htmlContent);
        expect(result).to.deep.equal(['first-class', 'second-class', 'third-class']);
    });

    it('Должен игнорировать классы внутри комментариев HTML', () => {
        const htmlContent = '<!-- <div class="commented-class"></div> -->';
        const result = findClassNamesInHTML(htmlContent);
        expect(result).to.deep.equal([]);
    });

    it('Должен обрабатывать классы внутри вложенных элементов', () => {
        const htmlContent = `
            <div class="outer-class">
                <span class="inner-class"></span>
            </div>
        `;
        const result = findClassNamesInHTML(htmlContent);
        expect(result).to.deep.equal(['outer-class', 'inner-class']);
    });

    it('Должен игнорировать дубликаты классов', () => {
        const htmlContent = `
            <div class="repeat-class"></div>
            <span class="repeat-class"></span>
        `;
        const result = findClassNamesInHTML(htmlContent);
        expect(result).to.deep.equal(['repeat-class']);
    });

    it('Сохраняет порядок классов из HTML, CSS и JS внутри template', () => {
        const source = `
            <template class="outer">
                <div class="inner"></div>
                <script>document.querySelector('.from-script');</script>
                <style>.from-style { color: red }</style>
            </template>
            <div class="after"></div>
            <noscript><div class="not-parsed"></div></noscript>
        `;
        expect(findClassNamesInHTML(source)).to.deep.equal([
            'outer', 'inner', 'after', 'from-style', 'from-script',
        ]);
    });

});