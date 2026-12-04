export type Resena = {
  nombre: string;
  localidad: string;
  texto: string;
  estrellas: number;
  fecha: string;
};

// Ejemplo de formato para cargar una reseña real y autorizada:
// { nombre: "Nombre del cliente", localidad: "Localidad", texto: "Reseña autorizada", estrellas: 5, fecha: "AAAA-MM-DD" }
export const resenas: Resena[] = [];

export const googleReviewsUrl = "";
