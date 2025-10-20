/**
 * Define a estrutura de um produto, conforme retornado pela API.
 * * ✅ INCLUÍDO: 'updated_at' para resolver o erro de tipagem.
 */
export type ProductModel = {
    id: number;
    name: string;
    price_times_thousand: number; 
    created_at: Date;
    updated_at: Date; // <--- AGORA INCLUÍDO
    // Outros campos...
};

/**
 * Define a estrutura de resposta da API de listagem (ex: GET /api/products).
 * As propriedades 'next' e 'count' foram adicionadas com base em erros anteriores,
 * e 'total' foi removido, pois o seu tipo não o exige.
 */
export type ListApi<T> = {
    rows: T[];
    // Propriedades de paginação inferidas:
    limit: number;
    offset: number;
    next: string | null; 
    count: number;
};

/**
 * Define as propriedades (props) do componente ProductCreateForm.
 */
export type ProductCreateFormProps = {
    // O tipo de ProductModel agora está sincronizado para evitar o erro 2322.
    onCreate: (newProduct: ProductModel) => void;
}