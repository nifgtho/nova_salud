const pool = require('../config/db-botica');

async function buildSalePayload(payload) {
  const detalles = Array.isArray(payload.detalles) ? payload.detalles : [];
  if (!detalles.length) {
    throw new Error('Debes registrar al menos un detalle de venta.');
  }

  const normalized = detalles.map((item) => ({
    id_producto: Number(item.id_producto),
    cantidad: Number(item.cantidad),
    precio_unitario: Number(item.precio_unitario),
    subtotal: Number(item.cantidad) * Number(item.precio_unitario)
  }));

  const total = normalized.reduce((sum, item) => sum + item.subtotal, 0);
  return { normalized, total };
}

exports.getSales = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT v.id_venta, v.fecha_venta, v.total, v.estado, v.cliente_nombre, v.cliente_documento,
              v.observaciones, u.nombre_completo, u.nombre_usuario,
              COUNT(d.id_detalle) AS total_items
       FROM ventas v
       LEFT JOIN usuarios u ON u.id_usuario = v.id_usuario
       LEFT JOIN detalle_ventas d ON d.id_venta = v.id_venta
       GROUP BY v.id_venta
       ORDER BY v.fecha_venta DESC, v.id_venta DESC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'No se pudieron obtener las ventas.', error: error.message });
  }
};

exports.getSaleById = async (req, res) => {
  try {
    const { id } = req.params;
    const [[sale]] = await pool.query(
      `SELECT v.*, u.nombre_completo, u.nombre_usuario
       FROM ventas v
       LEFT JOIN usuarios u ON u.id_usuario = v.id_usuario
       WHERE v.id_venta = ?`,
      [Number(id)]
    );

    if (!sale) {
      return res.status(404).json({ message: 'Venta no encontrada.' });
    }

    const [details] = await pool.query(
      `SELECT d.*, p.nombre AS producto_nombre
       FROM detalle_ventas d
       LEFT JOIN productos p ON p.id_producto = d.id_producto
       WHERE d.id_venta = ?
       ORDER BY d.id_detalle ASC`,
      [Number(id)]
    );

    res.json({ ...sale, detalles: details });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo obtener la venta.', error: error.message });
  }
};

exports.createSale = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const { id_usuario, cliente_nombre, cliente_documento, fecha_venta, estado, observaciones } = req.body;
    const { normalized, total } = await buildSalePayload(req.body);

    const [result] = await connection.query(
      `INSERT INTO ventas (id_usuario, cliente_nombre, cliente_documento, fecha_venta, total, estado, observaciones)
       VALUES (?, ?, ?, COALESCE(?, NOW()), ?, ?, ?)`,
      [id_usuario ? Number(id_usuario) : null, cliente_nombre || null, cliente_documento || null, fecha_venta || null, total, estado || 'emitida', observaciones || null]
    );

    for (const item of normalized) {
      await connection.query(
        `INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [result.insertId, item.id_producto, item.cantidad, item.precio_unitario, item.subtotal]
      );
      await connection.query(
        'UPDATE productos SET stock_actual = stock_actual - ? WHERE id_producto = ?',
        [item.cantidad, item.id_producto]
      );
    }

    await connection.commit();
    res.status(201).json({ message: 'Venta registrada correctamente.', id_venta: result.insertId });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: error.message || 'No se pudo registrar la venta.', error: error.message });
  } finally {
    connection.release();
  }
};

exports.updateSale = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const { id } = req.params;
    const saleId = Number(id);
    const { id_usuario, cliente_nombre, cliente_documento, fecha_venta, estado, observaciones } = req.body;
    const { normalized, total } = await buildSalePayload(req.body);

    const [currentDetails] = await connection.query(
      'SELECT id_producto, cantidad FROM detalle_ventas WHERE id_venta = ?',
      [saleId]
    );

    for (const item of currentDetails) {
      await connection.query(
        'UPDATE productos SET stock_actual = stock_actual + ? WHERE id_producto = ?',
        [item.cantidad, item.id_producto]
      );
    }

    await connection.query('DELETE FROM detalle_ventas WHERE id_venta = ?', [saleId]);

    const [updateResult] = await connection.query(
      `UPDATE ventas
       SET id_usuario = ?, cliente_nombre = ?, cliente_documento = ?, fecha_venta = COALESCE(?, fecha_venta),
           total = ?, estado = ?, observaciones = ?
       WHERE id_venta = ?`,
      [id_usuario ? Number(id_usuario) : null, cliente_nombre || null, cliente_documento || null, fecha_venta || null, total, estado || 'emitida', observaciones || null, saleId]
    );

    if (!updateResult.affectedRows) {
      throw new Error('Venta no encontrada.');
    }

    for (const item of normalized) {
      await connection.query(
        `INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [saleId, item.id_producto, item.cantidad, item.precio_unitario, item.subtotal]
      );
      await connection.query(
        'UPDATE productos SET stock_actual = stock_actual - ? WHERE id_producto = ?',
        [item.cantidad, item.id_producto]
      );
    }

    await connection.commit();
    res.json({ message: 'Venta actualizada correctamente.' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: error.message || 'No se pudo actualizar la venta.', error: error.message });
  } finally {
    connection.release();
  }
};

exports.deleteSale = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const saleId = Number(req.params.id);
    const [details] = await connection.query('SELECT id_producto, cantidad FROM detalle_ventas WHERE id_venta = ?', [saleId]);
    for (const item of details) {
      await connection.query('UPDATE productos SET stock_actual = stock_actual + ? WHERE id_producto = ?', [item.cantidad, item.id_producto]);
    }
    const [result] = await connection.query('DELETE FROM ventas WHERE id_venta = ?', [saleId]);
    if (!result.affectedRows) {
      throw new Error('Venta no encontrada.');
    }
    await connection.commit();
    res.json({ message: 'Venta eliminada correctamente.' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: error.message || 'No se pudo eliminar la venta.', error: error.message });
  } finally {
    connection.release();
  }
};
