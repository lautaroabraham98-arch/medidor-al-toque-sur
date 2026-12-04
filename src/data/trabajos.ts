export type Trabajo = {
  imagen: `${string}.webp`;
  descripcion: string;
  localidad: string;
  alt: string;
};

export const trabajos: Trabajo[] = [
  {
    imagen: "/images/trabajos/01-banco-de-medidores.webp",
    descripcion: "Banco de medidores instalado",
    localidad: "Zona Sur, GBA",
    alt: "Banco de medidores eléctricos instalado y ordenado",
  },
  {
    imagen: "/images/trabajos/02-tablero-por-dentro.webp",
    descripcion: "Tablero eléctrico por dentro",
    localidad: "Zona Sur, GBA",
    alt: "Interior de un tablero eléctrico con sus componentes instalados",
  },
  {
    imagen: "/images/trabajos/03-pilar-terminado.webp",
    descripcion: "Pilar de medidor terminado",
    localidad: "Zona Sur, GBA",
    alt: "Pilar de medidor nuevo terminado y listo para la conexión",
  },
  {
    imagen: "/images/trabajos/04-caja-nueva.webp",
    descripcion: "Caja de medidor nueva",
    localidad: "Zona Sur, GBA",
    alt: "Caja nueva para la instalación de un medidor eléctrico",
  },
  {
    imagen: "/images/trabajos/05-pilar-en-construccion.webp",
    descripcion: "Pilar de medidor en construcción",
    localidad: "Zona Sur, GBA",
    alt: "Pilar de medidor eléctrico durante su construcción",
  },
];
