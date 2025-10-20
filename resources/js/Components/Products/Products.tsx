import { useEffect, useState, useCallback } from "react";
// Assumindo a importação dos tipos de um arquivo central, ou de Products.types.ts
import type { ListApi, ProductModel } from "../../app.types"; 
import productListApi from "../../api/productListApi";
import productDeleteApi from "../../api/productDeleteApi"; 
import ProductCreateForm from "./ProductCreateForm";

export default function ProductsTwoCols() {
  const [data, setData] = useState<ListApi<ProductModel> | "error">();
  const [isDeleting, setIsDeleting] = useState<number | null>(null);
  const [deletionError, setDeletionError] = useState<string | null>(null);

  // Função para carregar a lista de produtos
  const fetchProducts = async () => {
    const resp = await productListApi();
    if ("error" in resp) return setData("error");
    setData(resp);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // FUNÇÃO PARA EXCLUIR um produto (Tarefa 1)
  const handleDeleteProduct = useCallback(async (id: number) => {
    if (!data || data === "error" || isDeleting !== null) return;

    setDeletionError(null);
    setIsDeleting(id);

    try {
      const resp = await productDeleteApi(id);

      if ("error" in resp) {
        setDeletionError(`Não foi possível excluir o produto #${id}: ${resp.error}`);
        return;
      }

      // Atualiza o estado: Remove o produto excluído da lista local
      setData((currentData) => {
        if (!currentData || currentData === "error") return currentData;

        const updatedRows = currentData.rows.filter((p) => p.id !== id);

        return {
          ...currentData,
          rows: updatedRows,
 
        };
      });
    } finally {
      setIsDeleting(null);
    }
  }, [data, isDeleting]);

// FUNÇÃO PARA ADICIONAR um produto recém-criado (Callback da Tarefa 2)
const handleProductCreated = useCallback((newProduct: ProductModel) => {
  setData((currentData) => {
    if (!currentData || currentData === "error") {

      return {
        rows: [newProduct],
        next: null,   
        count: 1, 
      } as ListApi<ProductModel>;
    }

    // Adiciona o novo produto ao topo da lista
    const updatedRows = [newProduct, ...currentData.rows];

    return {
      ...currentData,
      rows: updatedRows,

    };
  });
}, []);

  // Funções de formatação (mantidas)
  const formatPrice = (ptt: number) =>
    (ptt / 1000).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const formatDate = (d: Date) =>
    new Date(d).toLocaleDateString("pt-BR", { year: "numeric", month: "2-digit", day: "2-digit" });

  if (!data) {
    return (
      <div className="alert alert-light border d-flex align-items-center gap-2">
        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
        Carregando produtos...
      </div>
    );
  }

  if (data === "error") {
    return <div className="alert alert-warning">Erro na API ao carregar produtos.</div>;
  }

  return (
    <div className="row g-4">
      {/* Passando o callback para o formulário (onCreate no ProductCreateForm) */}
      <ProductCreateForm onCreate={handleProductCreated} />

      <div className="col-12 col-lg-8">
        {deletionError && (
          <div className="alert alert-danger mb-4">
            {deletionError}
          </div>
        )}
        
        {data.rows.length === 0 ? (
          <div className="alert alert-warning">Nenhum produto encontrado.</div>
        ) : (
          <div className="row row-cols-1 row-cols-md-2 g-4">
            {data.rows.map((p) => (
              <div key={p.id} className="col">
                <div className="card h-100 border-0 shadow-sm rounded-4">
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h6 className="card-title mb-0 fw-semibold">{p.name}</h6>
                      <span className="badge text-bg-light border">
                        {formatPrice(p.price_times_thousand)}
                      </span>
                    </div>

                    <p className="card-text text-muted small mt-2 mb-0">
                      <i className="fa-regular fa-clock me-1" aria-hidden="true"></i>
                      Cadastrado em {formatDate(p.created_at)}
                    </p>
                  </div>

                  <div className="card-footer bg-white border-0 pt-0">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="badge rounded-pill text-bg-primary">#{p.id}</span>
                      
                      {/* Botão de Exclusão com lógica */}
                      <button 
                        type="button" 
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteProduct(p.id)}
                        disabled={isDeleting === p.id}
                      >
                        {isDeleting === p.id ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                            Excluindo...
                          </>
                        ) : (
                          "Excluir"
                        )}
                      </button>
                      
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}