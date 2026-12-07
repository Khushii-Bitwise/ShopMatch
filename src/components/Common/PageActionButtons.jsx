export default function PageActionButtons({
  onRefresh,
  refreshing = false,
  onNavigate,
  showDashboard = true,
}) {
  return (
    <>
      {showDashboard && onNavigate ? (
        <s-button
          slot="secondary-actions"
          icon="home"
          onClick={() => onNavigate("/app")}
        >
          Go to Dashboard
        </s-button>
      ) : null}
      {onRefresh ? (
        <s-button
          slot="secondary-actions"
          icon="refresh"
          disabled={refreshing}
          onClick={onRefresh}
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </s-button>
      ) : null}
    </>
  );
}
