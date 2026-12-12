/** Chamadas da trilha de teoria musical. */
import { api } from './api';

export const NIVEIS = { INICIANTE: 'Iniciante', BASICO: 'Básico', INTERMEDIARIO: 'Intermediário' };

export const listarLicoes = () => api.get('/teoria/listarlicoes', { publico: true });
export const abrirLicao = (id) => api.get(`/teoria/abrirlicao/${id}`, { publico: true });
export const responderLicao = (id, respostas) => api.post(`/teoria/responder/${id}`, { respostas });
export const meuProgresso = () => api.get('/teoria/meuprogresso');
