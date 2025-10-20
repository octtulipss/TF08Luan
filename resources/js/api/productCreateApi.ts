
import type { ProductModel } from "../app.types";

/**
 * Tipo de dados exato que o formulário deve enviar para a API.
 * Corresponde aos campos que a rota POST /api/products espera receber.
 */
export type ProductPayload = {
    name: string;
    // O preço deve ser enviado no formato de inteiro (preço * 1000)
    price_times_thousand: number; 
    // Adicione outros campos do formulário aqui se houver
};

/**
 * Envia uma requisição POST para a API para criar um novo produto.
 *
 * @param payload Os dados do novo produto a ser criado.
 * @returns O objeto ProductModel retornado pela API (incluindo ID e datas) em caso de sucesso, 
 * ou um objeto com 'error' em caso de falha.
 */
export default async function productCreateApi(
  payload: ProductPayload
): Promise<{ error: string } | ProductModel> {
  try {
    const response = await fetch(`/api/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      // Converte o objeto JavaScript em uma string JSON para o corpo da requisição
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      // Trata erros da API (como validações ou erros internos 500)
      let errorMessage = `Falha ao criar produto. Status: ${response.status}`;
      try {
        const errorData = await response.json();
        // Tenta usar uma mensagem de erro detalhada retornada pelo backend
        if (errorData && errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (e) {
        // Falha ao ler o corpo como JSON
      }
      return { error: errorMessage };
    }

    // Sucesso: A API deve retornar o novo objeto ProductModel criado
    const newProduct: ProductModel = await response.json();
    return newProduct;
    
  } catch (err) {
    console.error("Erro na requisição POST:", err);
    return { error: "Erro de rede ou na comunicação com a API." };
  }
}