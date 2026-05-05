exports.fakeProtect = (req, _res, next) => {
  req.user = {
    nombre_usuario: req.headers['x-user'] || 'admin',
    rol: req.headers['x-role'] || 'administrador'
  };
  next();
};
