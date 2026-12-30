import { Shield } from "@/components/Shield";

/** Marca na tela de login. */
export const Logo = () => (
  <div className="cf-logo">
    <Shield className="cf-shield" />
    <span><strong>Clube dos Funcionários</strong><small>Painel do site</small></span>
  </div>
);
/** Marca no topo do painel. */
export const Marca = () => <Shield className="cf-shield cf-shield--small" />;
