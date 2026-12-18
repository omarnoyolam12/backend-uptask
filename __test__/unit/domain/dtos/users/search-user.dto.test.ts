import { SearchUserDto } from '../../../../../src/domain/dtos/users/search-user.dto';

describe('SearchUserDto', () => {
    it('should detect email search when query includes @', () => {
        const [error, dto] = SearchUserDto.create({
            requesterId: ' req-1 ',
            query: '  OMAR@Example.COM ',
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(SearchUserDto);
        expect(dto).toEqual({
            requesterId: 'req-1',
            query: 'omar@example.com',
            searchBy: 'email',
        });
    });

    it('should detect username search when query does not include @', () => {
        const [error, dto] = SearchUserDto.create({
            requesterId: 'req-1',
            query: '  OMAR_DEV ',
        });

        expect(error).toBeUndefined();
        expect(dto).toEqual({
            requesterId: 'req-1',
            query: 'omar_dev',
            searchBy: 'username',
        });
    });

    it.each([
        ['missing requesterId', { query: 'omar' }, 'El ID del solicitante es requerido'],
        ['missing query', { requesterId: 'req-1' }, 'El término de búsqueda es requerido'],
        [
            'blank query',
            { requesterId: 'req-1', query: '   ' },
            'El término de búsqueda es requerido',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = SearchUserDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
