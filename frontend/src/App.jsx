import { Suspense } from 'react';
import ScrollToTop from './components/common/ScrollToTop';
import Spinner from './components/common/Spinner';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense
        fallback={
          <div className="container-page py-24">
            <Spinner label="Menyiapkan pembaca jurnal…" />
          </div>
        }
      >
        <AppRoutes />
      </Suspense>
    </>
  );
}

export default App;
