import { useEffect, useState } from "react";
import SummaryCards from "../components/Dashboard/SummaryCards";
import QuickActions from "../components/Dashboard/QuickActions";
import RecentQuizzes from "../components/Dashboard/RecentQuizzes";
import ModuleOverview from "../components/Dashboard/ModuleOverview";
import StatusBanner from "../components/Common/StatusBanner";

export default function Dashboard({ api, onNavigate }) {
  const [stats, setStats] = useState({ productCount: 0, quizCount: 0, activeQuizCount: 0 });
  const [quizzes, setQuizzes] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [prodRes, quizRes] = await Promise.all([api.getProducts(), api.getQuizzes()]);
        if (!mounted) return;
        const quizList = quizRes.quizzes || [];
        setQuizzes(quizList);
        setStats({
          productCount: prodRes.total ?? prodRes.count ?? 0,
          quizCount: quizList.length,
          activeQuizCount: quizList.filter((q) => q.isActive).length,
        });
      } catch (err) {
        if (mounted) setError(err.message);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [api]);

  return (
    <s-page heading="ShopMatch">
      <s-button slot="primary-action" variant="primary" onClick={() => onNavigate("/app/quizzes")}>
        Create Quiz
      </s-button>
      <s-button slot="secondary-actions" onClick={() => onNavigate("/app/catalog")}>
        Manage Catalog
      </s-button>
      <StatusBanner tone="critical" message={error} onDismiss={() => setError("")} />
      <SummaryCards {...stats} />
      <QuickActions
        productCount={stats.productCount}
        quizCount={stats.quizCount}
        onNavigate={onNavigate}
      />
      <RecentQuizzes quizzes={quizzes} onNavigate={onNavigate} />
      <ModuleOverview />
    </s-page>
  );
}
