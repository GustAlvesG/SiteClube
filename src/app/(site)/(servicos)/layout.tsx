import { ToastContainer } from "react-toastify";

/** Serviços do sócio dentro do site: cabeçalho, menu e rodapé vêm do layout do site. */
export default function ServicosLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="socio">
      {children}
      <ToastContainer position="bottom-right" autoClose={5000} hideProgressBar closeOnClick pauseOnFocusLoss={false} draggable pauseOnHover={false} theme="light" />
    </div>
  );
}
