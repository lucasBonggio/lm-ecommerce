import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { apiError } from "@defaultxd/libs/api-response";
import { prisma } from "@defaultxd/libs/prisma";

const SECRET_ACCESS_KEY = process.env.R2_SECRET_KEY!;
const ACCESS_KEY_ID = process.env.R2_ACCESS_KEY!;
const R2_ENDPOINT = process.env.R2_CDN_URL!;
const BUCKET = process.env.R2_BUCKET_NAME!;
const PUBLIC_URL = process.env.R2_PUBLIC_URL!;

const s3 = new S3Client({
  region: "auto",
  endpoint: R2_ENDPOINT,
  credentials: {
    secretAccessKey: SECRET_ACCESS_KEY,
    accessKeyId: ACCESS_KEY_ID,
  },
});

export const imagenService = {
  async guardar(productoId: number, imagenes: File[]) {
    const producto = await prisma.producto.findUnique({
      where: { id: productoId },
      select: { id: true, nombre: true },
    });

    if (!producto) {
      throw apiError("No se encontró el producto.");
    }

    const ultimaImagen = await prisma.imagenProducto.findFirst({
      where: { productoId },
      orderBy: { posicion: "desc" },
      select: { posicion: true },
    });

    let posicionActual = (ultimaImagen?.posicion ?? 0) + 1;
    const imagenesCreadas = [];

    for (const imagen of imagenes) {
      const extension = imagen.name.split(".").pop() || ".wepb";
      const key = `productos/${productoId}/${crypto.randomUUID()}.${extension}`;

      const buffer = Buffer.from(await imagen.arrayBuffer());

      await s3.send(
        new PutObjectCommand({
          Bucket: BUCKET,
          Key: key,
          ContentType: imagen.type,
          Body: buffer,
        }),
      );

      const imagenNueva = await prisma.imagenProducto.create({
        data: {
          productoId: productoId,
          url: `${PUBLIC_URL}/${BUCKET}/${key}`,
          texto: producto.nombre.toLocaleUpperCase(),
          posicion: posicionActual++,
        },
      });

      imagenesCreadas.push(imagenNueva);
    }
    return imagenesCreadas;
  },

  async eliminar(imagenId: number) {
    const imagen = await prisma.imagenProducto.findUnique({
      where: { id: imagenId },
    });

    if (!imagen) {
      throw apiError("No encontramos la imagen que desea eliminar.");
    }

    const pathName = new URL(imagen.url).pathname.slice(1);
    const key = pathName.startsWith(`${BUCKET}/`)
      ? pathName.slice(BUCKET.length + 1)
      : pathName;

    await s3.send(
      new DeleteObjectCommand({
        Bucket: BUCKET,
        Key: key,
      }),
    );

    await prisma.imagenProducto.delete({
      where: { id: imagenId },
    });
  },
};
