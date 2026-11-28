import { useCallback, useContext, useEffect, useState } from "react";
import { FiActivity, FiBarChart2, FiGrid, FiLogOut, FiPieChart, FiPlus, FiTarget, FiTrendingUp } from "react-icons/fi";
import { ApiError, request } from "../../API";
import Dropdown from "../../Components/Dropdown/Dropdown";
import FinancialReport from "../../Components/Report/FinancialReport";
import { UserContext } from "../../Context";
import EntryForm, { EntryKind } from "./EntryForm";
import IncomeForm from "./IncomeForm";
import { ActivityList, Findings, Metrics, ProgressList, Trends } from "./OverviewPanels";
import { IncomeEntry, money, Overview, Period, shortDate } from "./overview";
import styles from "./Dashboard.module.css";

const navigation = [
    { name: "Overview", icon: FiGrid },
    { name: "Transactions", icon: FiActivity },
    { name: "Budgets", icon: FiPieChart },
    { name: "Savings", icon: FiTarget },
    { name: "Insights", icon: FiBarChart2 },
] as const;
type Section = typeof navigation[number]["name"];

export default function Dashboard() {
    const context = useContext(UserContext);
    const user = context?.user;
    const token = user?.token;
    const signOut = context?.signOut;
    const [section, setSection] = useState<Section>("Overview");
    const [days, setDays] = useState<Period>(30);
    const [overview, setOverview] = useState<Overview>();
    const [loadError, setLoadError] = useState("");
    const [refresh, setRefresh] = useState(0);
    const [query, setQuery] = useState("");
    const [entry, setEntry] = useState<EntryKind>();
    const [incomeEditor, setIncomeEditor] = useState<IncomeEntry | null>();
    const [notice, setNotice] = useState("");
    const [ideas, setIdeas] = useState<string[]>([]);
    const [ideasError, setIdeasError] = useState("");
    const [generating, setGenerating] = useState(false);

    const expireSession = useCallback(() => {
        setOverview(undefined);
        setLoadError("Your session expired. Sign in to continue.");
        signOut?.();
    }, [signOut]);

    useEffect(() => {
        if (!token) return;
        const controller = new AbortController();
        request<Overview>(`overview?days=${days}`, { signal: controller.signal }, token).then(data => {
            if (!controller.signal.aborted) setOverview(data);
        }).catch(error => {
            if (controller.signal.aborted) return;
            if (error instanceof ApiError && error.status === 401) expireSession();
            else setLoadError(error.message);
        });
        return () => controller.abort();
    }, [days, expireSession, refresh, token]);

    function reload() {
        setOverview(undefined);
        setLoadError("");
        setIdeas([]);
        setIdeasError("");
        setRefresh(value => value + 1);
    }

    function openSection(next: Section) {
        setSection(next);
        setEntry(undefined);
        setIncomeEditor(undefined);
        setNotice("");
    }

    function saveComplete() {
        setEntry(undefined);
        setIncomeEditor(undefined);
        setNotice("Saved successfully.");
        reload();
    }

    function openIncomeEditor(entry: IncomeEntry | null) {
        setEntry(undefined);
        setNotice("");
        setIncomeEditor(entry);
    }

    async function getIdeas() {
        setGenerating(true);
        setIdeas([]);
        setIdeasError("");
        try {
            const result = await request<{ ideas: string[] }>(`overview/ideas?days=${days}`, { method: "POST" }, token);
            setIdeas(result.ideas);
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) expireSession();
            else setIdeasError(error instanceof Error ? error.message : "Could not generate ideas.");
        } finally {
            setGenerating(false);
        }
    }

    const brand = <div className={styles.brand}><span className={styles.brandIcon}><FiTrendingUp aria-hidden /></span><span>Fin<span>Grow</span></span></div>;
    if (!user || !token) return <main className={styles.signedOut}>
        {brand}<h1>Your finances at a glance</h1>
        {loadError && <p role="status">{loadError}</p>}
        <a className={styles.primary} href="/">Sign in</a>
    </main>;

    const activity = overview?.recent.filter(item =>
        `${item.transactionName} ${item.title}`.toLowerCase().includes(query.trim().toLowerCase())
    ) ?? [];

    return <div className={styles.workspace}>
        <aside className={styles.sidebar}>
            {brand}
            <nav aria-label="Workspace" className={styles.nav}>
                {navigation.map(({ name, icon: Icon }) => <button key={name} onClick={() => openSection(name)}
                    aria-current={section === name ? "page" : undefined}>
                    <Icon aria-hidden /><span>{name}</span>
                </button>)}
            </nav>
            <div className={styles.profile}>
                <span className={styles.avatar}>{user.name.slice(0, 1).toUpperCase()}</span>
                <strong>{user.name}</strong>
                <button aria-label="Sign out" onClick={() => { signOut?.(); window.location.assign("/"); }}><FiLogOut aria-hidden /></button>
            </div>
        </aside>

        <main className={styles.main}>
            <header className={styles.header}>
                <div><h1>{section}</h1>{section === "Overview" && <p>Welcome back, {user.name}.</p>}{section === "Savings" && <p>All-time progress toward your goals.</p>}</div>
                <div className={styles.headerActions}>
                    {section !== "Savings" && <Dropdown<Period>
                        label="Analysis period"
                        hideLabel
                        value={days}
                        disabled={generating}
                        options={[
                            { value: 30, label: "Last 30 days" },
                            { value: 90, label: "Last 90 days" },
                        ]}
                        onChange={period => {
                            if (period === days) return;
                            setDays(period);
                            reload();
                        }}
                    />}
                    <button type="button" className={styles.primary} disabled={!overview || generating} onClick={() => {
                        setNotice("");
                        setIncomeEditor(undefined);
                        setEntry(section === "Budgets" ? "budget" : section === "Savings" ? "savings" : "transaction");
                    }}><FiPlus aria-hidden /> {section === "Budgets" ? "New budget" : section === "Savings" ? "New goal" : "Add transaction"}</button>
                </div>
            </header>
            {notice && <p className={styles.notice} role="status">{notice}</p>}
            {loadError && <div role="alert" className={styles.panel}><p>{loadError}</p><button className={styles.secondary} onClick={reload}>Retry</button></div>}
            {!loadError && !overview && <p role="status">Loading your overview…</p>}
            {entry && overview && <EntryForm key={entry} kind={entry} username={user.name} token={token} overview={overview}
                onSessionExpired={expireSession} onClose={() => setEntry(undefined)} onSaved={saveComplete} />}
            {incomeEditor !== undefined && <IncomeForm key={incomeEditor?._id ?? "new"} entry={incomeEditor} token={token}
                onClose={() => setIncomeEditor(undefined)} onSaved={saveComplete} onSessionExpired={expireSession} />}
            {overview && section === "Overview" && <>
                <Metrics overview={overview} />
                <Trends overview={overview} />
                <Findings overview={overview} onIdeas={() => openSection("Insights")} />
                <section className={styles.panel}>
                    <div className={styles.panelHeading}><h2>Recent transactions</h2>
                        <button className={styles.secondary} onClick={() => openSection("Transactions")}>View activity</button></div>
                    <ActivityList activity={overview.recent.slice(0, 5)} />
                </section>
            </>}
            {overview && section === "Transactions" && <>
                <section className={styles.panel}>
                    <div className={styles.panelHeading}><h2>Income</h2>
                        <button type="button" className={styles.secondary} onClick={() => openIncomeEditor(null)}>
                            <FiPlus aria-hidden /> Record income
                        </button>
                    </div>
                    {overview.incomeEntries?.length ? <ul className={styles.activity}>
                        {overview.incomeEntries.map(entry => <li key={entry._id}>
                            <div><strong>{entry.name}</strong><small>{shortDate(entry.date)}</small></div>
                            <span className={styles.activityAmount}>{money(entry.amount)}</span>
                            <button type="button" className={styles.secondary} aria-label={`Edit income: ${entry.name}`} onClick={() => openIncomeEditor(entry)}>Edit</button>
                        </li>)}
                    </ul> : <p className={styles.empty}>No income entries yet.</p>}
                </section>
                <section className={styles.panel}>
                    <div className={styles.panelHeading}><h2>Recent expenses and savings</h2>
                        <input type="search" aria-label="Search transactions" placeholder="Search activity" value={query} onChange={event => setQuery(event.target.value)} /></div>
                    <ActivityList activity={activity} />
                </section>
            </>}
            {overview && section === "Budgets" && <ProgressList savings={false} items={overview.budgets.map(item => ({ ...item, amount: item.spent }))} />}
            {overview && section === "Savings" && <ProgressList savings items={overview.goals.map(item => ({ ...item, amount: item.current }))} />}
            {overview && section === "Insights" && <>
                <Trends overview={overview} />
                <section className={styles.panel}>
                    <div className={styles.panelHeading}><h2>What the numbers show</h2></div>
                    {overview.findings.length ? <ul>{overview.findings.map(finding => <li key={finding}>{finding}</li>)}</ul> : <p>No patterns flagged for this period.</p>}
                </section>
                <section className={styles.panel}>
                    <div className={styles.panelHeading}><h2>AI budgeting ideas</h2>
                        <button className={styles.primary} disabled={!overview.aiEnabled || generating} onClick={getIdeas}>{generating ? "Generating…" : "Generate ideas"}</button>
                    </div>
                    <p>{overview.aiEnabled ? "Sends spending totals and progress percentages to Groq." : "Add a Groq API key to enable ideas from your spending summary."}</p>
                    {generating && <p role="status">Generating ideas from your summary…</p>}
                    {ideasError && <p className={styles.error} role="alert">{ideasError}</p>}
                    {ideas.length > 0 && <ul>{ideas.map((idea, index) => <li key={index}>{idea}</li>)}</ul>}
                </section>
                <section className={styles.panel}><FinancialReport onSessionExpired={expireSession} /></section>
            </>}
        </main>
    </div>;
}
