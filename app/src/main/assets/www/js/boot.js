/* Запуск приложения после загрузки всех модулей. */
(function (g) {
  'use strict';
  const AH = g.AH;
  AH.render();
  AH.syncNative();
  if (AH.syncFinesConfig) AH.syncFinesConfig();
  if (AH.pullFines) AH.pullFines(true);
})(window);
