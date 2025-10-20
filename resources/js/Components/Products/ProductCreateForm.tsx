import { useState, FormEvent } from "react";
import { ProductCreateFormProps, ProductModel } from "./Products.types"; 
import productCreateApi, { ProductPayload } from "../../api/productCreateApi"; 

export default function ProductCreateForm({ onCreate }: ProductCreateFormProps) {

    const [name, setName] = useState("");
    const [price, setPrice] = useState(""); 
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const changePriceHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPrice(event.target.value)
    }

    const changeNameHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
        setName(event.target.value);
    }

    // Converte string "12,34" / "12.34" para price_times_thousand (int)
    const parsePriceToThousand = (txt: string): number | null => {
        const clean = txt.replace(/\s/g, "");
        const normalized = clean.replace(",", ".").replace(/[^0-9.]/g, "");
        if (!normalized) return null;
        const n = Number(normalized);
        if (Number.isNaN(n)) return null;
        return Math.round(n * 1000);
    };
    
    // FUNÇÃO PARA LIDAR COM O ENVIO E CHAMADA DA API (Tarefa 2)
    const onCreateHandler = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMsg(null);
        setSuccessMsg(null);

        // 1. Validação e Preparação
        const priceInThousands = parsePriceToThousand(price);

        if (!name.trim()) {
            return setErrorMsg("O campo Nome é obrigatório.");
        }
        
        if (priceInThousands === null || priceInThousands <= 0) {
            return setErrorMsg("O Preço deve ser um valor numérico positivo.");
        }
        
        const payload: ProductPayload = {
            name: name.trim(),
            price_times_thousand: priceInThousands,
        };

        setIsSubmitting(true);
        
        try {
            // 2. Chamada à API
            const resp = await productCreateApi(payload);

            if ("error" in resp) {
                return setErrorMsg(resp.error);
            }

            // 3. Sucesso: Chama o callback com o novo produto (ProductModel)
            onCreate(resp as ProductModel);
            
            // 4. Feedback e Limpeza
            setName("");
            setPrice("");
            setSuccessMsg(`Produto "${resp.name}" cadastrado com sucesso!`);
            setTimeout(() => setSuccessMsg(null), 4000);

        } catch (err) {
            setErrorMsg("Erro de rede ao cadastrar produto.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="col-12 col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body">
                    <h5 className="card-title mb-3">Cadastrar produto</h5>

                    {errorMsg && (
                        <div className="alert alert-danger py-2">{errorMsg}</div>
                    )}
                    {successMsg && (
                        <div className="alert alert-success py-2">{successMsg}</div>
                    )}

                    <form onSubmit={onCreateHandler} className="vstack gap-3">
                        <div>
                            <label htmlFor="prodName" className="form-label">Nome</label>
                            <input
                                id="prodName"
                                className="form-control"
                                placeholder="Ex.: Teclado Mecânico"
                                value={name}
                                onChange={changeNameHandler}
                                disabled={isSubmitting}
                            />
                        </div>

                        <div>
                            <label htmlFor="prodPrice" className="form-label">Preço</label>
                            <div className="input-group">
                                <span className="input-group-text">R$</span>
                                <input
                                    id="prodPrice"
                                    className="form-control"
                                    placeholder="Ex.: 199,90"
                                    value={price}
                                    onChange={changePriceHandler}
                                    disabled={isSubmitting}
                                />
                            </div>
                            <div className="form-text">
                                Aceita vírgula ou ponto. Ex.: 199,90
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            className="btn btn-primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Cadastrando...
                                </>
                            ) : (
                                <>
                                    <i className="fa-solid fa-plus me-2" aria-hidden="true"></i>
                                    Cadastrar
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}