import { HttpError } from '../../core/utils/HttpError.js';
import { isValidText, isMissing, isValidId, parseOptionalId } from '../../core/utils/validation.js';

export const dbErrors = {
  conflicts: {
    fk_assegnazioni_corso: 'Il corso ha assegnazioni collegate e non può essere eliminato: puoi disattivarlo',
  },
  invalidData: {
    fk_corsi_categoria: 'Categoria inesistente',
    chk_corsi_titolo: 'Il titolo è obbligatorio',
    chk_corsi_durata: 'La durata deve essere maggiore di zero',
  },
};

export function validateCourse({ titolo, descrizione, categoriaId, durataOre, obbligatorio }) {
  if (!isValidText(titolo, 150)) throw new HttpError(400, 'Il titolo è obbligatorio (massimo 150 caratteri)');
  if (!isMissing(descrizione) && (typeof descrizione !== 'string' || descrizione.length > 2000)) {
    throw new HttpError(400, 'La descrizione può avere al massimo 2000 caratteri');
  }
  if (!isValidId(categoriaId)) throw new HttpError(400, 'La categoria è obbligatoria');
  if (typeof durataOre !== 'number' || !(Math.round(durataOre * 10) > 0) || durataOre > 9999) {
    throw new HttpError(400, 'La durata deve essere un numero di ore maggiore di zero');
  }
  if (obbligatorio !== undefined && typeof obbligatorio !== 'boolean') {
    throw new HttpError(400, 'Il campo obbligatorio deve essere true o false');
  }
}

export function parseCourseFilters({ categoria, attivo }) {
  if (attivo !== undefined && attivo !== 'true' && attivo !== 'false') {
    throw new HttpError(400, 'Il filtro attivo deve essere true o false');
  }
  return {
    categoryId: parseOptionalId(categoria, 'categoria'),
    active: attivo === undefined ? null : attivo === 'true',
  };
}
