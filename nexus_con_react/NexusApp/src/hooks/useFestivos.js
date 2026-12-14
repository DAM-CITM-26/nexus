// src/hooks/useFestivos.js
import { useState, useEffect, useCallback } from 'react';
import { obtenerFestivos } from '../data/api';

export function useFestivos(year, regionCode) {
  const [festivos, setFestivos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0);

  // Función que el componente puede llamar para reintentar la carga
  const reintentar = useCallback(() => {
    setIntento((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelado = false;

    async function cargar() {
      setCargando(true);
      setError(null);

      try {
        const lista = await obtenerFestivos(year, regionCode);
        if (!cancelado) {
          setFestivos(lista);
        }
      } catch (err) {
        if (!cancelado) {
          setError(err.message || 'No se pudieron obtener los festivos');
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    }

    cargar();

    return () => {
      cancelado = true;
    };
  }, [year, regionCode, intento]);

  return { festivos, cargando, error, reintentar };
}