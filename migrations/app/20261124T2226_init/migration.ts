#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/4f2bd6c18b5ae65c4a228631d692927d87e510ab0c229a03b037c82b5f2fbf65/contract';
import endContract from '../../snapshots/4f2bd6c18b5ae65c4a228631d692927d87e510ab0c229a03b037c82b5f2fbf65/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Categoria',
        columns: [
          col('activo', 'bool', { notNull: true, codecRef: { codecId: 'pg/bool@1' } }),
          col('creadoEl', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nombre', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'ImagenProducto',
        columns: [
          col('creadoEl', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('posicion', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('productoId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('texto', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('url', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Orden',
        columns: [
          col('costoEnvio', 'numeric', { notNull: true, codecRef: { codecId: 'pg/numeric@1' } }),
          col('direccionCliente', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('estado', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('metodoEnvio', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('nombreCliente', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('numeroOrden', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('telefonoCliente', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('total', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Orden_estado_check_7fa7a554',
            sql`"estado" IN ('PAGO_PENDIENTE', 'PAGADO', 'PREPARANDO', 'LISTO_PARA_ENTREGA', 'CANCELADO', 'DEVUELTO')`,
          ),
          checkExpression(
            'Orden_metodoEnvio_check_1990053a',
            sql`"metodoEnvio" IN ('ENTREGA', 'SIN_ENVIO')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'OrdenItem',
        columns: [
          col('cantidad', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nombreProducto', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ordenId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('precioUnitario', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('productoId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Pago',
        columns: [
          col('estado', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('ordenId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('proveedorId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('provider', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('referencia', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Pago_estado_check_ff51fcf6',
            sql`"estado" IN ('PENDIENTE', 'APROBADO', 'RECHAZADO', 'CANCELADO', 'REINTEGRADO')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Producto',
        columns: [
          col('activo', 'bool', { notNull: true, codecRef: { codecId: 'pg/bool@1' } }),
          col('actualizadoEl', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('categoriaId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('creadoEl', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('descripcion', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('especificaciones', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('garantia', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('marca', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('nombre', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('precio', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('stock', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Categoria',
        constraint: 'Categoria_nombre_key',
        columns: ['nombre'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ImagenProducto',
        constraint: 'ImagenProducto_url_key',
        columns: ['url'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Producto',
        constraint: 'Producto_nombre_key',
        columns: ['nombre'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ImagenProducto',
        index: 'ImagenProducto_productoId_idx_cc0c10f0',
        columns: ['productoId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'OrdenItem',
        index: 'OrdenItem_ordenId_idx_b087098b',
        columns: ['ordenId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'OrdenItem',
        index: 'OrdenItem_productoId_idx_cc0c10f0',
        columns: ['productoId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Pago',
        index: 'Pago_ordenId_idx_b087098b',
        columns: ['ordenId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Producto',
        index: 'Producto_categoriaId_idx_63b46427',
        columns: ['categoriaId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ImagenProducto',
        foreignKey: {
          name: 'ImagenProducto_productoId_fkey',
          columns: ['productoId'],
          references: { schema: 'public', table: 'Producto', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'OrdenItem',
        foreignKey: {
          name: 'OrdenItem_ordenId_fkey',
          columns: ['ordenId'],
          references: { schema: 'public', table: 'Orden', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'OrdenItem',
        foreignKey: {
          name: 'OrdenItem_productoId_fkey',
          columns: ['productoId'],
          references: { schema: 'public', table: 'Producto', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Pago',
        foreignKey: {
          name: 'Pago_ordenId_fkey',
          columns: ['ordenId'],
          references: { schema: 'public', table: 'Orden', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Producto',
        foreignKey: {
          name: 'Producto_categoriaId_fkey',
          columns: ['categoriaId'],
          references: { schema: 'public', table: 'Categoria', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
