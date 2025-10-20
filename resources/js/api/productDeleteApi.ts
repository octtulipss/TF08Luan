/**
 * Envia uma requisição DELETE para a API para excluir um produto.
 *
 * @param id O ID do produto a ser excluído (parte da URL: /api/products/:id).
 * @returns Um objeto vazio ({}) em caso de sucesso (status 200, 204),
 * ou um objeto com 'error' em caso de falha.
 */
export default async function productDeleteApi(
  id: number
): Promise<{ error: string } | {}> {
  try {
    const response = await fetch(`/api/products/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      // Tenta ler o corpo da resposta para erros mais detalhados, se houver
      let errorMessage = `Falha ao excluir produto. Status: ${response.status}`;
      try {
        const errorData = await response.json();
        // Assume que a API retorna uma mensagem de erro no campo 'message'
        if (errorData && errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (e) {
        // Ignora erros ao tentar ler o JSON, usa a mensagem padrão
      }
      return { error: errorMessage };
    }

    // Se o status for OK (200-299), retorna sucesso. 
    // Em DELETE, o backend geralmente retorna 204 No Content ou 200 OK com corpo vazio.
    return {};
    
  } catch (err) {
    console.error("Erro na requisição DELETE:", err);
    return { error: "Erro de rede ou na comunicação com a API." };
  }
}