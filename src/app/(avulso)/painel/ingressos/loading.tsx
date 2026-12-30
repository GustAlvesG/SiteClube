import PainelCasca from "@/socio/components/Painel/PainelCasca";
import EsqueletoDoEvento from "@/socio/components/Painel/Esqueleto";

/** Primeira abertura do painel: a casca sem abas e o esqueleto. */
export default function CarregandoPainelIngressos() {
    return (
        <PainelCasca>
            <EsqueletoDoEvento />
        </PainelCasca>
    );
}
