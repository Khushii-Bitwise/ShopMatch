import { useCallback, useEffect, useState } from "react";
import SummaryCards from "../components/Dashboard/SummaryCards";
import QuickActions from "../components/Dashboard/QuickActions";
import RecentQuizzes from "../components/Dashboard/RecentQuizzes";
import ModuleOverview from "../components/Dashboard/ModuleOverview";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";

export default function Dashboard({
  api,
  onNavigate,
  themeEmbedUrl,
  themeEmbedEnabled,
  onRefreshThemeStatus,
}) {
  const [stats, setStats] = useState({
    productCount: 0,
    quizCount: 0,
    activeQuizCount: 0,
    bundleCount: 0,
    activeBundleCount: 0,
  });
  const [quizzes, setQuizzes] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setRefreshing(true);
    try {
      if (onRefreshThemeStatus) {
        onRefreshThemeStatus();
      }
      const [prodRes, quizRes, bundleRes] = await Promise.all([
        api.getProducts(),
        api.getQuizzes(),
        api.getBundles().catch(() => ({ bundles: [] })),
      ]);
      const quizList = quizRes.quizzes || [];
      const bundleList = bundleRes.bundles || [];
      setQuizzes(quizList);
      setBundles(bundleList);
      setStats({
        productCount: prodRes.total ?? prodRes.count ?? 0,
        quizCount: quizList.length,
        activeQuizCount: quizList.filter((q) => q.isActive).length,
        bundleCount: bundleList.length,
        activeBundleCount: bundleList.filter((b) => b.isActive).length,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }, [api]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <s-page heading="ShopMatch">
      <s-button
        slot="primary-action"
        variant="primary"
        icon="plus-circle"
        onClick={() => onNavigate("/app/quizzes")}
      >
        Create Quiz
      </s-button>
      <s-button
        slot="secondary-actions"
        icon="package"
        onClick={() => onNavigate("/app/bundles")}
      >
        Bundles
      </s-button>
      <s-button
        slot="secondary-actions"
        icon="product"
        onClick={() => onNavigate("/app/catalog")}
      >
        Manage Catalog
      </s-button>
      <PageActionButtons
        showDashboard={false}
        onRefresh={loadDashboard}
        refreshing={refreshing}
      />
      <StatusBanner tone="critical" message={error} onDismiss={() => setError("")} />

      <SummaryCards {...stats} themeEmbedEnabled={themeEmbedEnabled} />
      <QuickActions
        productCount={stats.productCount}
        quizCount={stats.quizCount}
        themeEmbedEnabled={themeEmbedEnabled}
        themeEmbedUrl={themeEmbedUrl}
        onNavigate={onNavigate}
      />
      <RecentQuizzes quizzes={quizzes} bundles={bundles} onNavigate={onNavigate} />
      <ModuleOverview
        quizzes={quizzes}
        themeEmbedUrl={themeEmbedUrl}
        onNavigate={onNavigate}
      />
    </s-page>
  );
}
