import { Route, Routes, useNavigate } from "react-router";
import { useShopMatchApi } from "./hooks/useShopMatchApi";
import Dashboard from "./pages/Dashboard";
import Catalog from "./pages/Catalog";
import ProductEdit from "./pages/ProductEdit";
import QuizBuilder from "./pages/QuizBuilder";
import Bundles from "./pages/Bundles";
import LandingPages from "./pages/LandingPages";
import Analytics from "./pages/Analytics";
import AssistantPreview from "./pages/AssistantPreview";

export default function ShopMatchApp({
  apiKey,
  shop,
  backendUrl,
  themeEmbedEnabled,
  onRefreshThemeStatus,
  onSyncFromShopify,
  syncing,
  syncResult,
}) {
  const navigate = useNavigate();
  const api = useShopMatchApi({ backendUrl, shop });
  const themeEmbedUrl =
    shop && apiKey
      ? `https://${shop}/admin/themes/current/editor?context=apps&activateAppId=${apiKey}/assistant`
      : "";

  const catalogElement = (
    <Catalog
      api={api}
      onNavigate={navigate}
      onSyncFromShopify={onSyncFromShopify}
      syncing={syncing}
      syncResult={syncResult}
    />
  );

  const quizElement = <QuizBuilder api={api} onNavigate={navigate} />;
  const bundlesElement = <Bundles api={api} onNavigate={navigate} />;
  const landingPagesElement = <LandingPages api={api} shop={shop} onNavigate={navigate} />;
  const analyticsElement = <Analytics api={api} onNavigate={navigate} />;
  const productEditElement = <ProductEdit api={api} onNavigate={navigate} />;
  const previewElement = (
    <AssistantPreview api={api} onNavigate={navigate} themeEmbedUrl={themeEmbedUrl} />
  );

  return (
    <Routes>
      <Route
        index
        element={
          <Dashboard
            api={api}
            onNavigate={navigate}
            themeEmbedUrl={themeEmbedUrl}
            themeEmbedEnabled={themeEmbedEnabled}
            onRefreshThemeStatus={onRefreshThemeStatus}
          />
        }
      />
      <Route path="catalog" element={catalogElement} />
      <Route path="catalog/:id" element={productEditElement} />
      <Route path="quizzes" element={quizElement} />
      <Route path="bundles" element={bundlesElement} />
      <Route path="landing-pages" element={landingPagesElement} />
      <Route path="analytics" element={analyticsElement} />
      <Route path="preview" element={previewElement} />
      <Route
        path="/app"
        element={
          <Dashboard
            api={api}
            onNavigate={navigate}
            themeEmbedUrl={themeEmbedUrl}
            themeEmbedEnabled={themeEmbedEnabled}
            onRefreshThemeStatus={onRefreshThemeStatus}
          />
        }
      />
      <Route path="/app/catalog" element={catalogElement} />
      <Route path="/app/catalog/:id" element={productEditElement} />
      <Route path="/app/quizzes" element={quizElement} />
      <Route path="/app/preview" element={previewElement} />
      <Route path="*" element={<Dashboard api={api} onNavigate={navigate} />} />
    </Routes>
  );
}
