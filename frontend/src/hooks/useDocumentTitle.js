import { useEffect } from 'react';
import { APP_NAME } from '../utils/constants';

function useDocumentTitle(judul) {
  useEffect(() => {
    document.title = judul ? `${judul} — ${APP_NAME}` : APP_NAME;
  }, [judul]);
}

export default useDocumentTitle;
