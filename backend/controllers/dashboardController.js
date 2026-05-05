const pool = require('../config/db-botica');

exports.getSummary = async (_req, res) => {
  try {
    const [[{ totalProductos }]] = await pool.query('SELECT COUNT(*) AS totalProductos FROM productos');
    const [[{ alertasStock }]] = await pool.query('SELECT COUNT(*) AS alertasStock FROM alertas WHERE estado = "activa"');
    const [[{ ventasMes }]] = await pool.query(
      `SELECT COUNT(*) AS ventasMes
       FROM ventas
       WHERE YEAR(fecha_venta) = YEAR(CURDATE())
         AND MONTH(fecha_venta) = MONTH(CURDATE())`
    );
    const [[{ ingresosMes }]] = await pool.query(
      `SELECT COALESCE(SUM(total), 0) AS ingresosMes
       FROM ventas
       WHERE YEAR(fecha_venta) = YEAR(CURDATE())
         AND MONTH(fecha_venta) = MONTH(CURDATE())
         AND estado = 'emitida'`
    );
    const [[{ atencionesPendientes }]] = await pool.query(
      `SELECT COUNT(*) AS atencionesPendientes
       FROM atencion_cliente
       WHERE estado <> 'completado'`
    );

    const [recentSales] = await pool.query(
      `SELECT id_venta, cliente_nombre, fecha_venta, total, estado
       FROM ventas
       ORDER BY fecha_venta DESC, id_venta DESC
       LIMIT 5`
    );

    const [criticalStock] = await pool.query(
      `SELECT id_producto, nombre, stock_actual, stock_minimo
       FROM productos
       WHERE stock_actual <= stock_minimo
       ORDER BY stock_actual ASC, nombre ASC
       LIMIT 5`
    );

    res.json({
      totalProductos,
      alertasStock,
      ventasMes,
      ingresosMes: Number(ingresosMes || 0),
      atencionesPendientes,
      recentSales,
      criticalStock
    });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo obtener el resumen.', error: error.message });
  }
};
