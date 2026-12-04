import { Route, Routes, useNavigate } from "react-router";
import { useShopMatchApi } from "./hooks/useShopMatchApi";
import Dashboard from "./pages/Dashboard";
import Catalog from "./pages/Catalog";
import QuizBuilder from "./pages/QuizBuilder";

export default function ShopMatchApp({
  shop,
  backendUrl,
  onSyncFromShopify,
  syncing,
  syncResult,
}) {
  const navigate = useNavigate();
  const api = useShopMatchApi({ backendUrl, shop });

  const catalogElement = (
    <Catalog
      api={api}
      onSyncFromShopify={onSyncFromShopify}
      syncing={syncing}
      syncResult={syncResult}
    />
  );

  return (
    <Routes>
      <Route index element={<Dashboard api={api} onNavigate={navigate} />} />
      <Route path="catalog" element={catalogElement} />
      <Route path="quizzes" element={<QuizBuilder api={api} />} />
      <Route path="/app" element={<Dashboard api={api} onNavigate={navigate} />} />
      <Route path="/app/catalog" element={catalogElement} />
      <Route path="/app/quizzes" element={<QuizBuilder api={api} />} />
      <Route path="*" element={<Dashboard api={api} onNavigate={navigate} />} />
    </Routes>
  );
}
