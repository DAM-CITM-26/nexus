export const NO_EXISTE = 'esa tarea no existe';

export function pedirTarea(tasks, id) {
  const encontrada = tasks.find((t) => String(t.id) === String(id));
  if (!encontrada) {
    return { tarea: null, error: NO_EXISTE };
  }
  return { tarea: encontrada, error: null };
}