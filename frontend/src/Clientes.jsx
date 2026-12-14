import { Tabla } from './Catalogos'

// [campo, etiqueta, tipo, obligatorio, máximo de letras]
const clientes = {
  nueva: 'Nuevo', cosa: 'cliente', ejemplo: 'Ej. María López',
  campos: [
    ['nombreCompleto', 'Nombre del cliente', 'text', true, 150],
    ['telefono', 'Teléfono', 'tel', false, 25],
    ['correoElectronico', 'Correo electrónico', 'email', false, 254],
  ],
}

export default function Clientes() {
  return (
    <>
      <header className="banner"><h1>Clientes</h1><p>Las personas que traen sus carros al taller.</p></header>
      <Tabla ruta="clientes" config={clientes} />
    </>
  )
}
