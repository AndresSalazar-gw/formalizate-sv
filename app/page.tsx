import { Conversacion, ConversacionVacia } from "@/components/forma/Conversacion";
import { SoloCliente } from "@/components/forma/SoloCliente";

export default function Pagina() {
  return (
    <SoloCliente mientras={<ConversacionVacia />}>
      <Conversacion entrada="inicio" />
    </SoloCliente>
  );
}
